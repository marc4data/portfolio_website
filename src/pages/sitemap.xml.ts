import type { APIContext } from 'astro';
import { getPosts, isoDate, tagsOf } from '../lib/posts';

// The blog is listed only once it has a published post.
export async function GET({ site }: APIContext) {
  const posts = await getPosts();
  const pages: { path: string; lastmod?: string }[] = [{ path: '/' }];
  if (posts.length > 0) {
    pages.push(
      { path: '/blog/' },
      ...posts.map(post => ({ path: post.url, lastmod: isoDate(post.date) })),
      ...tagsOf(posts).map(tag => ({ path: `/blog/tags/${tag.slug}/` }))
    );
  }
  const urls = pages.map(
    ({ path, lastmod }) => `  <url><loc>${new URL(path, site)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
