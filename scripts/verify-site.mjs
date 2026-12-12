import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
let failures = 0;

function assert(cond, msg) {
  if (!cond) {
    console.error(`[FAIL] ${msg}`);
    failures++;
  } else {
    console.log(`[PASS] ${msg}`);
  }
}

function countCn(raw) {
  const body = raw.replace(/^---[\s\S]*?---/, '');
  return (body.match(/[\u4e00-\u9fa5]/g) || []).length;
}

assert(fs.existsSync(distDir), 'dist/ directory exists');

// 1. Services & Fixed Ranking
const services = JSON.parse(fs.readFileSync(path.join(root, 'src/data/services.json'), 'utf8'));
const ranking = JSON.parse(fs.readFileSync(path.join(root, 'src/data/ranking-order.json'), 'utf8'));
assert(services.length === 23, `services.json has 23 items (got ${services.length})`);
assert(ranking.order.length === 23, `ranking-order.json has 23 items (got ${ranking.order.length})`);
assert(ranking.order[0] === 'shandianshu', 'Rank 1 is shandianshu');
assert(ranking.order[1] === 'dalaoyun', 'Rank 2 is dalaoyun');
assert(ranking.order[6] === 'jilianyun', 'Rank 7 is jilianyun');

// 2. Affiliate links & 23 Reviews
const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
let affMissing = 0;
let minReviewCn = Infinity;
for (const s of services) {
  if (!indexHtml.includes(s.affiliateUrl)) affMissing++;
  const revHtmlPath = path.join(distDir, 'reviews', s.slug, 'index.html');
  if (!fs.existsSync(revHtmlPath)) {
    affMissing++;
  } else {
    const revHtml = fs.readFileSync(revHtmlPath, 'utf8');
    if (!revHtml.includes(s.affiliateUrl) || !revHtml.includes('nofollow sponsored noopener')) {
      affMissing++;
    }
  }
  const mdPath = path.join(root, 'src/content/reviews', `${s.slug}.md`);
  const cn = countCn(fs.readFileSync(mdPath, 'utf8'));
  if (cn < minReviewCn) minReviewCn = cn;
}
assert(affMissing === 0, `All 23 affiliate URLs and review pages verified (missing=${affMissing})`);
assert(minReviewCn >= 2000, `All 23 reviews >= 2000 Chinese chars (min=${minReviewCn})`);

// 3. AI Tools
const aiFiles = fs.readdirSync(path.join(root, 'src/content/ai-tools')).filter((f) => f.endsWith('.md'));
let minAiCn = Infinity;
let aiHtmlMissing = 0;
for (const f of aiFiles) {
  const slug = f.replace('.md', '');
  if (!fs.existsSync(path.join(distDir, 'ai-tools', slug, 'index.html'))) aiHtmlMissing++;
  const cn = countCn(fs.readFileSync(path.join(root, 'src/content/ai-tools', f), 'utf8'));
  if (cn < minAiCn) minAiCn = cn;
}
assert(aiFiles.length >= 35, `AI tools count >= 35 (got ${aiFiles.length})`);
assert(aiHtmlMissing === 0, `All AI tool pages built in dist/ai-tools/ (missing=${aiHtmlMissing})`);
assert(minAiCn >= 2000, `All AI tool articles >= 2000 Chinese chars (min=${minAiCn})`);

// 4. Software 6 Platforms + Tutorials
const platforms = ['windows', 'macos', 'linux', 'ios', 'android', 'ipados'];
const missingPlats = platforms.filter((p) => !fs.existsSync(path.join(distDir, 'software', p, 'index.html')));
assert(missingPlats.length === 0, `All 6 software platform pages exist (missing=${missingPlats.join(',')})`);

const swFiles = fs.readdirSync(path.join(root, 'src/content/software')).filter((f) => f.endsWith('.md'));
let minSwCn = Infinity;
for (const f of swFiles) {
  const cn = countCn(fs.readFileSync(path.join(root, 'src/content/software', f), 'utf8'));
  if (cn < minSwCn) minSwCn = cn;
}
assert(minSwCn >= 2000, `All ${swFiles.length} software tutorials >= 2000 Chinese chars (min=${minSwCn})`);

// 5. Q1-Q20 Articles
const artFiles = fs.readdirSync(path.join(root, 'src/content/articles')).filter((f) => f.endsWith('.md'));
let minArtCn = Infinity;
for (const f of artFiles) {
  const cn = countCn(fs.readFileSync(path.join(root, 'src/content/articles', f), 'utf8'));
  if (cn < minArtCn) minArtCn = cn;
}
assert(minArtCn >= 1500, `All ${artFiles.length} Q-series articles >= 1500 Chinese chars (min=${minArtCn})`);

// 6. Unique Sitemap Check
const distRootFiles = fs.readdirSync(distDir);
const forbiddenSitemaps = distRootFiles.filter(
  (f) => f.endsWith('.xml') && f !== 'sitemap.xml'
);
assert(fs.existsSync(path.join(distDir, 'sitemap.xml')), 'dist/sitemap.xml exists');
assert(
  forbiddenSitemaps.length === 0,
  `Zero sub-sitemaps in dist/ (found=${forbiddenSitemaps.join(',') || 'none'})`
);

const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const nonOfficialLocs = locs.filter((u) => !u.startsWith('https://laosijibj.click/'));
assert(locs.length > 100 && locs.length <= 50000, `Sitemap URL count valid (${locs.length})`);
assert(nonOfficialLocs.length === 0, `All sitemap URLs use https://laosijibj.click/ (invalid=${nonOfficialLocs.length})`);

// 7. Robots.txt & Footer Hiding
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
assert(
  robotsTxt.includes('Sitemap: https://laosijibj.click/sitemap.xml') && !robotsTxt.includes('sitemap-index'),
  'robots.txt references only https://laosijibj.click/sitemap.xml'
);

const footerMatch = indexHtml.match(/<footer[\s\S]*?<\/footer>/);
const footerHtml = footerMatch ? footerMatch[0] : '';
assert(
  !footerHtml.includes('sitemap.xml') && !footerHtml.includes('sitemap-index.xml') && !footerHtml.includes('robots.txt'),
  'Footer hides Sitemap (XML) and Robots links'
);

// 8. Canonical & SEO tags on key pages
const samplePages = [
  'index.html',
  'rankings/index.html',
  'reviews/shandianshu/index.html',
  'ai-tools/index.html',
  'ai-tools/chatgpt/index.html',
  'software/windows/index.html',
  'about/index.html',
  'methodology/index.html',
];
let seoFail = 0;
for (const p of samplePages) {
  const html = fs.readFileSync(path.join(distDir, p), 'utf8');
  if (!html.includes('rel="canonical" href="https://laosijibj.click/') || !html.includes('<h1') || !html.includes('application/ld+json')) {
    console.error(`SEO check failed on ${p}`);
    seoFail++;
  }
}
assert(seoFail === 0, `Canonical, H1, and JSON-LD verified on ${samplePages.length} sample pages`);

// 9. Performance asset stats
const astroDir = path.join(distDir, '_astro');
if (fs.existsSync(astroDir)) {
  let cssBytes = 0;
  let jsBytes = 0;
  for (const f of fs.readdirSync(astroDir)) {
    const sz = fs.statSync(path.join(astroDir, f)).size;
    if (f.endsWith('.css')) cssBytes += sz;
    if (f.endsWith('.js')) jsBytes += sz;
  }
  console.log(`[INFO] Built CSS size: ${(cssBytes / 1024).toFixed(2)} KB, JS size: ${(jsBytes / 1024).toFixed(2)} KB`);
}

// 10. Hot Search Center Verification
const hotSearchHtmlPath = path.join(distDir, 'hot-search', 'index.html');
assert(fs.existsSync(hotSearchHtmlPath), 'dist/hot-search/index.html exists');
const hotSearchHtml = fs.readFileSync(hotSearchHtmlPath, 'utf8');
assert(
  hotSearchHtml.includes('2027热门搜索与实用技术指南') &&
    hotSearchHtml.includes('rel="canonical" href="https://laosijibj.click/hot-search/"') &&
    hotSearchHtml.includes('BreadcrumbList') &&
    hotSearchHtml.includes('ItemList'),
  'Hot search page H1, canonical, and JSON-LD verified'
);
assert(
  indexHtml.includes('href="/hot-search/"') && indexHtml.includes('热门搜索'),
  'Top navigation updated to 热门搜索 (/hot-search/)'
);
const hotData = JSON.parse(fs.readFileSync(path.join(root, 'src/data/hot-search-keywords.json'), 'utf8'));
assert(hotData.sections.length === 8, `Hot search has 8 sections (got ${hotData.sections.length})`);
let brokenHotUrls = 0;
for (const sec of hotData.sections) {
  const urls = [sec.moreHref, ...sec.keywords.map((k) => k.targetUrl), ...sec.featuredArticles.map((a) => a.href)];
  for (const u of urls) {
    const clean = u.split('#')[0];
    const targetFile = clean === '/' ? path.join(distDir, 'index.html') : path.join(distDir, clean.slice(1), 'index.html');
    if (!fs.existsSync(targetFile)) {
      console.error(`[FAIL] Broken hot-search target URL: ${u}`);
      brokenHotUrls++;
    }
  }
}
assert(brokenHotUrls === 0, `All hot-search keyword & article URLs exist in dist/ (broken=${brokenHotUrls})`);

// 11. Sitewide Footer Refactor Verification
const footerCheckPages = [
  'index.html',
  'rankings/index.html',
  'reviews/shandianshu/index.html',
  'ai-tools/index.html',
  'software/index.html',
  'articles/airport-selection-framework-2026/index.html',
  'hot-search/index.html',
  'contact/index.html',
];
let footerFails = 0;
const curYearStr = String(new Date().getFullYear());
for (const p of footerCheckPages) {
  const full = path.join(distDir, p);
  if (!fs.existsSync(full)) {
    console.error(`[FAIL] Missing page for footer check: ${p}`);
    footerFails++;
    continue;
  }
  const h = fs.readFileSync(full, 'utf8');
  const fm = h.match(/<footer[\s\S]*?<\/footer>/);
  const fh = fm ? fm[0] : '';
  if (
    !fh.includes('核心导航') ||
    !fh.includes('热门搜索') ||
    !fh.includes('透明度与声明') ||
    !fh.includes('/contact/') ||
    !fh.includes(`© ${curYearStr}`) ||
    fh.includes('Q系列重点专题') ||
    fh.includes('sitemap.xml') ||
    fh.includes('sitemap-index.xml') ||
    fh.includes('robots.txt')
  ) {
    console.error(`[FAIL] Footer check failed on ${p}`);
    footerFails++;
  }
}
assert(footerFails === 0, `Unified refactored Footer verified across ${footerCheckPages.length} page types`);

// Verify every internal link in footer resolves to an existing file in dist/
const footerLinks = [...footerHtml.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
let brokenFooterLinks = 0;
for (const link of footerLinks) {
  const target = link === '/' ? path.join(distDir, 'index.html') : path.join(distDir, decodeURIComponent(link).slice(1), 'index.html');
  if (!fs.existsSync(target)) {
    console.error(`[FAIL] Broken footer link: ${link}`);
    brokenFooterLinks++;
  }
}
assert(brokenFooterLinks === 0 && footerLinks.length >= 20, `All ${footerLinks.length} internal footer links verified (broken=${brokenFooterLinks})`);

if (failures > 0) {
  console.error(`\nVerification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll Phase 3 verification checks PASSED!');
