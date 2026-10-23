import type { ReactNode } from 'react';
import './Icon.css';

const shapes = {
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" /></>,
  whatsapp: <><path d="M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.6-4.6A9 9 0 1 1 21 11.5Z" /><path d="m8 7 1.5 3-1 1c1 2 2 3 4 4l1-1 3 1.5c-1 4-6 1-8-1S4 8 8 7Z" /></>,
  facebook: <path d="M14 22v-9h3l.5-4H14V6.5c0-1 .5-1.5 1.5-1.5H18V1h-3c-3 0-5 2-5 5v3H7v4h3v9" />,
  email: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m3 6 9 7 9-7" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  arrowRight: <><path d="M4 12h16m-6-6 6 6-6 6" /></>,
  directions: <><path d="m12 2 10 10-10 10L2 12Z" /><path d="M8 15v-4h8m-3-3 3 3-3 3" /></>,
  tag: <><path d="M3 3h8l10 10-8 8L3 11Z" /><circle cx="7.5" cy="7.5" r="1" /></>,
  bottle: <><path d="M9 3h6v4l3 4v10H6V11l3-4Zm0 4h6M9 3V1h6v2M6 13h12" /></>,
  car: <><path d="m5 9 2-5h10l2 5m-16 2 2-2h14l2 2v7H3Zm2 7v3m14-3v3M3 14h18" /><path d="M6 12h1m10 0h1" /></>,
} satisfies Record<string, ReactNode>;

/** Íconos decorativos: la etiqueta visible mantiene el nombre accesible. */
export default function Icon({ name }: { name: keyof typeof shapes }) {
  return <svg className="icon" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true" focusable="false">{shapes[name]}</svg>;
}
