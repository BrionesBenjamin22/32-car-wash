// Se incluye una sola vez en cada HTML de producción, fuera del árbol de React.
const container = document.currentScript.dataset.container
window.dataLayer = window.dataLayer || []
window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
const manager = document.createElement('script')
manager.async = true
manager.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(container)
document.head.append(manager)
