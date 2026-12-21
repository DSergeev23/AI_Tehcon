// PHP publishes news separately from Vite, including during daily updates.
// Add ordinary links to both sets of static documents before publishing.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { catalogProducts } from '../../src/lib/catalog/index.js';
import { articleProducts } from '../../src/lib/internalLinks.js';

const [newsRoot = 'dist', siteRoot = 'dist'] = process.argv.slice(2);
const { articles } = JSON.parse(await readFile(join(newsRoot, 'data/news/news.json'), 'utf8'));
const byProduct = new Map();
const articleSlot = /<section data-article-products=""[\s\S]*?<\/section>/;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function markup(title, links) {
  if (!links.length) return '';
  const items = links.map(link => `<a class="block py-2 text-white/80" href="${link.href}">${escape(link.title)}</a>`);
  return `<section class="mx-auto max-w-[1280px] px-5 py-12"><h2 class="font-serif text-3xl text-white">${title}</h2>${items.join('')}</section>`;
}

for (const article of articles) {
  const links = articleProducts(article);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) throw new Error('Invalid news slug');
  if (links.length !== new Set(article.relatedSolutionIds).size) throw new Error(`Unknown service in ${article.slug}`);
  const file = join(newsRoot, 'news', article.slug, 'index.html');
  const previous = await readFile(file, 'utf8');
  const html = previous.replace(articleSlot, '');
  if (!html.includes('</article>')) throw new Error(`Missing article in ${file}`);
  const products = markup('Решения по теме', links).replace('<section ', '<section data-article-products="" ');
  const result = html.replace('</article>', () => products + '</article>');
  if (result !== previous) await writeFile(file, result);
  for (const { href } of links) {
    if (!byProduct.has(href)) byProduct.set(href, []);
    byProduct.get(href).push({ href: `/news/${article.slug}/`, title: article.title });
  }
}

for (const { id } of catalogProducts) {
  const file = join(siteRoot, 'catalog', id, 'index.html');
  const html = await readFile(file, 'utf8');
  const slot = /<div data-product-news="">[\s\S]*?<\/div>/;
  if (!slot.test(html)) throw new Error(`Missing product news slot in ${file}`);
  const links = byProduct.get(`/catalog/${id}/`) || [];
  const content = markup('Новости и практика', links.slice(0, 3));
  const result = html.replace(slot, () => `<div data-product-news="">${content}</div>`);
  if (result !== html) await writeFile(file, result);
}
console.log(`Linked published articles to ${byProduct.size} services.`);
