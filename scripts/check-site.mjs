// Checks the built site in dist/: internal links work, and no draft was published.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
const walk = (dir) =>
  fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)])) : [];
const problems = [];
const files = walk(dist);
const pages = files.filter((f) => f.endsWith('.html'));

// 1. Internal links, images and #anchors
const ids = (file) => new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
let links = 0;
for (const page of pages) {
  // public/ files are copied as they are; only the pages Astro builds are checked.
  if (fs.existsSync(path.join('public', path.relative(dist, page)))) continue;
  const base = `http://site/${path.relative(dist, page).split(path.sep).join('/')}`;
  const html = fs.readFileSync(page, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  const refs = [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) refs.push(...m[1].split(',').map((s) => s.trim().split(/\s+/)[0]));
  for (const ref of refs) {
    const url = new URL(ref.replace(/&amp;/g, '&').replace(/&#38;/g, '&'), base);
    if (url.origin !== 'http://site') continue;
    links++;
    let target = path.join(dist, decodeURIComponent(url.pathname));
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) problems.push(`${path.relative(dist, page)}: broken link ${ref}`);
    else if (url.hash && target.endsWith('.html') && !ids(target).has(decodeURIComponent(url.hash.slice(1)))) problems.push(`${path.relative(dist, page)}: no such section ${ref}`);
  }
}

// 2. Drafts: no page, and no mention of the title or images anywhere in the build
const posts = ['blog', 'drafts'].flatMap((c) => walk(path.resolve('src/content', c)).filter((f) => f.endsWith('.md')).map((file) => ({ c, file })));
const text = files.filter((f) => /\.(html|xml|js|mjs|json|txt)$/.test(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const built = files.filter((f) => f.includes(`${path.sep}_astro${path.sep}`)).map((f) => fs.readFileSync(f));
let drafts = 0;
for (const { c, file } of posts) {
  const front = fs.readFileSync(file, 'utf8').split(/^---\s*$/m)[1] ?? '';
  if (c === 'blog' && /^draft:\s*false\s*$/m.test(front)) continue;
  drafts++;
  const label = path.relative('src/content', file);
  const slug = path.relative(path.resolve('src/content', c), file).split(path.sep).join('/').replace(/\.md$/, '').replace(/\/(post|index)$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '');
  if (fs.existsSync(path.join(dist, 'blog', slug))) problems.push(`draft ${label} has a page in the build`);
  const title = front.match(/^title:\s*(.*?)\s*$/m)?.[1].replace(/^(["'])(.*)\1$/, '$2');
  if (title && text.includes(title)) problems.push(`the title of draft ${label} appears in the build`);
  if (/\/(post|index)\.md$/.test(file)) {
    for (const image of walk(path.dirname(file)).filter((f) => !f.endsWith('.md'))) {
      const bytes = fs.readFileSync(image);
      if (built.some((b) => b.equals(bytes))) problems.push(`image ${path.basename(image)} of draft ${label} is in the build`);
    }
  }
}

console.log(`Checked ${pages.length} pages, ${links} internal links and ${drafts} draft(s).`);
if (problems.length) {
  console.error(problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log('No broken links, and no drafts in the build.');
