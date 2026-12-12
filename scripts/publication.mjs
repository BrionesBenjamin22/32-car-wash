import { createHash } from 'node:crypto'

export function publicationConfig(env) {
  const mode = env.VITE_PUBLICATION_ENV?.trim() || 'preview'
  if (!['production', 'preview'].includes(mode)) throw new Error('VITE_PUBLICATION_ENV debe ser production o preview.')
  const raw = env.VITE_SITE_URL?.trim()
  let origin = ''
  if (raw) {
    const url = new URL(raw)
    if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password || url.port) {
      throw new Error('VITE_SITE_URL debe ser un origen HTTPS sin ruta, puerto ni credenciales.')
    }
    origin = url.origin
  }
  if (mode === 'production' && !origin) throw new Error('Producción requiere VITE_SITE_URL.')
  return { origin, indexable: mode === 'production' }
}

export function publicationHeaders(template, html, indexable) {
  const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, attributes]) => !/\bsrc\s*=/i.test(attributes))
    .map(([, attributes, body]) => {
      if (!/type="application\/ld\+json"/i.test(attributes)) throw new Error('Script inline inesperado: mantener scripts ejecutables en archivos locales.')
      return `'sha256-${createHash('sha256').update(body).digest('base64')}'`
    })
  if (!template.includes('__JSON_LD_HASHES__')) throw new Error('Falta el marcador CSP para JSON-LD.')
  const headers = template.replace('__JSON_LD_HASHES__', [...new Set(hashes)].join(' '))
  if (!indexable) return `${headers}\n/*\n  X-Robots-Tag: noindex, follow\n`
  const manager = 'https://www.googletagmanager.com'
  const analytics = 'https://*.google-analytics.com https://*.analytics.google.com'
  return headers
    .replace("script-src 'self'", `script-src 'self' ${manager}`)
    .replace("img-src 'self'", `img-src 'self' ${manager} ${analytics}`)
    .replace("connect-src 'none'", `connect-src ${manager} ${analytics}; frame-src ${manager}`)
}
