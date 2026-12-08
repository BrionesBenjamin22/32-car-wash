import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer, loadEnv } from 'vite'

const root = process.cwd()
const vite = await createServer({
  configFile: resolve(root, 'vite.config.ts'),
  mode: 'production',
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const rendered = renderToString(createElement(App))
  const outPath = resolve(root, 'dist/index.html')
  let html = await readFile(outPath, 'utf8')
  html = html.replace('<div id="root"><!-- prerendered by scripts/prerender.mjs --></div>', `<div id="root">${rendered}</div>`)

  const env = { ...loadEnv('production', root, ''), ...process.env }
  const rawSiteUrl = env.VITE_SITE_URL?.trim()
  let configuredUrl = ''
  if (rawSiteUrl) {
    const parsedUrl = new URL(rawSiteUrl)
    if (!['http:', 'https:'].includes(parsedUrl.protocol) || parsedUrl.pathname !== '/' || parsedUrl.search || parsedUrl.hash || parsedUrl.username || parsedUrl.password) {
      throw new Error('VITE_SITE_URL debe ser el origen de un dominio confirmado (por ejemplo, https://marca.com), sin ruta ni credenciales.')
    }
    configuredUrl = parsedUrl.origin
  }
  const deploymentHost = env.VERCEL_URL ? `https://${env.VERCEL_URL}` : ''
  const publicOrigin = configuredUrl || deploymentHost
  const isProduction = env.VERCEL_ENV === 'production' || env.VITE_PUBLICATION_ENV === 'production'
  const indexable = isProduction && Boolean(configuredUrl)
  const baseUrl = configuredUrl || ''
  const socialImage = publicOrigin ? `<meta property="og:image" content="${publicOrigin}/social-card.png" />\n    <meta name="twitter:image" content="${publicOrigin}/social-card.png" />` : ''
  const canonical = indexable ? `<link rel="canonical" href="${baseUrl}/" />` : ''
  const robots = `<meta name="robots" content="${indexable ? 'index,follow' : 'noindex,follow'}" />`
  const social = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:site_name" content="32 CarWash" />`,
    `<meta property="og:title" content="32 CarWash | Productos de cuidado y detailing automotor" />`,
    `<meta property="og:description" content="Productos de limpieza, mantenimiento y detailing automotor de marca propia y accesorios complementarios." />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="32 CarWash | Cuidado automotor" />`,
    `<meta name="twitter:description" content="Productos de limpieza y detailing automotor. Envíos a todo el país." />`,
    socialImage,
  ].join('\n    ')
  const structuredData = indexable ? `<script type="application/ld+json">${JSON.stringify([
    { '@context': 'https://schema.org', '@type': 'Organization', name: '32 CarWash', url: `${baseUrl}/`, sameAs: ['https://www.instagram.com/32carwash/'] },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: '32 CarWash', url: `${baseUrl}/`, inLanguage: 'es-AR' },
  ])}</script>` : ''
  html = html.replace('</head>', `    ${canonical}\n    ${robots}\n    ${social}\n    ${structuredData}\n  </head>`)
  await writeFile(outPath, html)

  const robotsTxt = indexable
    ? `User-agent: *\nAllow: /\nSitemap: ${baseUrl}/sitemap.xml\n`
    : 'User-agent: *\nAllow: /\n'
  await writeFile(resolve(root, 'dist/robots.txt'), robotsTxt)
  if (indexable) await writeFile(resolve(root, 'dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${baseUrl}/</loc></url></urlset>\n`)
  else await (await import('node:fs/promises')).rm(resolve(root, 'dist/sitemap.xml'), { force: true })
  console.log(`Prerendered homepage (${indexable ? 'indexable' : 'noindex preview'}).`)
} finally {
  await vite.close()
}
