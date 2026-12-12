import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/manrope'
import './index.css'
import './components/product-page.css'
import App from './App.tsx'

document.documentElement.classList.add('js')

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (import.meta.env.DEV && location.pathname.startsWith('/productos/')) {
  void Promise.all([import('./catalog/details'), import('./components/ProductPage')]).then(([{ details }, { ProductPage }]) => {
    const detail = details.find(item => item.path === location.pathname)
    createRoot(root).render(detail ? <ProductPage detail={detail} /> : <a href="/">Volver al inicio</a>)
  })
} else if (root.children.length > 0) hydrateRoot(root, app)
else createRoot(root).render(app)
