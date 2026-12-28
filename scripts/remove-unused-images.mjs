import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Astro writes every image in the content folders to the build, even for posts it skips.
 * After the build, delete the ones no page uses, so a draft's images are never published.
 */
export default function removeUnusedImages() {
  return {
    name: 'remove-unused-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const files = (await fs.readdir(dist, { recursive: true })).map(String);
        const texts = await Promise.all(
          files.filter((f) => /\.(html|css|js|xml)$/.test(f)).map((f) => fs.readFile(path.join(dist, f), 'utf8'))
        );
        const unused = files.filter(
          (f) =>
            f.startsWith(`_astro${path.sep}`) &&
            /\.(png|jpe?g|webp|gif|svg|avif)$/i.test(f) &&
            !texts.some((text) => text.includes(path.basename(f)))
        );
        await Promise.all(unused.map((f) => fs.rm(path.join(dist, f))));
        if (unused.length) logger.info(`removed ${unused.length} unused image(s)`);
      },
    },
  };
}
