import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { sitePages } from './site-pages.mjs';
import { SITE_URL, toCanonicalPath } from '../src/lib/seoConfig.js';

const urls = [...sitePages]
  .sort((a, b) => a.path.localeCompare(b.path))
  .map(({ path, priority }) => `  <url><loc>${SITE_URL}${toCanonicalPath(path)}</loc><priority>${priority}</priority></url>`)
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

await writeFile(resolve('public/sitemap.xml'), sitemap, 'utf8');
console.log(`Generated sitemap with ${sitePages.length} URLs.`);
