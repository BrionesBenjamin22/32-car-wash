import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { publicationConfig, publicationHeaders } from '../scripts/publication.mjs'

test('producción exige HTTPS y modo explícito, previews no heredan detección del proveedor', () => {
  assert.deepEqual(publicationConfig({ VERCEL_ENV: 'production', VERCEL_URL: 'example.com' }), { origin: '', indexable: false })
  assert.equal(publicationConfig({ VITE_SITE_URL: 'https://32carwash.com', VITE_PUBLICATION_ENV: 'preview' }).indexable, false)
  assert.deepEqual(publicationConfig({ VITE_SITE_URL: 'https://32carwash.com/', VITE_PUBLICATION_ENV: 'production' }), { origin: 'https://32carwash.com', indexable: true })
  assert.throws(() => publicationConfig({ VITE_PUBLICATION_ENV: 'production' }))
  assert.throws(() => publicationConfig({ VITE_PUBLICATION_ENV: 'typo' }))
  for (const url of ['http://32carwash.com', 'https://user:secret@32carwash.com', 'https://32carwash.com/path', 'https://32carwash.com/?q=1', 'https://32carwash.com/#test']) {
    assert.throws(() => publicationConfig({ VITE_SITE_URL: url }))
  }
})

test('CSP autoriza exactamente el JSON-LD emitido; preview agrega noindex HTTP', async () => {
  const template = await readFile('public/_headers', 'utf8')
  const body = '{"name":"32 CarWash"}'
  const html = `<script src="/assets/app.js"></script><script type="application/ld+json">${body}</script>`
  const headers = publicationHeaders(template, html, true)
  const hash = createHash('sha256').update(body).digest('base64')
  assert.ok(headers.includes(`'sha256-${hash}'`))
  assert.ok(!headers.includes('__JSON_LD_HASHES__'))
  assert.ok(headers.includes("script-src 'self' https://www.googletagmanager.com"))
  assert.ok(headers.includes('connect-src https://www.googletagmanager.com https://*.google-analytics.com'))
  assert.doesNotMatch(headers, /frame-src/)
  const preview = publicationHeaders(template, html, false)
  assert.match(preview, /connect-src 'none'/)
  assert.doesNotMatch(preview, /googletagmanager|google-analytics/)
  assert.ok(!headers.match(/script-src[^;\n]*(?:unsafe-inline|unsafe-eval)/))
  assert.match(publicationHeaders(template, html, false), /\/\*\n  X-Robots-Tag: noindex, follow/)
  assert.throws(() => publicationHeaders(template, '<script>alert(1)</script>', true))
})

test('CSP no autoriza la descarga de Google en previews y la política no emite etiquetas', async () => {
  const template = await readFile('public/_headers', 'utf8')
  const headers = publicationHeaders(template, '<script src="/assets/app.js"></script>', false)
  assert.match(headers, /connect-src 'none'/)
  assert.doesNotMatch(headers, /googletagmanager|google-analytics/)
  const prerender = await readFile('scripts/prerender.mjs', 'utf8')
  assert.doesNotMatch(prerender, /noscript><iframe|tag-manager\.js/)
})
