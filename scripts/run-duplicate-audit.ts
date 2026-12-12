import fs from 'node:fs';
import path from 'node:path';
import {
  parseMarkdown,
  countNetChineseChars,
  extractHeadings,
  extractParagraphs,
  getShingles,
  jaccardSimilarity,
} from '../src/lib/content-quality.ts';

interface DocItem {
  id: string;
  collection: string;
  url: string;
  title: string;
  category: string;
  netCn: number;
  headings: string[];
  paragraphs: string[];
  shingles: Set<string>;
  openingNorm: string;
  closingNorm: string;
}

const root = process.cwd();
const sources = [
  { dir: 'src/content/reviews', collection: '23家机场测评', prefix: '/reviews/' },
  { dir: 'src/content/ai-tools', collection: 'AI工具教程', prefix: '/ai-tools/' },
  { dir: 'src/content/software', collection: '全平台软件教程', prefix: '/software/tutorials/' },
  { dir: 'src/content/articles', collection: 'Q1-Q20专题文章', prefix: '/articles/' },
];

const docs: DocItem[] = [];

for (const src of sources) {
  const fullDir = path.join(root, src.dir);
  for (const file of fs.readdirSync(fullDir).filter((f) => f.endsWith('.md'))) {
    const raw = fs.readFileSync(path.join(fullDir, file), 'utf8');
    const parsed = parseMarkdown(raw);
    const slug = file.replace(/\.md$/, '');
    const paragraphs = extractParagraphs(parsed.body);
    docs.push({
      id: `${src.dir}/${file}`,
      collection: src.collection,
      url: `${src.prefix}${slug}/`,
      title: parsed.title,
      category: parsed.category || src.collection,
      netCn: countNetChineseChars(parsed.body),
      headings: extractHeadings(parsed.body),
      paragraphs,
      shingles: getShingles(parsed.body, 6),
      openingNorm: paragraphs[0] ? paragraphs[0].slice(0, 60) : '',
      closingNorm: paragraphs[paragraphs.length - 1] ? paragraphs[paragraphs.length - 1].slice(0, 60) : '',
    });
  }
}

const auditResults = docs.map((doc) => {
  let maxSim = 0;
  let mostSimilarUrl = '';
  let sharedParagraphCount = 0;
  let sameStructureCount = 0;

  const docHeadingSig = doc.headings.map((h) => h.replace(/[0-9一二三四五六七八九十、.：\s]/g, '')).join('|');
  const docParaShingles = doc.paragraphs.map((p) => getShingles(p, 5));

  for (const other of docs) {
    if (other.id === doc.id) continue;
    const sim = jaccardSimilarity(doc.shingles, other.shingles);
    if (sim > maxSim) {
      maxSim = sim;
      mostSimilarUrl = other.url;
    }
    const otherHeadingSig = other.headings.map((h) => h.replace(/[0-9一二三四五六七八九十、.：\s]/g, '')).join('|');
    if (docHeadingSig && docHeadingSig === otherHeadingSig) {
      sameStructureCount++;
    }
  }

  for (let i = 0; i < docParaShingles.length; i++) {
    const pShingle = docParaShingles[i];
    let matchedInOther = false;
    for (const other of docs) {
      if (other.id === doc.id) continue;
      for (const op of other.paragraphs) {
        if (jaccardSimilarity(pShingle, getShingles(op, 5)) >= 0.72) {
          matchedInOther = true;
          break;
        }
      }
      if (matchedInOther) break;
    }
    if (matchedInOther) sharedParagraphCount++;
  }

  const paraRatio = doc.paragraphs.length > 0 ? sharedParagraphCount / doc.paragraphs.length : 0;
  let grade: 'A' | 'B' | 'C' | 'D' = 'D';
  let reason = '内容独立，无明显模板化或大段重复';

  if (maxSim >= 0.45 || paraRatio >= 0.45) {
    grade = 'A';
    reason = `高度重复（最高正文相似度 ${(maxSim * 100).toFixed(1)}%，跨文重复段落占比 ${(paraRatio * 100).toFixed(1)}%），存在明显模板化/批量复用段落，必须重写`;
  } else if (maxSim >= 0.25 || paraRatio >= 0.2 || sameStructureCount >= 5) {
    grade = 'B';
    reason = `部分重复（最高正文相似度 ${(maxSim * 100).toFixed(1)}%，重复段落 ${sharedParagraphCount} 段，同构标题结构 ${sameStructureCount} 篇），需要深度改写`;
  } else if (maxSim >= 0.15 || sharedParagraphCount >= 2) {
    grade = 'C';
    reason = `内容有一定差异，但存在 ${sharedParagraphCount} 段通用表述，需补充独立信息`;
  }

  return {
    title: doc.title,
    url: doc.url,
    collection: doc.collection,
    category: doc.category,
    netCnChars: doc.netCn,
    maxSimilarityPct: Number((maxSim * 100).toFixed(1)),
    mostSimilarUrl,
    sharedParagraphCount,
    totalParagraphs: doc.paragraphs.length,
    sameStructureCount,
    grade,
    reason,
  };
});

const counts = {
  total: auditResults.length,
  A: auditResults.filter((r) => r.grade === 'A').length,
  B: auditResults.filter((r) => r.grade === 'B').length,
  C: auditResults.filter((r) => r.grade === 'C').length,
  D: auditResults.filter((r) => r.grade === 'D').length,
};

fs.mkdirSync(path.join(root, 'docs/seo'), { recursive: true });
fs.writeFileSync(
  path.join(root, 'docs/seo/content-duplicate-audit.json'),
  JSON.stringify({ auditedAt: '2026-12-12', summary: counts, items: auditResults }, null, 2),
  'utf8'
);

const mdLines = [
  '# 老司机笔记 · 全站文章重复率审查报告',
  '',
  `- **审查范围**：全站全部 ${counts.total} 篇文章（23家机场测评 + 41篇AI工具 + 18篇全平台软件 + 36篇Q1-Q20专题）`,
  `- **A级（高度重复，必须重写）**：${counts.A} 篇`,
  `- **B级（部分重复，深度修改）**：${counts.B} 篇`,
  `- **C级（有一定差异，补充信息）**：${counts.C} 篇`,
  `- **D级（内容独立，保留）**：${counts.D} 篇`,
  '',
  '| 等级 | 栏目 | 文章标题 | URL | 最高相似度 | 重复段落 | 说明 |',
  '| :---: | :--- | :--- | :--- | ---: | ---: | :--- |',
  ...auditResults.map(
    (r) =>
      `| **${r.grade}级** | ${r.collection} | ${r.title} | \`${r.url}\` | ${r.maxSimilarityPct}% | ${r.sharedParagraphCount}/${r.totalParagraphs} | ${r.reason} |`
  ),
];

fs.writeFileSync(path.join(root, 'docs/seo/content-duplicate-audit.md'), mdLines.join('\n'), 'utf8');
console.log('Audit summary:', counts);
