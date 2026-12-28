import path from 'node:path';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { getPosts, type Post } from '../../../lib/posts';

// The post's first image, padded to 1200x630 so link previews don't crop it.
export async function getStaticPaths() {
  return (await getPosts())
    .filter(post => post.imageFiles.length > 0)
    .map(post => ({ params: { slug: post.slug }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as Post;
  const graphic = await sharp(path.resolve(post.dir, post.imageFiles[0]))
    .resize({ width: 1120, height: 550, fit: 'inside' })
    .toBuffer();
  const png = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#FFFFFF' } })
    .composite([{ input: graphic, gravity: 'centre' }])
    .png()
    .toBuffer();
  return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
