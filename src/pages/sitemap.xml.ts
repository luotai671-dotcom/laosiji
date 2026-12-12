import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import qSeries from '../data/q-series.json';
import softwareTopics from '../data/software-topics.json';
import { SITE_CONFIG } from '../lib/site';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const reviews = await getCollection('reviews');
  const aiTools = await getCollection('aiTools');
  const software = await getCollection('software');

  const base = SITE_CONFIG.domain.replace(/\/$/, '');
  const nowDate = SITE_CONFIG.updatedAt;

  const staticPaths = [
    { path: '/', priority: '1.0', changefreq: 'daily', lastmod: nowDate },
    { path: '/rankings/', priority: '0.9', changefreq: 'weekly', lastmod: nowDate },
    { path: '/reviews/', priority: '0.9', changefreq: 'weekly', lastmod: nowDate },
    { path: '/ai-tools/', priority: '0.9', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/', priority: '0.9', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/windows/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/macos/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/linux/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/ios/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/android/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/software/ipados/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/topics/', priority: '0.8', changefreq: 'weekly', lastmod: nowDate },
    { path: '/hot-search/', priority: '0.9', changefreq: 'weekly', lastmod: nowDate },
    { path: '/about/', priority: '0.6', changefreq: 'monthly', lastmod: nowDate },
    { path: '/methodology/', priority: '0.7', changefreq: 'monthly', lastmod: nowDate },
    { path: '/contact/', priority: '0.6', changefreq: 'monthly', lastmod: nowDate },
  ];

  const categories = [...new Set(articles.map((a) => a.data.category))];
  const categoryPaths = categories.map((c) => ({
    path: `/categories/${encodeURIComponent(c)}/`,
    priority: '0.7',
    changefreq: 'weekly',
    lastmod: nowDate,
  }));

  const topicPaths = qSeries.map((q) => ({
    path: `/topics/${q.slug}/`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: nowDate,
  }));

  const reviewPaths = reviews.map((r) => ({
    path: `/reviews/${r.id}/`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: (r.data.updatedDate ?? r.data.pubDate).toISOString().slice(0, 10),
  }));

  const aiToolPaths = aiTools.map((t) => ({
    path: `/ai-tools/${t.id}/`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: (t.data.updatedDate ?? t.data.pubDate).toISOString().slice(0, 10),
  }));

  const softwareTopicPaths = softwareTopics.map((t) => ({
    path: `/software/${t.id}/`,
    priority: '0.85',
    changefreq: 'weekly',
    lastmod: nowDate,
  }));

  const softwarePaths = software.map((s) => ({
    path:
      s.data.softwareId && s.data.subSlug
        ? `/software/${s.data.softwareId}/${s.data.subSlug}/`
        : `/software/tutorials/${s.id}/`,
    priority: '0.8',
    changefreq: 'weekly',
    lastmod: (s.data.updatedDate ?? s.data.pubDate).toISOString().slice(0, 10),
  }));

  const articlePaths = articles.map((a) => ({
    path: `/articles/${a.id}/`,
    priority: '0.7',
    changefreq: 'weekly',
    lastmod: (a.data.updatedDate ?? a.data.pubDate).toISOString().slice(0, 10),
  }));

  const allUrls = [
    ...staticPaths,
    ...categoryPaths,
    ...topicPaths,
    ...reviewPaths,
    ...aiToolPaths,
    ...softwareTopicPaths,
    ...softwarePaths,
    ...articlePaths,
  ];

  if (allUrls.length > 50000) {
    throw new Error(`Sitemap URL count (${allUrls.length}) exceeds single-file 50,000 limit.`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${base}${u.path}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
