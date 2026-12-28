import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';

export async function GET(context: APIContext) {
  return rss({
    title: 'Marc Alexander — Blog',
    description: 'Posts by Marc Alexander on data projects: how they were built and what the data shows.',
    site: context.site!,
    items: (await getPosts()).map(post => ({
      title: post.title,
      description: post.summary,
      pubDate: post.date,
      link: post.url,
      categories: post.tags,
    })),
  });
}
