import { CatalogConfigurationError, getCatalog, TiendanubeError } from './service.js'

export default async function catalogController(_request, response, dependencies) {
  if (_request?.method && _request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return response.status(405).json({ error: 'METHOD_NOT_ALLOWED', message: 'Método no permitido.' })
  }
  response.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=60')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  try {
    const catalog = await (dependencies?.getCatalog || getCatalog)(dependencies)
    response.status(200).json(catalog)
  } catch (error) {
    if (error instanceof CatalogConfigurationError) {
      console.error('[catalog] Configuración incompleta de Tiendanube')
      response.setHeader('Cache-Control', 'no-store')
      return response.status(503).json({ error: 'CATALOG_UNAVAILABLE', message: 'El catálogo no está disponible temporalmente.' })
    }
    if (error instanceof TiendanubeError) console.error(`[catalog] Tiendanube respondió con estado ${error.status}`)
    else console.error('[catalog] Falló la consulta del catálogo')
    response.setHeader('Cache-Control', 'no-store')
    return response.status(502).json({ error: 'CATALOG_UNAVAILABLE', message: 'No pudimos recuperar los productos.' })
  }
}
