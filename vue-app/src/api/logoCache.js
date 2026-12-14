import noImage from '@/assets/no_image.svg';
import { logoUrl, restUrl } from './wpClient';

/**
 * Same signature as the viewer's logo loader so the processors are shared
 * verbatim. In WordPress the server caches the image; the browser just needs a URL.
 */
export async function fetchTeamLogo(bucket, hash) {
  if (!bucket || !hash) return noImage;
  return logoUrl(bucket, hash);
}

/** URL-safe base64 of a UTF-8 string (fits in a REST path segment). */
export function base64Url(value) {
  const bytes = new TextEncoder().encode(String(value));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Route an external club logo through the plugin, which downloads it once into
 * wp-content/uploads/scv-logos and serves it from the site itself.
 * Same-origin, relative and data: URLs are returned unchanged.
 */
export function cachedLogo(url) {
  if (!url || typeof url !== 'string') return null;
  if (!/^https?:\/\//i.test(url)) return url;
  try {
    if (typeof window !== 'undefined' && window.location && new URL(url).origin === window.location.origin) return url;
  } catch {
    return null;
  }
  return restUrl(`remote-logo/${base64Url(url)}`);
}
