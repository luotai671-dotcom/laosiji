import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import qSeries from '../data/q-series.json';
import softwareTopics from '../data/software-topics.json';
import hotSearchData from '../data/hot-search-keywords.json';
import { getRankedServices } from '../lib/services';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const reviews = await getCollection('reviews');
  const aiTools = await getCollection('aiTools');
  const software = await getCollection('software');
  const services = getRankedServices();

  const items = [
    ...services.map((s) => ({
      type: '机场档案',
      title: `#${s.rank} ${s.name}（${s.startingPrice} · ${s.lineType} · ${s.protocol}）`,
      description: `${s.summary} 优惠码：${s.displayCoupon}`,
      url: s.reviewUrl,
      keywords: [s.name, s.lineType, s.protocol, s.startingPrice, s.displayCoupon, s.tierLabel].join(' '),
    })),
    ...reviews.map((r) => ({
      type: '深度测评',
      title: r.data.title,
      description: r.data.description,
      url: `/reviews/${r.id}/`,
      keywords: r.data.tags.join(' '),
    })),
    ...aiTools.map((t) => ({
      type: `AI工具 · ${t.data.category}`,
      title: t.data.title,
      description: t.data.description,
      url: `/ai-tools/${t.id}/`,
      keywords: [t.data.toolName, t.data.developer, t.data.primaryKeyword, ...t.data.tags].join(' '),
    })),
    ...softwareTopics.map((t) => ({
      type: `软件专题 · ${t.group}`,
      title: `${t.name} 专题主页`,
      description: t.description,
      url: `/software/${t.id}/`,
      keywords: [t.name, t.group, ...t.platforms, t.keywords.primary, ...t.keywords.secondary].join(' '),
    })),
    ...software.map((sw) => ({
      type: `软件教程 · ${sw.data.softwareName}`,
      title: sw.data.title,
      description: sw.data.description,
      url:
        sw.data.softwareId && sw.data.subSlug
          ? `/software/${sw.data.softwareId}/${sw.data.subSlug}/`
          : `/software/tutorials/${sw.id}/`,
      keywords: [sw.data.softwareName, sw.data.primaryKeyword, ...sw.data.platforms, ...sw.data.tags].join(' '),
    })),
    ...articles.map((a) => ({
      type: a.data.category,
      title: a.data.title,
      description: a.data.description,
      url: `/articles/${a.id}/`,
      keywords: [...a.data.tags, ...a.data.qSeries, a.data.primaryKeyword].join(' '),
    })),
    ...hotSearchData.sections.map((sec) => ({
      type: '热门搜索',
      title: `热门搜索 · ${sec.name}`,
      description: sec.description,
      url: `/hot-search/#${sec.id}`,
      keywords: sec.keywords.map((k) => k.keyword).join(' '),
    })),
    ...qSeries.map((q) => ({
      type: 'Q专题',
      title: q.title,
      description: q.description,
      url: `/topics/${q.slug}/`,
      keywords: `${q.id} ${q.category}`,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
