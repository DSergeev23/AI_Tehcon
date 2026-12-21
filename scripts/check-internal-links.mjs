import { directions } from '../src/lib/directions.js';
import { catalogProducts } from '../src/lib/catalog/index.js';
import { cases as slides } from '../src/lib/cases.js';
import {
  allCases, casesForDirection, featuredCases, featuredProducts, relatedProducts, serviceIds, similarCases,
} from '../src/lib/internalLinks.js';

export function checkInternalLinks(pages) {
  const failures = [];
  const outgoing = new Map();
  for (const [source, html] of pages) {
    const targets = new Set();
    for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
      if (href.startsWith('#')) continue;
      const url = new URL(href, 'https://ai-tehcon.ru' + source);
      if (url.origin !== 'https://ai-tehcon.ru' || /\.(svg|png|jpe?g|webp|pdf)$/i.test(url.pathname)) continue;
      if (!pages.has(url.pathname)) failures.push(`${source} → unknown or noncanonical URL: ${href}`);
      if (url.pathname !== source) targets.add(url.pathname);
    }
    outgoing.set(source, targets);
  }

  function requireLink(source, target) {
    if (!outgoing.get(source)?.has(target)) failures.push(`Missing link: ${source} → ${target}`);
  }
  function requireGroup(source, links, min, max) {
    const targets = new Set(links.map(link => link.href));
    if (targets.size !== links.length || targets.size < min || targets.size > max) {
      failures.push(`Expected ${min}–${max} distinct links at ${source}, got ${links.length} (${targets.size} unique)`);
    }
    for (const target of targets) requireLink(source, target);
  }

  for (const source of pages.keys()) {
    if (source !== '/catalog/' && !source.startsWith('/news/')) requireLink(source, '/catalog/');
  }
  requireGroup('/', featuredCases, 4, 6);
  requireGroup('/', featuredProducts, 4, 6);
  for (const { productId } of slides) {
    if (!pages.has(`/catalog/${productId}/`)) failures.push(`Invalid slide target: ${productId}`);
  }
  for (const { slug } of directions) requireGroup(`/${slug}/`, casesForDirection(slug), 3, 6);
  for (const { id } of catalogProducts) requireGroup(`/catalog/${id}/`, relatedProducts(id), 3, 4);

  const linkedProducts = new Set();
  for (const study of allCases) {
    const path = `/cases/${study.slug}/`;
    requireLink('/cases/', path);
    requireGroup(path, similarCases(study), 1, 2);
    const incoming = [...outgoing.values()].filter(targets => targets.has(path)).length;
    if (incoming < 2) failures.push(`${path} has only ${incoming} referring pages`);
    for (const slug of [study.solution, ...(study.otherDirections || [])]) {
      if (!directions.some(direction => direction.slug === slug)) failures.push(`${path} invalid direction: ${slug}`);
    }
    const ids = serviceIds(study);
    if (!study.service && !Array.isArray(study.relatedProductIds)) failures.push(`${path} missing service mapping`);
    if (!ids.length) requireLink(path, `/${study.solution}/`);
    if (new Set(ids).size !== ids.length) failures.push(`${path} duplicate service IDs`);
    for (const id of ids) {
      const service = `/catalog/${id}/`;
      requireLink(path, service);
      requireLink(service, path);
      linkedProducts.add(id);
    }
  }
  if (failures.length) throw new Error('Internal link check failed:\n' + failures.join('\n'));
  console.log(`Verified internal links on ${pages.size} pages, ${allCases.length} cases and ${linkedProducts.size} services with matching cases.`);
}
