import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Static hosting can serve an explicit index.html without redirecting it.
// Match the clean URL before React Router hydrates the prerendered page.
const { pathname, search, hash } = window.location
if (pathname.endsWith('/index.html') && document.querySelector('link[rel="canonical"]')) {
  const cleanPath = pathname.slice(0, -'index.html'.length)
  window.history.replaceState(window.history.state, '', window.location.origin + cleanPath + search + hash)
}

const root = document.getElementById('root')
const application = <App />

if (document.documentElement.dataset.newsGenerated === 'true') {
  root.replaceChildren()
  createRoot(root).render(application)
} else if (root.hasChildNodes()) {
  // The news publisher fills this empty slot after prerendering. React loads
  // the current article cards from news.json once the product is mounted.
  root.querySelector('[data-product-news]')?.replaceChildren()
  hydrateRoot(root, application)
} else {
  createRoot(root).render(application)
}
