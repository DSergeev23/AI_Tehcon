// App Platform serves static files without Apache's .htaccess migration rules.
import { access, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { categoryRedirects } from '../../src/lib/catalog/categoryRedirects.js';
import { SITE_URL } from '../../src/lib/seoConfig.js';

for (const [slug, target] of Object.entries(categoryRedirects)) {
  await access(join('dist', target, 'index.html'));
  const directory = join('dist', 'catalog', slug);
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, 'index.html'), `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8">
<title>Страница переехала</title>
<link rel="canonical" href="${SITE_URL}${target}">
<script>location.replace("${target}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=${target}">
</head><body><a href="${target}">Перейти на новую страницу</a></body></html>
`, { flag: 'wx' });
}
