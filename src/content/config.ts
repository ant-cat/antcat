import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    categories: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
  }),
});

// Text of the About and Now pages, kept in markdown so the inline editor can
// change it the same way it changes posts.
const pages = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    updated: z.string().optional(),
  }),
});

export const collections = { blog, pages };
