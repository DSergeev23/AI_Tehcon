import { caseStudies } from './caseStudies.js';
import { marketplaceCases } from './marketplaceCases.js';
import { directionAssignments } from './catalog/directionAssignments.js';
import { getProductById } from './catalog/index.js';

export const allCases = [...marketplaceCases, ...caseStudies];

export function productLink(id) {
  const product = getProductById(id);
  if (!product) throw new Error(`Unknown linked service: ${id}`);
  return { href: `/catalog/${id}/`, title: product.title };
}

export function caseLink({ slug, title }) {
  return { href: `/cases/${slug}/`, title };
}

// Keep the existing service.path contract for client cases. Marketplace cases
// describe retired products, so they reference current alternatives by ID.
export function serviceIds(study) {
  const primary = study.service ? [study.service.path.replace(/^\/catalog\//, '').replace(/\/$/, '')] : [];
  return [...primary, ...(study.relatedProductIds || [])];
}

export function casesForProduct(id) {
  return allCases.filter(study => serviceIds(study).includes(id)).map(caseLink);
}

export function casesForDirection(slug) {
  return [
    ...caseStudies.filter(study => study.solution === slug),
    ...marketplaceCases.filter(study => study.solution === slug),
    ...allCases.filter(study => study.otherDirections?.includes(slug)),
  ].slice(0, 6).map(caseLink);
}

export function similarCases(study) {
  const services = serviceIds(study);
  const score = other =>
    (study.topic && study.topic === other.topic ? 4 : 0)
    + (serviceIds(other).some(id => services.includes(id)) ? 2 : 0)
    + (study.otherDirections?.includes(other.solution) || other.otherDirections?.includes(study.solution) ? 1 : 0);
  const candidates = allCases.filter(other => other.slug !== study.slug);
  const matches = candidates.filter(score).sort((a, b) => score(b) - score(a));
  const fallback = candidates.filter(other => study.solution === other.solution);
  return (matches.length ? matches : fallback).slice(0, 2).map(caseLink);
}

// A service may belong to several workflows across different catalog groups.
const workflows = [
  ['marketplace-report-1c-reconciliation', 'smart-bank-reconciliation', 'ai-financial-plan-fact-analysis', 'marketplace-custom-ai-analyst'],
  ['1c-daily-deviation-reports', 'ai-agent-for-1c-chat-voice-analytics', '1c-sales-manager-effectiveness-ai-analysis', '1c-sales-forecasting-service'],
  ['1c-competitor-price-analysis', 'competitor-price-promotion-monitoring', 'ai-pricing-discount-assistant', 'marketplace-niche-discovery'],
  ['1c-procurement-ai-automation', '1c-supplier-contract-penalty-analysis', '1c-smart-document-scan-check', 'automatic-invoice-document-check'],
  ['1c-marketplace-procurement-assistant', 'inventory-replenishment-recommendations', 'ai-marketplace-demand-forecast', '1c-inventory-turnover-ai-control'],
  ['1c-accounts-receivable-ai-analysis', 'ai-receivables-control', 'ai-client-payment-reminders', 'ai-cash-gap-monitoring'],
  ['ai-cfo-assistant', 'ai-budgeting-assistant', 'ai-expense-limit-control', 'ai-financial-plan-fact-analysis'],
  ['ai-cash-gap-monitoring', 'automated-payment-calendar-control', 'ai-cashflow-forecast', 'ai-cfo-assistant'],
  ['ai-customer-project-profitability', '1c-project-order-profitability-ai-analytics', 'ai-financial-plan-fact-analysis', 'ai-cfo-assistant'],
  ['ai-yandex-direct-keyword-research', 'ai-competitor-search-ad-monitoring', '1c-ad-campaigns-ai-analyst', 'ai-wb-ozon-ad-campaign-control'],
  ['expert-blog-content-plan-autoposting', 'ai-corporate-site-article-editor', 'ai-blogging-agent', '1c-seo-blog-automation'],
];

// Small catalog groups need a closer match than the first product in the direction.
const adjacentGroups = {
  'Производство и качество': ['Контроль качества', 'Закупки и склад'],
  'Аналитика и развитие ассортимента': ['Цены, реклама и продвижение'],
  'Карточки и контент': ['Отзывы и поддержка'],
  'Отзывы и поддержка': ['Карточки и контент'],
  'Мониторинг и аналитика': ['Финансовый консалтинг и клиентский сервис', 'Аналитика и отчёты'],
  'Финансовый консалтинг и клиентский сервис': ['Мониторинг и аналитика', 'Финансы и управленческий учёт'],
  'Документы и база знаний': ['Блоги, статьи и SEO', 'Документы и проверки'],
  'Контроль качества': ['Производство и качество', 'Документы и проверки'],
  'Видео и переработка материалов': ['Социальные сети и автопубликация'],
  'Рассылки и материалы для продаж': ['Продажи и коммуникации'],
};

export function relatedProducts(id) {
  const { group } = directionAssignments.find(item => item.id === id);
  const idsInGroup = name => directionAssignments.filter(item => item.group === name).map(item => item.id);
  const own = idsInGroup(group);
  const index = own.indexOf(id);
  const workflow = workflows.find(ids => ids.includes(id)) || [];
  const shared = allCases.flatMap(study => {
    const ids = serviceIds(study);
    return ids.includes(id) ? ids : [];
  });
  const neighbors = new Set([...workflow, ...shared, ...own.slice(index + 1), ...own.slice(0, index)]);
  neighbors.delete(id);
  for (const name of adjacentGroups[group] || []) {
    if (neighbors.size >= 3) break;
    for (const peer of idsInGroup(name)) neighbors.add(peer);
  }
  return [...neighbors].slice(0, 3).map(productLink);
}

export function articleProducts(article) {
  return [...new Set(article.relatedSolutionIds || [])].filter(id => getProductById(id)).map(productLink);
}

// One example per direction, in the same order as the home page.
const featured = [
  'upp-procurement-commercial-offers-excel',
  'ut115-marketplace-reports-financial-reconciliation',
  'telegram-lead-generator-optics-network',
  'it-integrator-daily-news-autoposting',
].map(slug => allCases.find(study => study.slug === slug));

export const featuredCases = featured.map(caseLink);
export const featuredProducts = featured.map(study => productLink(serviceIds(study)[0]));
