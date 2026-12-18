import { links } from '../data'
import type { CatalogProduct } from './types'
import { catalogSnapshot } from './snapshot'

const guides = {
  'combo-completo-32-car-wash-con-envio-gratis-1bglk': [
    'combo-limpieza-exterior',
    'Cinco productos para lavar y secar la carrocería y darles un acabado satinado a los neumáticos.',
    'Empezá con el shampoo y la manopla. Enjuagá, secá con la microfibra y reservá el aplicador para distribuir el gel sobre los laterales de los neumáticos.',
    'shampoo-para-autos', 'gel-revividor-de-neumaticos',
  ],
  'shampoo-para-autos-32-car-wash-500-ml-1i2wa': [
    'shampoo-para-autos',
    'Shampoo rojo 32 CarWash para lavar la carrocería con manopla. Consultá la dilución recomendada y cómo usarlo.',
    'Con la dilución indicada, la botella rinde diez preparaciones de 10 litros. Después del enjuague, usá una microfibra limpia para secar.',
    'manopla-de-lavado', 'microfibra-para-autos',
  ],
  'pad-aplicador-para-gel-revividor-1jwey': [
    'aplicador-de-gel',
    'Aplicador de espuma Laffitte LED10D de 10 cm para aplicar el gel revividor en el lateral del neumático. Se vende por unidad.',
    'Si vas a comprar el gel de 500 ml, revisá primero la presentación. La que figura en nuestro catálogo ya incluye un aplicador.',
    'gel-revividor-de-neumaticos', 'combo-limpieza-exterior',
  ],
  'manopla-de-lavado-laffitte-chenille-ycl48': [
    'manopla-de-lavado',
    'Manopla de lavado de microfibra Laffitte de 25 × 15 cm para la carrocería con shampoo.',
    'Prepará el shampoo siguiendo la dilución del envase y usá la manopla para distribuir la espuma. Reservá el paño de microfibra para el secado.',
    'shampoo-para-autos', 'microfibra-para-autos',
  ],
  'pano-de-secado-laffitte-60-40-cm-j18ry': [
    'microfibra-para-autos',
    'Paño de secado de microfibra Laffitte de 60 × 40 cm para la carrocería después del lavado.',
    'Usá el paño limpio después de enjuagar el shampoo. Doblalo para alternar las caras de secado mientras recorrés la carrocería.',
    'manopla-de-lavado', 'shampoo-para-autos',
  ],
  'gel-revividor-de-neumaticos-1xoz3': [
    'gel-revividor-de-neumaticos',
    'Gel 32 CarWash con aplicador incluido para darles a los neumáticos un acabado satinado con brillo controlado.',
    'Usá el pad incluido para distribuir el gel sobre el lateral del neumático. Seguí las indicaciones del envase sobre cantidad y tiempo de secado.',
    'aplicador-de-gel', 'combo-limpieza-exterior',
  ],
} satisfies Record<string, [string, string, string, string, string]>

export const details = catalogSnapshot.map(product => {
  const guide = guides[product.id as keyof typeof guides]
  if (!guide) throw new Error(`Falta la ficha de ${product.id}`)
  const [slug, summary, tip, ...related] = guide
  return { product, path: `/productos/${slug}`, title: product.name, summary, tip, related }
})

export type Detail = typeof details[number]

export function purchaseUrl(product: CatalogProduct, source: 'catalogo' | 'ficha') {
  const url = new URL(product.url || links.shop)
  url.searchParams.set('utm_source', '32carwash.com')
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', source)
  url.searchParams.set('utm_content', product.id)
  return url.href
}
