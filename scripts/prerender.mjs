import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createServer, loadEnv } from 'vite'
import { publicationConfig, publicationHeaders } from './publication.mjs'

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
  const { details } = await vite.ssrLoadModule('/src/catalog/details.ts')
  const { ProductPage } = await vite.ssrLoadModule('/src/components/ProductPage.tsx')
  const { PrivacyPage } = await vite.ssrLoadModule('/src/privacy/PrivacyPage.tsx')
  const template = await readFile(resolve(root, 'dist/index.html'), 'utf8')
  const env = { ...loadEnv('production', root, ''), ...process.env }
  const { origin, indexable } = publicationConfig(env)
  const site = origin + '/'
  const pages = new Map()
  const schema = (type, properties) => ({ '@context': 'https://schema.org', '@type': type, ...properties })
  const entry = (name, item, position) => ({ '@type': 'ListItem', position, name, item })
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  const organization = schema('Organization', {
    '@id': origin + '/#organizacion', name: '32 CarWash', url: site, logo: origin + '/images/logo.webp', sameAs: ['https://www.instagram.com/32carwash/'],
    hasMerchantReturnPolicy: {
      '@type': 'MerchantReturnPolicy', '@id': origin + '/#politica-devoluciones', applicableCountry: 'AR',
      returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 10,
      returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn',
      restockingFee: 0,
      merchantReturnLink: 'https://tiendadefelipekaisser.mitiendanube.com/cambios-y-devoluciones/',
    },
  })
  await mkdir(resolve(root, 'dist/productos'), { recursive: true })
  for (const detail of [null, ...details, { path: '/privacidad', privacy: true }]) {
    const path = detail?.path || '/'
    const isPrivacy = detail?.privacy === true
    if (pages.has(path)) throw new Error('URL repetida: ' + path)
    const url = origin + path
    const title = isPrivacy ? 'Política de privacidad | 32 CarWash' : detail ? detail.title + ' | 32 CarWash' : template.match(/<title>(.*?)<\/title>/)[1]
    const description = isPrivacy ? 'Conocé cómo 32 CarWash trata la información de navegación, las cookies y tus preferencias de privacidad.' : detail?.summary || template.match(/name="description" content="([^"]+)"/)[1]
    const image = origin + (detail?.product?.image || '/social-card.png')
    const alt = detail?.product?.name || '32 CarWash · Productos para el cuidado automotor'
    const data = detail && !isPrivacy ? [
      organization,
      schema('Product', {
        name: detail.title,
        brand: { '@type': 'Brand', name: detail.product.brand },
        description: detail.product.description,
        url,
        image,
        offers: {
          '@type': 'Offer',
          url: detail.product.url,
          priceCurrency: detail.product.currency,
          price: detail.product.price,
        },
      }),
      schema('BreadcrumbList', { itemListElement: [
        entry('32 CarWash', site, 1), entry('Productos', site + '#productos', 2), entry(detail.title, url, 3),
      ] }),
    ] : isPrivacy ? [] : [
      organization,
      schema('WebSite', { name: '32 CarWash', url, inLanguage: 'es-AR' }),
      schema('ItemList', { itemListElement: details.map((item, i) => entry(item.title, origin + item.path, i + 1)) }),
    ]
    const meta = {
      robots: indexable ? 'index,follow' : 'noindex,follow',
      'og:type': 'website', 'og:locale': 'es_AR', 'og:site_name': '32 CarWash',
      'og:title': title, 'og:description': description,
      'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': description,
      ...(origin && { 'og:url': url, 'og:image': image, 'og:image:alt': alt, 'twitter:image': image, 'twitter:image:alt': alt }),
      ...(origin && !detail && { 'og:image:width': '1200', 'og:image:height': '630' }),
    }
    const tags = Object.entries(meta).map(([key, value]) =>
      `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}" />`)
    if (origin) tags.push(`<link rel="canonical" href="${url}" />`)
    if (indexable && !isPrivacy) tags.push(`<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`)
    let html = template
    if (detail) {
      html = html.replace(/<title>.*?<\/title>/, '<title>' + escape(title) + '</title>')
        .replace(/<meta name="description".*?>/, '<meta name="description" content="' + escape(description) + '" />')
        .replace(/<link rel="preload" as="image".*?>/g, '')
    }
    html = html.replace('<html lang="es-AR">', `<html lang="es-AR"${indexable ? ' data-analytics-enabled="true"' : ''}>`)
    const rendered = isPrivacy ? renderToString(createElement(PrivacyPage)) : detail ? renderToString(createElement(ProductPage, { detail })) : renderToString(createElement(App))
    const marker = '<!-- prerendered by scripts/prerender.mjs -->'
    if (!html.includes(marker)) throw new Error('Falta marcador de prerender')
    html = html.replace(marker, () => rendered).replace('</head>', () => tags.join('\n    ') + '\n  </head>')
    pages.set(path, html)
    await writeFile(resolve(root, detail ? `dist${path}.html` : 'dist/index.html'), html)
  }
  const headerTemplate = await readFile(resolve(root, 'public/_headers'), 'utf8')
  await writeFile(resolve(root, 'dist/_headers'), publicationHeaders(headerTemplate, [...pages.values()].join('\n'), indexable))

  const robotsTxt = indexable
    ? `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`
    : 'User-agent: *\nAllow: /\n'
  await writeFile(resolve(root, 'dist/robots.txt'), robotsTxt)
  if (indexable) await writeFile(resolve(root, 'dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...pages.keys()].map(path => `<url><loc>${origin}${path}</loc></url>`).join('')}</urlset>\n`)
  else await (await import('node:fs/promises')).rm(resolve(root, 'dist/sitemap.xml'), { force: true })
  console.log(`Prerendered ${pages.size} pages (${indexable ? 'indexable' : 'noindex preview'}).`)
} finally {
  await vite.close()
}
