import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string(),
    tags: z.array(z.string()).default([]),
    qSeries: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    popular: z.boolean().default(false),
    readingTime: z.string().default('8 分钟'),
    primaryKeyword: z.string().default(''),
    secondaryKeywords: z.array(z.string()).default([]),
    tertiaryKeywords: z.array(z.string()).default([]),
    lastVerified: z.string().default('2026-12-12'),
  }),
});

const reviews = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/reviews' }),
  schema: z.object({
    title: z.string(),
    serviceId: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.string().default('机场测评'),
    tags: z.array(z.string()).default([]),
    qSeries: z.array(z.string()).default(['Q3']),
    lastVerified: z.string().default('2026-12-12'),
  }),
});

const aiTools = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/ai-tools' }),
  schema: z.object({
    title: z.string(),
    toolName: z.string(),
    developer: z.string(),
    officialUrl: z.string(),
    category: z.string(),
    platforms: z.array(z.string()).default([]),
    pricingModel: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    primaryKeyword: z.string().default(''),
    secondaryKeywords: z.array(z.string()).default([]),
    tertiaryKeywords: z.array(z.string()).default([]),
    lastVerified: z.string().default('2026-12-12'),
  }),
});

const software = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/software' }),
  schema: z.object({
    title: z.string(),
    softwareName: z.string(),
    softwareId: z.string().optional(),
    subSlug: z.string().optional(),
    topicSection: z.string().optional(),
    platforms: z.array(z.string()).default([]),
    unsupportedPlatforms: z.array(z.string()).default([]),
    officialUrl: z.string(),
    category: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    primaryKeyword: z.string().default(''),
    secondaryKeywords: z.array(z.string()).default([]),
    tertiaryKeywords: z.array(z.string()).default([]),
    lastVerified: z.string().default('2026-12-12'),
  }),
});

export const collections = { articles, reviews, aiTools, software };
