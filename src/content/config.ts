import { defineCollection, z } from 'astro:content';

// Front matter for one post. `images` is a list of file names in the post's own folder.
const postSchema = ({ image }: { image: () => any }) =>
  z.preprocess(
    (data: any) => ({ ...data, imageFiles: data?.images ?? [] }),
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      summary: z.string(),
      tags: z.array(z.string()).default([]),
      images: z
        .array(z.preprocess((v) => (typeof v === 'string' && !v.startsWith('.') ? `./${v}` : v), image()))
        .default([]),
      imageFiles: z.array(z.string()),
      // A post with no draft field is a draft: only `draft: false` publishes.
      draft: z.boolean().default(true),
      canonical: z.string().url().optional(),
    })
  );

export const collections = {
  blog: defineCollection({ type: 'content', schema: postSchema as any }),
  // Git-ignored. Exists only on the author's machine.
  drafts: defineCollection({ type: 'content', schema: postSchema as any }),
};
