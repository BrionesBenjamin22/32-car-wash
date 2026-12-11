import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'

// Maintenance tooling only; Playwright is pinned as a local development dependency.
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) })
const sources = [
  ['Shampoo + revividor 02.jpg', 'hero-detailing', [960, 1440]],
  ['Shampoo + revividor.jpg', 'shampoo-gel-editorial', [640, 1200]],
  ['Shampoo - fondo blanco.jpg', 'shampoo-product', [400, 640, 800]],
  ['Shampoo - espuma.jpg', 'shampoo-foam', [640, 1106]],
  ['Revividor - piso.jpg', 'tire-gel-product', [400, 640, 800, 1103]],
  ['Combo - piso.jpg', 'exterior-combo-product', [400, 640, 800]],
  ['Combo completo.jpg', 'exterior-combo-editorial', [640, 1122]],
  ['Antes_despues.jpg', 'tire-before-after', [640, 1190]],
]
const manifest = []
await mkdir('public/images', { recursive: true })
try {
  const page = await browser.newPage()
  async function encode(source, name, width, crop) {
    const bytes = await readFile(resolve('assets', source))
    const result = await page.evaluate(async ({ data, width, crop }) => {
      const photo = new Image()
      photo.src = `data:image/jpeg;base64,${data}`
      await photo.decode()
      const [x, y, w, h] = crop || [0, 0, photo.naturalWidth, photo.naturalHeight]
      const canvas = document.createElement('canvas')
      canvas.width = Math.min(width, w)
      canvas.height = Math.round(canvas.width * h / w)
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      context.drawImage(photo, x, y, w, h, 0, 0, canvas.width, canvas.height)
      return { data: canvas.toDataURL('image/webp', .84).split(',')[1], width: canvas.width, height: canvas.height }
    }, { data: bytes.toString('base64'), width, crop })
    const file = `public/images/${name}.webp`
    const output = Buffer.from(result.data, 'base64')
    await writeFile(file, output)
    manifest.push({ source, file, width: result.width, height: result.height, bytes: output.length, ...(crop ? { crop } : {}) })
  }
  for (const [source, name, widths] of sources) {
    for (const width of widths) await encode(source, width === widths.at(-1) ? name : `${name}-${width}`, width)
  }
  // Same crop on both halves: exclude the central separator and bottom labels. No color adjustments.
  await encode('Antes_despues.jpg', 'tire-before', 590, [0, 0, 590, 1180])
  await encode('Antes_despues.jpg', 'tire-after', 590, [600, 0, 590, 1180])
  await encode('Shampoo + revividor 02.jpg', 'hero-detailing-mobile', 800, [300, 0, 1100, 941])
  await writeFile('public/images/landing-assets.json', `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(manifest.map(({ file, width, height, bytes }) => `${file}: ${width}x${height}, ${Math.round(bytes / 1024)} KB`).join('\n'))
} finally {
  await browser.close()
}
