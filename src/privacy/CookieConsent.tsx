import { useEffect, useState } from 'react'
import { disableAnalytics, enableAnalytics, readConsent, saveConsent, type ConsentChoice, type CookieConsent as StoredConsent } from './consent'
import { privacyConfig } from './config'
import { trackCurrentProductView } from '../analytics'
import './cookie-consent.css'

export function CookieConsent() {
  const [consent, setConsent] = useState<StoredConsent | null>(null)
  const [configuring, setConfiguring] = useState(false)
  const [analytics, setAnalytics] = useState(false)

  useEffect(() => {
    const openPreferences = () => {
      setAnalytics(readConsent()?.analytics ?? false)
      setConfiguring(true)
    }
    window.addEventListener('open-cookie-preferences', openPreferences)
    const timer = window.setTimeout(() => {
      const current = readConsent()
      setConsent(current)
      if (current?.analytics) {
        enableAnalytics()
        trackCurrentProductView()
      } else disableAnalytics()
    }, 0)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('open-cookie-preferences', openPreferences)
    }
  }, [])

  function choose(choice: ConsentChoice) {
    const previous = readConsent()
    const saved = saveConsent(choice)
    if (!saved) {
      disableAnalytics()
      try { localStorage.removeItem(privacyConfig.consentStorageKey) } catch {
        // El navegador puede bloquear también la eliminación; la medición permanece denegada.
      }
      setConsent(null)
      setConfiguring(false)
      if (previous?.analytics) window.location.reload()
      return
    }
    setConsent(saved)
    setConfiguring(false)
    if (saved.analytics) {
      enableAnalytics()
      trackCurrentProductView()
    } else {
      disableAnalytics()
      if (previous?.analytics) window.location.reload()
    }
  }

  function manage() {
    setAnalytics(consent?.analytics ?? false)
    setConfiguring(true)
  }

  return <>
    {!consent && !configuring && <section className="cookie-banner" aria-label="Preferencias de cookies">
      <div><p className="cookie-eyebrow">Tu privacidad importa</p><h2>Cookies a tu manera</h2><p>Usamos cookies para conocer cómo navegás por nuestra web y mejorar tu experiencia. Podés aceptar o rechazar las cookies de análisis y cambiar tu decisión cuando quieras.</p></div>
      <div className="cookie-actions">
        <button type="button" className="cookie-button cookie-button--primary" onClick={() => choose({ analytics: true })}>Aceptar todas</button>
        <button type="button" className="cookie-button" onClick={() => choose({ analytics: false })}>Rechazar opcionales</button>
        <button type="button" className="cookie-button cookie-button--text" onClick={manage}>Configurar cookies</button>
      </div>
    </section>}
    {configuring && <div className="cookie-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setConfiguring(false) }}>
      <section className="cookie-panel" role="dialog" aria-modal="true" aria-labelledby="cookie-title" aria-describedby="cookie-description">
        <p className="cookie-eyebrow">Preferencias de privacidad</p><h2 id="cookie-title">Configurá tus cookies</h2><p id="cookie-description">Las cookies necesarias mantienen guardada tu decisión. Las analíticas solo se activan si las autorizás. Las publicitarias están desactivadas.</p>
        <div className="cookie-category"><div><strong>Necesarias</strong><p>Guardar las preferencias de cookies.</p></div><span>Siempre activas</span></div>
        <label className="cookie-category" htmlFor="cookie-analytics"><span><strong>Analíticas</strong><p>Medición agregada de visitas con Google Analytics 4.</p></span><input id="cookie-analytics" type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} /></label>
        <div className="cookie-category"><div><strong>Publicitarias</strong><p>No se utilizan actualmente.</p></div><span>Desactivadas</span></div>
        <div className="cookie-actions cookie-actions--panel">
          <button type="button" className="cookie-button cookie-button--primary" onClick={() => choose({ analytics })}>Guardar preferencias</button>
          <button type="button" className="cookie-button" onClick={() => choose({ analytics: false })}>Rechazar opcionales</button>
        </div>
        <button type="button" className="cookie-button cookie-button--text cookie-close" onClick={() => setConfiguring(false)}>Cerrar preferencias</button>
      </section>
    </div>}
    {consent && !configuring && <button className="cookie-manage" type="button" onClick={manage}>Configurar cookies</button>}
  </>
}
