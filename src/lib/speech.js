// Čítanie nahlas. V Androide cez malý natívny plugin (WebView hlas nemá),
// na webe cez hlas prehliadača. Bez hlasu sa jednoducho nič neprečíta.
import { Capacitor, registerPlugin } from '@capacitor/core';

const native = Capacitor.isNativePlatform() ? registerPlugin('KsSpeech') : null;
const TAG = { sk: 'sk-SK', en: 'en-GB' };

function webVoice(lang) {
  const list = window.speechSynthesis?.getVoices?.() || [];
  const matching = list.filter((v) => v.lang?.toLowerCase().replace('_', '-').startsWith(lang));
  // Hlas priamo v zariadení má prednosť: funguje offline a mená nikam neposiela.
  return matching.find((v) => v.localService) || matching[0] || null;
}

function webVoicesReady() {
  const synth = window.speechSynthesis;
  if (!synth || synth.getVoices().length > 0) return Promise.resolve();
  return new Promise((done) => {
    const id = setTimeout(done, 1500);
    synth.addEventListener?.('voiceschanged', () => { clearTimeout(id); done(); }, { once: true });
  });
}

export async function speechAvailable(lang) {
  try {
    if (native) return !!(await native.status({ lang: TAG[lang] })).available;
    await webVoicesReady();
    return !!webVoice(lang);
  } catch { return false; }
}

// `append` počká na dohovorenie predošlej vety, inak ju nahradí.
export async function speak(text, lang, volume = 1, append = false) {
  try {
    if (native) { await native.speak({ text, lang: TAG[lang], volume, append }); return; }
    const synth = window.speechSynthesis;
    const voice = webVoice(lang);
    if (!synth || !voice) return;
    if (!append) synth.cancel(); // nová veta nahradí starú, aby hlas nezaostával za hrou
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.volume = volume;
    synth.speak(u);
  } catch { /* bez hlasu */ }
}

export function stopSpeaking() {
  try { if (native) native.stop().catch(() => {}); else window.speechSynthesis?.cancel(); } catch { /* bez hlasu */ }
}
