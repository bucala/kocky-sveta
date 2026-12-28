// Nahraný dabing (src/assets/voice, slovenský mužský a ženský hlas z ElevenLabs).
// Vety sú všeobecné, bez mien. Čísla sa skladajú najviac z dvoch nahrávok:
// k2 „dvetisíc“ + n350 „tristopäťdesiat bodov“.
export const DUB_VOICES = ['male', 'female'];

// Nahrávky pre počet bodov, alebo null, keď sa číslo nedá poskladať.
export function numberClips(n) {
  if (!Number.isInteger(n) || n < 50 || n > 10950 || n % 50 !== 0) return null;
  const thousands = Math.floor(n / 1000), rest = n % 1000;
  if (rest === 0) return [`n${n}`];
  return thousands ? [`k${thousands}`, `n${rest}`] : [`n${rest}`];
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const dashClips = () => [pick(['dash', 'dash2'])];
export const winClips = (isDraw) => [isDraw ? 'draw' : pick(['win1', 'win2', 'win3'])];

const FUNNY_CLIPS = {
  'Čo ti to rieši?!': 'f0',
  'Tak bojuj nééé?!?': 'f1',
  'Také mrviny? Vážne?': 'f2',
  'Toto ťa nezachráni…': 'f3',
  'Tak takto sa hra nevyhráva!': 'f4',
  'Hej majster… si si istý?': 'f5',
  'Riskni to konečne!': 'f6',
};
export const funnyClips = (msg) => (FUNNY_CLIPS[msg] ? [FUNNY_CLIPS[msg]] : []);

// Čo povedať po zápise. Každá časť má `clips` pre dabing a `text` pre hlas zariadenia.
export function entryParts({ entry, sound, mode, info, funny, players, missing, nextPlayer, deciding, t }) {
  const parts = [];
  const name = players[entry.player];
  const scored = typeof entry.value === 'number' && entry.value !== 0;
  if (mode === 'full') {
    const n = Math.abs(entry.value), clips = scored ? numberClips(n) : null;
    if (!scored) parts.push({ clips: dashClips(), text: t('speech.dash', { name }) });
    else if (entry.value < 0) parts.push({ clips: clips ? ['minus', ...clips] : ['penalty'], text: t('speech.penalty', { name, n }) });
    else parts.push({ clips: clips || [], text: t('speech.points', { name, n }) });
  }
  if (info && sound === 'milestone') parts.push({ clips: ['leader'], text: t('dub.leader') });
  else if (info && entry.value >= 1500) parts.push({ clips: ['great'], text: t('dub.great') });
  if (funny) parts.push(funny);
  // Pri potvrdzovaní výhry ešte nie je jasné, či sa pokračuje.
  if (mode !== 'off' && !deciding) {
    const clips = missing > 0 ? numberClips(missing) : null;
    parts.push({
      clips: clips ? ['next', 'left', ...clips] : ['next'],
      text: t(missing > 0 ? 'speech.turn' : 'speech.turnOnly', { name: players[nextPlayer], n: missing }),
    });
  }
  return parts;
}
