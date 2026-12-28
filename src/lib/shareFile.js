// Zdieľanie obrázka: v Androide cez systémové „Zdieľať“, na webe cez zdieľanie
// prehliadača, inak stiahnutie. Vráti 'shared' | 'saved' | 'cancelled'.
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const isCancel = (e) => e?.name === 'AbortError' || /cancel/i.test(e?.message || '');

const toBase64 = (blob) => new Promise((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok(String(r.result).split(',')[1]);
  r.onerror = () => fail(r.error);
  r.readAsDataURL(blob);
});

export async function shareImage(blob, fileName, text) {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({ path: fileName, data: await toBase64(blob), directory: Directory.Cache });
    try { await Share.share({ text, url: uri }); return 'shared'; }
    catch (e) { if (isCancel(e)) return 'cancelled'; throw e; }
  }
  const file = new File([blob], fileName, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'shared'; }
    catch (e) { if (isCancel(e)) return 'cancelled'; /* inak skúsime stiahnutie */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'saved';
}
