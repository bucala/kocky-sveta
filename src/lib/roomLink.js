// Odkaz do online miestnosti pre QR kód. V Androide ho otvorí priamo aplikácia
// (AndroidManifest + public/.well-known/assetlinks.json), inak web.
export const WEB_URL = 'https://kocky-sveta.vercel.app';

export function roomLink(code) {
  return `${WEB_URL}/join?room=${encodeURIComponent(code)}`;
}

export function parseRoomLink(url) {
  try {
    const u = new URL(url);
    if (!/^\/join\/?$/.test(u.pathname)) return null;
    const code = (u.searchParams.get('room') || '').trim().toUpperCase();
    return /^[\p{L}\p{N} _-]{1,40}$/u.test(code) ? code : null;
  } catch { return null; }
}
