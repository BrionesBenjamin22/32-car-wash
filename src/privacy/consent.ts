import { privacyConfig } from './config'

export type CookieConsent = {
  version: number
  decidedAt: string
  expiresAt: string
  necessary: true
  analytics: boolean
  advertising: false
}

export type ConsentChoice = Pick<CookieConsent, 'analytics'>

export function readConsent(): CookieConsent | null {
  try {
    const raw = localStorage.getItem(privacyConfig.consentStorageKey)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!value || typeof value !== 'object') return null
    const consent = value as CookieConsent
    if (consent.version !== privacyConfig.policyVersion || consent.necessary !== true || consent.advertising !== false || typeof consent.analytics !== 'boolean' || !Number.isFinite(Date.parse(consent.expiresAt)) || Date.parse(consent.expiresAt) <= Date.now()) {
      localStorage.removeItem(privacyConfig.consentStorageKey)
      return null
    }
    return consent
  } catch {
    return null
  }
}

export function saveConsent(choice: ConsentChoice): CookieConsent | null {
  const decidedAt = new Date()
  const expiresAt = new Date(decidedAt.getTime() + privacyConfig.consentDays * 24 * 60 * 60 * 1000)
  const consent: CookieConsent = {
    version: privacyConfig.policyVersion,
    decidedAt: decidedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
    necessary: true,
    analytics: choice.analytics,
    advertising: false,
  }
  try {
    localStorage.setItem(privacyConfig.consentStorageKey, JSON.stringify(consent))
    return consent
  } catch {
    return null
  }
}

function analyticsAvailable() {
  return document.documentElement.dataset.analyticsEnabled === 'true'
}

function queueConsent(analytics: boolean) {
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function gtag(...args: unknown[]) { window.dataLayer?.push(args) }
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
  })
  window.gtag('consent', 'update', {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
}

export function enableAnalytics() {
  if (!analyticsAvailable()) return
  queueConsent(true)
  if (document.querySelector(`script[data-consent-gtm="${privacyConfig.googleTagManagerId}"]`)) return
  const script = document.createElement('script')
  window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  script.async = true
  script.dataset.consentGtm = privacyConfig.googleTagManagerId
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(privacyConfig.googleTagManagerId)}`
  document.head.append(script)
}

export function disableAnalytics() {
  if (analyticsAvailable() && window.gtag) {
    window.gtag('consent', 'update', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    })
  }
  for (const name of document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]).filter(name => /^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name))) {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.32carwash.com; SameSite=Lax`
  }
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}
