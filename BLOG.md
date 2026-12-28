# Adding a blog post

Drafts live in `src/content/drafts/`. Git ignores that folder, so they never leave your computer.
Published posts live in `src/content/blog/`.

## From a capstone draft

1. Import it. Only `post.md` and the images it lists are copied, and the `capstone` tag is added.

   ```
   npm run import-draft -- /path/to/claude_work/drafts/2026-12-22-best-adjusted-defense
   ```

2. Preview it at http://localhost:4321/blog/ and edit `src/content/drafts/<name>/post.md` as needed.

   ```
   npm run dev
   ```

3. Publish it. This moves the folder to `src/content/blog/` and sets `draft: false`.

   ```
   npm run publish-post -- best-adjusted-defense
   ```

4. Check the build, then commit and push. The "Blog" link appears in the menus with the first published post.

   ```
   npm run check
   ```

## Writing one by hand

Create `src/content/drafts/<name>/post.md`, put its images in the same folder, then follow steps 2 to 4.

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD` |
| `summary` | yes | Shown on the index and in link previews |
| `tags` | no | `["dbt", "Snowflake"]` |
| `images` | no | File names in the post's folder. The first is also the link-preview image |
| `draft` | no | Only `draft: false` publishes. A missing field means draft |
| `canonical` | no | Full address of the original, if the post first appeared elsewhere |

**Images:** the first one goes under the summary and the rest after the text. To place one yourself, link it in the
text with a description: `![What the chart shows](./graphic-2.png)`.

**Posts based on an NCAA.com article:** credit and link the article, and never copy its text.

## Linking a project card to its posts

Add `"blogTag": "capstone"` to the project in `src/data/projects.json`. The card shows "Read the posts" once a post
with that tag is published.

## Changing the site address

It is the `site` line in `astro.config.mjs`. The feed, sitemap and link previews all use it.
