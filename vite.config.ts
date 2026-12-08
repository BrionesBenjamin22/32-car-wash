import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import svgr from 'vite-plugin-svgr'
import catalogController from './backend/src/catalog/controller.js'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), svgr(), {
    name: 'catalog-api-dev',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
      if (request.url?.split('?')[0] !== '/api/v1/catalog') return next()
      if (request.method !== 'GET') {
        response.statusCode = 405
        response.setHeader('Allow', 'GET')
        response.end()
        return
      }
      const adapter = {
        setHeader: (name: string, value: string) => response.setHeader(name, value),
        status(code: number) { response.statusCode = code; return this },
        json(body: unknown) { response.setHeader('Content-Type', 'application/json; charset=utf-8'); response.end(JSON.stringify(body)) },
      }
      await catalogController(request, adapter)
      })
    },
  }],
})
