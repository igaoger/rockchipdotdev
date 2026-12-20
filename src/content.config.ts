import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Content Collections — one Markdown file per chip / doc / post / case /
// solution. Frontmatter must stay in sync with .pages.yml (the Pages CMS
// editor config at the repo root): every frontmatter key below is also a
// field there, so a CMS save never drops a value.

const chips = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/chips' }),
  schema: z.object({
    title: z.string(),
    name: z.string(),
    slug: z.string(),
    series: z.string().optional(),
    categoryLabel: z.string().optional(),
    order: z.number().optional(),
    featured: z.boolean().optional(),
    recommended: z.boolean().optional(),
    cpu: z.string().optional(),
    gpu: z.string().optional(),
    npu: z.string().optional(),
    process: z.string().optional(),
    memory: z.string().optional(),
    video: z.string().optional(),
    display: z.string().optional(),
    io: z.string().optional(),
    isp: z.string().optional(),
    audio: z.string().optional(),
    package: z.string().optional(),
    status: z.string().optional(),
    lifecycle: z.string().optional(),
    datasheetUrl: z.string().optional(),
    datasheetSource: z.string().optional(),
    description: z.string().optional(),
    tags: z.array(z.string()).optional(),
    docsNote: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
  }),
});

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    name: z.string(),
    slug: z.string(),
    chip: z.string(),
    datasheetUrl: z.string().optional(),
    source: z.string().optional(),
    rev: z.string().optional(),
    status: z.string().optional(),
    verified: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    category: z.string().optional(),
    author: z.string().optional(),
    date: z.string().optional(),
    updated: z.string().optional(),
    readMinutes: z.number().optional(),
    chips: z.array(z.string()).optional(),
    image: z.string().optional(),
    imageAlt: z.string().optional(),
    excerpt: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    // Sample/placeholder posts stay out of search until replaced with real content.
    noindex: z.boolean().optional(),
  }),
});

const cases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/cases' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    badge: z.string().optional(),
    type: z.string().optional(),
    chip: z.string().optional(),
    chipKey: z.string().optional(),
    relatedPosts: z.array(z.string()).optional(),
    relatedSolutions: z.array(z.string()).optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    // Sample/placeholder cases stay out of search until replaced with real content.
    noindex: z.boolean().optional(),
  }),
});

const solutions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/solutions' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    industry: z.string().optional(),
    chip: z.string().optional(),
    chipKey: z.string().optional(),
    badge: z.string().optional(),
    rev: z.string().optional(),
    os: z.string().optional(),
    emc: z.string().optional(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

export const collections = { chips, docs, blog, cases, solutions };
