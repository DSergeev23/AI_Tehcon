import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'
import { vitePrerenderPlugin } from 'vite-prerender-plugin'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sitePages } from './scripts/site-pages.mjs'
import { categoryRedirects } from './src/lib/catalog/categoryRedirects.js'
import { toCanonicalPath } from './src/lib/seoConfig.js'

const prerenderRoutes = sitePages.map(({ path }) => path).filter(path => path !== '/')
const pages = new Set(sitePages.map(({ path }) => toCanonicalPath(path)))

function pageRedirects(req, res, next) {
  if (!['GET', 'HEAD'].includes(req.method)) return next()
  const { pathname, search } = new URL(req.url, 'http://localhost')
  const canonical = toCanonicalPath(pathname.replace(/\/index\.html$/, '/'))
  const slug = canonical.match(/^\/catalog\/([^/]+)\/$/)?.[1]
  const target = Object.hasOwn(categoryRedirects, slug) ? categoryRedirects[slug] : canonical
  if (target === pathname || !pages.has(target)) return next()
  res.writeHead(301, { Location: target + search })
  res.end()
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  logLevel: 'error', // Suppress warnings, only show errors
  plugins: [
    {
      name: 'site-routes',
      configureServer(server) {
        server.middlewares.use(pageRedirects)
        return () => server.middlewares.use(async (req, res, next) => {
          if (req.url !== '/index.html' || !['GET', 'HEAD'].includes(req.method)) return next()
          try {
            const { pathname } = new URL(req.originalUrl, 'http://localhost')
            if (pages.has(pathname)) return next()
            const article = pathname.match(/^\/news\/([a-z0-9-]+)\/?$/)
            if (article) {
              const { articles } = JSON.parse(readFileSync('public/data/news/news.json', 'utf8'))
              if (articles.some(({ slug }) => article[1] === slug)) return next()
            }
            const html = await server.transformIndexHtml('/index.html', readFileSync('index.html', 'utf8'))
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end(html)
          } catch (error) { next(error) }
        })
      },
      configurePreviewServer(server) {
        server.middlewares.use(pageRedirects)
        const errorPage = readFileSync(resolve(server.config.build.outDir, '404.html'))
        return () => server.middlewares.use((req, res, next) => {
          // Vite rewrites unknown paths to the home page after trying static files.
          if (req.url !== '/index.html' || new URL(req.originalUrl, 'http://localhost').pathname === '/') return next()
          res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
          res.end(errorPage)
        })
      },
    },
    react(),
    // Its preview middleware rewrites missing URLs to the homepage before Vite can return 404.
    command === 'build' && vitePrerenderPlugin({
      renderTarget: '#root',
      prerenderScript: fileURLToPath(new URL('./src/prerender.jsx', import.meta.url)),
      additionalPrerenderRoutes: [...prerenderRoutes, '/404.html'],
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      // The prerender entry is executed in Node, so react-markdown must use
      // the DOM-free decoder implementation instead of index.dom.js.
      'decode-named-character-reference': fileURLToPath(
        new URL('./node_modules/decode-named-character-reference/index.js', import.meta.url),
      ),
    },
  },
}));
