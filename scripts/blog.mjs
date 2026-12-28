// Usage (see BLOG.md):
//   npm run import-draft -- <capstone draft folder> [--slug other-name]
//   npm run publish-post -- <slug>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRAFTS = path.join(root, 'src/content/drafts');
const BLOG = path.join(root, 'src/content/blog');
const PROJECT_TAG = 'capstone';

const fail = (message) => {
  console.error(`Stopped: ${message}`);
  process.exit(1);
};

const bareSlug = (name) => name.replace(/^\d{4}-\d{2}-\d{2}-/, '');
const checkSlug = (slug) => {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) fail(`"${slug ?? ''}" is not a valid name. Use lowercase letters, numbers and hyphens.`);
};
const findPost = (base, slug) =>
  fs.existsSync(base) ? fs.readdirSync(base).find((name) => bareSlug(name) === slug || name === `${slug}.md`) : undefined;

function split(text) {
  const match = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!match) fail('post.md has no front matter.');
  return { front: match[1], body: match[2] };
}

// Matches `key: [a, b]` (which may wrap over lines) or `key:` followed by `- item` lines.
const listPattern = (key) => new RegExp(`^${key}:[ \\t]*(?:\\[([\\s\\S]*?)\\]|((?:\\n[ \\t]*- .*)+))`, 'm');
function readList(front, key) {
  const match = front.match(listPattern(key));
  if (!match) return [];
  const items = match[1] !== undefined ? match[1].match(/"[^"]*"|'[^']*'|[^,\n]+/g) ?? [] : match[2].split('\n').map((line) => line.replace(/^\s*- /, ''));
  return items.map((item) => item.trim().replace(/^(["'])(.*)\1$/, '$2')).filter(Boolean);
}
const setLine = (front, key, line) => {
  const pattern = new RegExp(`^${key}:.*$`, 'm');
  return pattern.test(front) ? front.replace(pattern, () => line) : `${front}\n${line}`;
};

function importDraft(args) {
  const at = args.indexOf('--slug');
  const custom = at >= 0 ? args.splice(at, 2)[1] : undefined;
  if (!args[0]) fail('give the path of the draft folder.');
  const source = path.resolve(process.env.INIT_CWD ?? '.', args[0]);
  const postFile = path.join(source, 'post.md');
  if (!fs.existsSync(postFile)) fail(`there is no post.md in ${source}`);

  const slug = custom ?? bareSlug(path.basename(source));
  checkSlug(slug);
  for (const base of [DRAFTS, BLOG]) {
    if (findPost(base, slug)) fail(`"${slug}" already exists in ${path.relative(root, base)}. Add --slug followed by another name.`);
  }

  let { front, body } = split(fs.readFileSync(postFile, 'utf8'));
  const images = readList(front, 'images');
  for (const image of images) {
    if (path.basename(image) !== image.replace(/^\.\//, '')) fail(`image "${image}" is outside the draft folder.`);
    if (!/\.(png|jpe?g|webp|gif|svg|avif)$/i.test(image)) fail(`"${image}" is listed under images but is not an image.`);
    if (!fs.existsSync(path.join(source, image))) fail(`image "${image}" is listed but is not in the folder.`);
  }

  const tags = readList(front, 'tags');
  if (!tags.includes(PROJECT_TAG)) {
    const line = `tags: ${JSON.stringify([...tags, PROJECT_TAG])}`;
    front = listPattern('tags').test(front) ? front.replace(listPattern('tags'), () => line) : `${front}\n${line}`;
  }
  front = setLine(front, 'draft', 'draft: true');

  const target = path.join(DRAFTS, slug);
  fs.mkdirSync(target, { recursive: true });
  fs.writeFileSync(path.join(target, 'post.md'), `---\n${front}\n---\n${body}`);
  for (const image of images) fs.copyFileSync(path.join(source, image), path.join(target, path.basename(image)));
  console.log(`Imported post.md and ${images.length} image(s) to src/content/drafts/${slug}\nPreview: npm run dev, then http://localhost:4321/blog/${slug}/`);
}

function publish([slug]) {
  checkSlug(slug);
  const name = findPost(DRAFTS, slug);
  if (!name || name.endsWith('.md')) fail(`there is no draft folder named "${slug}" in src/content/drafts.`);
  if (findPost(BLOG, slug)) fail(`"${slug}" is already published.`);
  const postFile = path.join(DRAFTS, name, 'post.md');
  const { front, body } = split(fs.readFileSync(postFile, 'utf8'));
  fs.mkdirSync(BLOG, { recursive: true });
  fs.renameSync(path.join(DRAFTS, name), path.join(BLOG, slug));
  fs.writeFileSync(path.join(BLOG, slug, 'post.md'), `---\n${setLine(front, 'draft', 'draft: false')}\n---\n${body}`);
  console.log(`Moved to src/content/blog/${slug} with draft: false.\nIt goes live after you run npm run check, commit and push.`);
}

const [command, ...args] = process.argv.slice(2);
if (command === 'import') importDraft(args);
else if (command === 'publish') publish(args);
else fail('use "import" or "publish".');
