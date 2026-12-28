import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';

export interface Post {
  slug: string;
  url: string;
  title: string;
  date: Date;
  summary: string;
  tags: string[];
  images: ImageMetadata[];
  imageFiles: string[];
  /** Folder that holds the post's files, relative to the project root. */
  dir: string;
  draft: boolean;
  canonical?: string;
  entry: any;
}

// Drafts show in `npm run dev`. SHOW_DRAFTS=true adds them to a local build for testing;
// it is ignored on Netlify.
const showDrafts =
  import.meta.env.DEV || (process.env.SHOW_DRAFTS === 'true' && !process.env.NETLIFY);

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/** `2026-12-22-best-adjusted-defense/post.md` becomes `best-adjusted-defense`. */
const postSlug = (id: string) =>
  id.replace(/\.md$/, '').replace(/\/(post|index)$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');

let cache: Promise<Post[]> | undefined;

async function load(): Promise<Post[]> {
  const entries: any[] = await getCollection('blog');
  if (showDrafts) entries.push(...(await getCollection('drafts')));

  const posts = entries
    .filter((entry) => showDrafts || entry.data.draft === false)
    .map((entry): Post => {
      const slug = postSlug(entry.id);
      const folder = entry.id.includes('/') ? `/${entry.id.slice(0, entry.id.lastIndexOf('/'))}` : '';
      return {
        ...entry.data,
        slug,
        url: `/blog/${slug}/`,
        dir: `src/content/${entry.collection}${folder}`,
        entry,
      };
    })
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));

  const seen = new Set<string>();
  for (const { slug } of posts) {
    if (seen.has(slug)) throw new Error(`Two posts share the address /blog/${slug}/. Rename one folder.`);
    seen.add(slug);
  }
  return posts;
}

/** Visible posts, newest first. */
export const getPosts = () => (import.meta.env.DEV ? load() : (cache ??= load()));

/** One item per tag, matched on its address so "Big 12" and "big-12" are the same tag. */
export function tagsOf(posts: Post[]) {
  const tags = new Map<string, { slug: string; label: string; posts: Post[] }>();
  for (const post of posts) {
    for (const label of post.tags) {
      const slug = slugify(label);
      if (!tags.has(slug)) tags.set(slug, { slug, label, posts: [] });
      const tag = tags.get(slug)!;
      if (!tag.posts.includes(post)) tag.posts.push(post);
    }
  }
  return [...tags.values()];
}

// Front matter dates have no time zone, so format in UTC to keep the day as written.
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
