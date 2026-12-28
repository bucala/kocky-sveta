// Komentátor hry: prehráva dabing, alebo vety prečíta hlas zariadenia.
import { audioContext, decodeFile } from './sounds.js';
import { speak, stopSpeaking } from './speech.js';
import { DEFAULT_SOUND_SETTINGS } from './soundSettings.js';

const FILES = import.meta.glob('../assets/voice/*/*.mp3', { eager: true, query: '?url&no-inline', import: 'default' });
const KEEP = 40;        // koľko rozbalených nahrávok držať v pamäti (slabé TV)
const MAX_WAIT = 7;     // dlhší rad sa už nepredlžuje, komentár by zaostával za hrou

let settings = DEFAULT_SOUND_SETTINGS;
let lang = 'sk';
let run = 0;            // nová veta zruší staršiu, ktorá sa ešte načítava
let chain = Promise.resolve();
let endsAt = 0;
let playing = [];
const cache = new Map();

async function clip(name) {
  const url = FILES[`../assets/voice/${settings.speaker}/${name}.mp3`];
  if (!url) return null;
  if (!cache.has(url)) {
    cache.set(url, decodeFile(url).catch(() => { cache.delete(url); return null; }));
    if (cache.size > KEEP) cache.delete(cache.keys().next().value);
  }
  return cache.get(url);
}

function stopClips() {
  for (const s of playing) { try { s.stop(); } catch { /* už dohralo */ } }
  playing = [];
  endsAt = 0;
}

async function playClips(names, mine, delay) {
  const buffers = (await Promise.all(names.map(clip))).filter(Boolean);
  if (mine !== run || !buffers.length) return;
  const c = audioContext();
  if (endsAt - c.currentTime > MAX_WAIT) return;
  let at = Math.max(c.currentTime + delay, endsAt + 0.15);
  const gain = c.createGain();
  gain.gain.value = settings.volume / 100;
  gain.connect(c.destination);
  for (const buffer of buffers) {
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.connect(gain);
    src.start(at);
    src.onended = () => { playing = playing.filter((s) => s !== src); };
    playing.push(src);
    at += buffer.duration;
  }
  endsAt = at;
}

export const commentator = {
  configure(nextSettings, nextLang) {
    if (!nextSettings.enabled || nextSettings.speaker !== settings.speaker) this.stop();
    settings = nextSettings;
    lang = nextLang;
  },
  stop() { run++; stopClips(); stopSpeaking(); },
  // `append` počká na dohovorenie, inak nová veta nahradí starú.
  // `delay` nechá najprv zaznieť zvukový efekt.
  say(parts, { append = false, delay = 0.35 } = {}) {
    const list = parts.filter(Boolean);
    if (!settings.enabled || !list.length) return;
    if (settings.speaker === 'device') {
      const text = list.map((p) => p.text).filter(Boolean).join(' ');
      if (text) speak(text, lang, settings.volume / 100, append);
      return;
    }
    const names = list.flatMap((p) => p.clips);
    if (!names.length) return;
    if (!append) { run++; stopClips(); chain = Promise.resolve(); }
    const mine = run;
    chain = chain.then(() => playClips(names, mine, delay)).catch(() => { /* zariadenie bez zvuku */ });
  },
};
