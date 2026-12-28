// Zvuky hry. Nahrávky (src/assets/sounds, vyrobené v ElevenLabs) sa prehrávajú cez
// Web Audio, takže viac zvukov môže znieť naraz a hlasitosť sa dá meniť po skupinách.
// Kým sa nahrávka nenačíta, alebo pri sade „Jednoduché tóny“, znejú krátke tóny.
import score from '../assets/sounds/score.mp3?url&no-inline';
import bank from '../assets/sounds/bank.mp3?url&no-inline';
import dash from '../assets/sounds/dash.mp3?url&no-inline';
import penalty from '../assets/sounds/penalty.mp3?url&no-inline';
import undo from '../assets/sounds/undo.mp3?url&no-inline';
import turn from '../assets/sounds/turn.mp3?url&no-inline';
import milestone from '../assets/sounds/milestone.mp3?url&no-inline';
import drama from '../assets/sounds/drama.mp3?url&no-inline';
import funny from '../assets/sounds/funny.mp3?url&no-inline';
import start from '../assets/sounds/start.mp3?url&no-inline';
import win from '../assets/sounds/win.mp3?url&no-inline';
import click from '../assets/sounds/click.mp3?url&no-inline';
import dice1 from '../assets/sounds/dice1.mp3?url&no-inline';
import dice2 from '../assets/sounds/dice2.mp3?url&no-inline';
import dice3 from '../assets/sounds/dice3.mp3?url&no-inline';
import dice4 from '../assets/sounds/dice4.mp3?url&no-inline';
import { DEFAULT_SOUND_SETTINGS, SOUND_GROUPS, soundGain } from './soundSettings.js';

const FILES = { score, bank, dash, penalty, undo, turn, milestone, drama, funny, start, win, click, dice1, dice2, dice3, dice4 };

// [frekvencia Hz, začiatok s, dĺžka s, hlasitosť, tvar vlny]
const TONES = {
  score: [[660, 0, 0.09, 0.14, 'triangle'], [880, 0.07, 0.12, 0.14, 'triangle']],
  bank: [[784, 0, 0.1, 0.16, 'triangle'], [1047, 0.08, 0.1, 0.16, 'triangle'], [1319, 0.16, 0.2, 0.16, 'triangle']],
  dash: [[220, 0, 0.14, 0.14, 'sine']],
  penalty: [[180, 0, 0.25, 0.15, 'sawtooth']],
  undo: [[520, 0, 0.08, 0.1, 'sine'], [390, 0.07, 0.1, 0.1, 'sine']],
  turn: [[440, 0, 0.22, 0.1, 'sine'], [554, 0.12, 0.22, 0.1, 'sine']],
  milestone: [[659, 0, 0.12, 0.12, 'triangle'], [988, 0.1, 0.25, 0.12, 'triangle']],
  drama: [[196, 0, 0.4, 0.14, 'triangle'], [185, 0.35, 0.6, 0.14, 'triangle']],
  funny: [[300, 0, 0.1, 0.12, 'square'], [450, 0.1, 0.14, 0.12, 'square']],
  start: [[330, 0, 0.15, 0.08, 'square'], [392, 0.08, 0.15, 0.08, 'square'], [494, 0.16, 0.15, 0.08, 'square']],
  win: [[523, 0, 0.35, 0.18, 'triangle'], [659, 0.14, 0.35, 0.18, 'triangle'], [784, 0.28, 0.35, 0.18, 'triangle'], [1047, 0.42, 0.35, 0.18, 'triangle']],
  click: [[880, 0, 0.06, 0.12, 'sine']],
};
for (const d of SOUND_GROUPS.dice) TONES[d] = [[1250, 0, 0.04, 0.1, 'square'], [980, 0.09, 0.04, 0.09, 'square'], [1120, 0.2, 0.04, 0.07, 'square'], [900, 0.29, 0.03, 0.05, 'square']];

let ctx = null;
let settings = DEFAULT_SOUND_SETTINGS;
const buffers = {};
const loading = {};

function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export const audioContext = audio;

export async function decodeFile(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.arrayBuffer();
  // Staršie WebView nepozná verziu s Promise, preto spätné volania.
  return new Promise((ok, fail) => { audio().decodeAudioData(data, ok, fail); });
}

function load(name) {
  loading[name] ??= (async () => {
    try {
      buffers[name] = await decodeFile(FILES[name]);
    } catch {
      delete loading[name]; // nabudúce sa skúsi znova, dovtedy znie tón
    }
  })();
  return loading[name];
}

function playTones(name, gain) {
  const c = audio();
  for (const [freq, at, dur, vol, type] of TONES[name] || []) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.connect(g); g.connect(c.destination);
    o.frequency.value = freq; o.type = type;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o.stop(t + dur + 0.02);
  }
}

function playNow(name, gain) {
  try {
    if (settings.pack === 'real' && buffers[name]) {
      const c = audio(), src = c.createBufferSource(), g = c.createGain();
      src.buffer = buffers[name]; g.gain.value = gain;
      src.connect(g); g.connect(c.destination);
      src.start();
      return;
    }
    if (settings.pack === 'real') load(name);
    playTones(name, gain);
  } catch { /* zariadenie bez zvuku */ }
}

export const sounds = {
  configure(next) { settings = next; },
  // Prehliadač povolí zvuk až po prvom ťuknutí; vtedy sa nahrávky aj načítajú.
  unlock() {
    if (!settings.enabled) return;
    try { audio(); if (settings.pack === 'real') Object.keys(FILES).forEach(load); } catch { /* bez zvuku */ }
  },
  play(name) {
    const gain = soundGain(settings, name);
    if (gain > 0) playNow(name, gain);
  },
  // Hod kociek v menu: zakaždým iná nahrávka. Prvé ťuknutie počká na jej načítanie.
  dice() {
    const list = SOUND_GROUPS.dice;
    return this.preview(list[Math.floor(Math.random() * list.length)]);
  },
  // Ukážka v nastaveniach počká na nahrávku, aby nezaznel náhradný tón.
  async preview(name) {
    const gain = soundGain(settings, name);
    if (gain <= 0) return;
    if (settings.pack === 'real') await load(name);
    playNow(name, gain);
  },
};
