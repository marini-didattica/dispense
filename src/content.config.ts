import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    track: z.enum(['prime', 'seconde', 'olimpiadi', 'extra']),
    order: z.number().int().nonnegative(),
    summary: z.string(),
  }),
});

export const collections = { docs };
