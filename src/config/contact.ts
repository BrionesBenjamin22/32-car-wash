import contactData from './contact.json';

export interface ContactConfig {
  readonly person: { readonly name: string; readonly experience: string };
  readonly channels: {
    readonly instagram: string;
    readonly whatsapp: string;
    readonly facebook: string;
    readonly email: string;
  };
}

export const contact: ContactConfig = contactData;

export function isValidWhatsappNumber(value: string): boolean {
  return /^[1-9]\d{7,14}$/.test(value.trim());
}

export function getSocialUrl(value: string, platform: 'instagram' | 'facebook'): string | null {
  try {
    const url = new URL(value);
    const domain = `${platform}.com`;
    return url.protocol === 'https:' && !url.username && !url.password &&
      (url.hostname === domain || url.hostname === `www.${domain}` ||
        (platform === 'facebook' && url.hostname === 'm.facebook.com')) ? url.href : null;
  } catch { return null; }
}

export function getEmailUrl(value: string): string | null {
  const email = value.trim();
  return /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(email) ? `mailto:${encodeURIComponent(email)}` : null;
}
