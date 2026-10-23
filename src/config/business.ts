/**
 * business.ts
 * Fuente única de verdad para los datos del negocio.
 * Completá los campos vacíos cuando estén disponibles.
 */

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

import { contact, type ContactConfig } from './contact';

export interface ServicioItem {
  /** Etiqueta visible en la UI */
  label: string;
}

export type WorkCategory = 'exterior' | 'interior' | 'upholstery' | 'detailing';

export const categoryLabels: Record<WorkCategory, string> = {
  exterior: 'Exterior', interior: 'Interior', upholstery: 'Tapizados', detailing: 'Detailing',
};

export interface BusinessImage {
  readonly src: string;
  readonly alt: string;
}

export interface BeforeAfterWork {
  readonly id: string;
  readonly category: WorkCategory;
  readonly title: string;
  /** Orden contractual: antes, después. Exactamente dos fotografías. */
  readonly images: readonly [before: BusinessImage, after: BusinessImage];
}

export interface OwnerProfile {
  readonly name: string;
  readonly photo: BusinessImage | null;
  readonly introduction: string;
  readonly background: readonly string[];
}

export interface MapLocation {
  /** Completar únicamente con la ubicación verificada del negocio. */
  readonly coordinates: Readonly<{ lat: number; lng: number }> | null;
  readonly mapId: string;
}

export interface HorarioItem {
  dias: string;
  horario: string;
}

export interface BusinessConfig {
  nombre: string;
  tagline: string;
  heroHeadline: string;
  frase: string;
  categorias: string[];

  servicios: ServicioItem[];
  precio: number;
  moneda: string;

  /** Número en formato internacional, sin espacios ni símbolos. Ej: "5491112345678" */
  whatsapp: string;
  /** Mensaje precargado para WhatsApp */
  mensajeWhatsapp: string;

  /** URL completa de la cuenta de Instagram. Vacía = se oculta. */
  instagram: string;
  facebook: string;
  email: string;
  contactPerson: ContactConfig['person'];

  /** URL de Google Maps. Vacía = se oculta. */
  googleMaps: string;

  direccion: string;
  horarios: HorarioItem[];

  /** Pares de imágenes antes/después para el carrusel */
  beforeAfterWorks: readonly BeforeAfterWork[];
  owner: OwnerProfile;
  map: MapLocation;

  productos: {
    visible: boolean;
    anuncio: string;
  };
}

// ---------------------------------------------------------------------------
// Datos del negocio
// ---------------------------------------------------------------------------

export const business: BusinessConfig = {
  nombre: '32 Car Wash',
  tagline: 'Lavado artesanal de autos',
  heroHeadline: 'En 32 lavamos tu auto al detalle',
  frase: 'Lavadero artesanal, hacemos que valga el precio',
  categorias: ['Detailing', 'Exteriores', 'Interiores'],

  servicios: [
    { label: 'Lavado exterior' },
    { label: 'Aspirado' },
    { label: 'Limpieza completa del interior' },
    { label: 'Limpieza de tapizados' },
    { label: 'Acondicionamiento de plásticos y neumáticos' },
  ],

  precio: 15000,
  moneda: 'ARS',

  // ─── Pendiente: completar con el número real ──────────────────────────────
  whatsapp: contact.channels.whatsapp,
  mensajeWhatsapp:
    'Hola, vi la página de 32 Car Wash y quería consultar disponibilidad para un lavado',

  // ─── Pendiente: URL de Instagram ─────────────────────────────────────────
  instagram: contact.channels.instagram,
  facebook: contact.channels.facebook,
  email: contact.channels.email,
  contactPerson: contact.person,

  googleMaps: 'https://maps.app.goo.gl/QWCRpRh4gGLrhzm88',

  direccion: 'Calle 32 N.º 132, entre 117 y 118',

  // ─── Pendiente: confirmar días de atención ───────────────────────────────
  horarios: [{ dias: '', horario: 'De 9 a 19 h' }],

  // ─── Sin fotografías por ahora; agregar cuando estén disponibles ─────────
  beforeAfterWorks: [],
  owner: { name: '', photo: null, introduction: '', background: [] },
  // Coordenadas del destino (!3d / !4d), verificadas desde el enlace de Maps.
  // No son las coordenadas de la cámara (@) de la URL expandida.
  map: { coordinates: { lat: -34.8919343, lng: -57.9590854 }, mapId: '' },

  productos: {
    visible: true,
    anuncio: 'Productos para el cuidado y la limpieza de tu auto',
  },
};

// Evita publicar pares incompletos o rutas locales sin un archivo real.
const imageAssets = import.meta.glob('/public/images/**/*.{webp,jpg,jpeg,png,avif}', { eager: true, query: '?url', import: 'default' });
export function isAvailableImage(image: BusinessImage): boolean {
  return Boolean(image.alt.trim() && image.src.startsWith('/images/') && imageAssets[`/public${image.src}`]);
}

export function getPublishedWorks(works: readonly BeforeAfterWork[]): readonly BeforeAfterWork[] {
  const ids = new Set<string>();
  return works.filter(work => {
    if (!work.id.trim() || ids.has(work.id) || !work.title.trim() ||
      !Object.hasOwn(categoryLabels, work.category) || work.images.length !== 2 ||
      !work.images.every(isAvailableImage)) return false;
    ids.add(work.id);
    return true;
  });
}

export function hasOwnerPresentation(owner: OwnerProfile): boolean {
  return Boolean(owner.name.trim() && owner.introduction.trim());
}

export function isValidMapsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password && (
      url.hostname === 'maps.app.goo.gl' ||
      (url.hostname === 'goo.gl' && url.pathname.startsWith('/maps')) ||
      ((url.hostname === 'google.com' || url.hostname === 'www.google.com' ||
        url.hostname === 'google.com.ar' || url.hostname === 'www.google.com.ar') && url.pathname.startsWith('/maps')) ||
      url.hostname === 'maps.google.com'
    );
  } catch { return false; }
}

export function hasValidCoordinates(coordinates: MapLocation['coordinates']): coordinates is NonNullable<MapLocation['coordinates']> {
  return coordinates !== null && Number.isFinite(coordinates.lat) && Number.isFinite(coordinates.lng) &&
    Math.abs(coordinates.lat) <= 90 && Math.abs(coordinates.lng) <= 180;
}

export function getMapPreviewUrl(coordinates: MapLocation['coordinates']): string | null {
  if (!hasValidCoordinates(coordinates)) return null;
  const url = new URL('https://maps.google.com/maps');
  url.search = new URLSearchParams({
    q: `${coordinates.lat},${coordinates.lng}`,
    z: '17',
    output: 'embed',
  }).toString();
  return url.href;
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

/** Formatea el precio según la moneda configurada */
export function formatearPrecio(precio: number, moneda: string): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: moneda,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(precio);
}

/** Genera la URL de WhatsApp con el mensaje precargado */
export function urlWhatsapp(numero: string, mensaje: string): string {
  const encoded = encodeURIComponent(mensaje);
  return `https://wa.me/${numero.trim()}?text=${encoded}`;
}

// ---------------------------------------------------------------------------
// Analytics stub (sin proveedor integrado todavía)
// ---------------------------------------------------------------------------

type EventName = 'whatsapp_click' | 'maps_click' | 'instagram_click' | 'facebook_click' | 'email_click';

interface EventParams {
  location?: string;
  element_id?: string;
}

/** Función centralizada para futuras mediciones. No envía datos externos. */
export function trackEvent(name: EventName, params?: EventParams): void {
  if (import.meta.env.DEV) {
    console.debug('[analytics]', name, params);
  }
  // TODO: integrar proveedor de analítica cuando se decida (ej. GA4, Plausible)
}
