import { catalogProducts } from '../src/lib/catalog/index.js';
import { catalogCategoryNav } from '../src/lib/catalog/categorySeo.js';
import { directions } from '../src/lib/directions.js';
import { caseStudies } from '../src/lib/caseStudies.js';
import { marketplaceCases } from '../src/lib/marketplaceCases.js';

const staticPages = [
  ...directions.map(({ slug }) => ({ path: `/${slug}`, priority: '0.9' })),
  { path: '/', priority: '1.0' },
  { path: '/catalog', priority: '0.9' },
  ...catalogCategoryNav.map(({ slug }) => ({ path: `/catalog/${slug}`, priority: '0.85' })),
  { path: '/about', priority: '0.7' },
  { path: '/about/team', priority: '0.7' },
  { path: '/cases', priority: '0.8' },
  { path: '/news', priority: '0.8' },
  { path: '/partners', priority: '0.7' },
  { path: '/contacts', priority: '0.7' },
  { path: '/privacy-policy', priority: '0.3' },
  { path: '/terms-of-use', priority: '0.3' },
];

const productPages = catalogProducts.map(({ id }) => ({
  path: `/catalog/${id}`,
  priority: '0.8',
}));

const casePages = [...caseStudies, ...marketplaceCases].map(({ slug }) => ({
  path: `/cases/${slug}`,
  priority: '0.7',
}));

export const sitePages = [...staticPages, ...casePages, ...productPages];
