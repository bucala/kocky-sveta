// Kontrola dát uložených v zariadení. Nečitateľné dáta sa nikdy neprepíšu prázdnymi:
// pôvodný zápis sa premenuje na „<kľúč>-damaged-<čas>“ a dá sa z neho neskôr zachraňovať.
const DAMAGED = '-damaged-';

export function isValidGame(g) {
  return !!g && typeof g === 'object'
    && Array.isArray(g.players) && g.players.length > 0
    && g.players.every((p) => typeof p === 'string' || typeof p === 'number')
    && Array.isArray(g.rounds) && g.rounds.every(Array.isArray);
}

// Rozohraná hra navyše potrebuje platného hráča na ťahu a kolo.
export function isPlayableGame(g) {
  return isValidGame(g)
    && Number.isInteger(g.currentPlayer) && g.currentPlayer >= 0 && g.currentPlayer < g.players.length
    && Number.isInteger(g.currentRound) && g.currentRound >= 0;
}

function setAside(key) {
  const raw = localStorage.getItem(key);
  if (raw === null) return;
  // Najprv uvoľniť miesto, potom zapísať kópiu; ak sa nezmestí, vrátiť pôvodný zápis.
  localStorage.removeItem(key);
  try { localStorage.setItem(`${key}${DAMAGED}${Date.now()}`, raw); }
  catch (e) { localStorage.setItem(key, raw); throw e; }
}

function read(key) {
  const raw = localStorage.getItem(key);
  if (raw === null || raw === 'null') return { value: null, damaged: false };
  try { return { value: JSON.parse(raw), damaged: false }; }
  catch { return { value: null, damaged: true }; }
}

export function readStoredArchive() {
  try {
    const { value, damaged } = read('tournaments');
    const list = Array.isArray(value) ? value : [];
    const games = list.filter(isValidGame);
    const bad = damaged || (value !== null && !Array.isArray(value)) || games.length !== list.length;
    if (bad) setAside('tournaments');
    return { games, damaged: bad };
  } catch { return { games: [], damaged: true }; }
}

export function readStoredActive() {
  try {
    const { value, damaged } = read('active');
    const ok = isPlayableGame(value);
    const bad = damaged || (value !== null && !ok);
    if (bad) setAside('active');
    return { game: ok ? value : null, damaged: bad };
  } catch { return { game: null, damaged: true }; }
}

export function cleanQuickValues(list) {
  return Array.isArray(list) ? list.filter((v) => Number.isFinite(v)) : [];
}

export function cleanPlayerNames(list) {
  return Array.isArray(list) ? list.filter((n) => typeof n === 'string' && n.trim()) : [];
}

// Záchrana z chybovej obrazovky: odloží všetko okrem archívu, čo môže brániť štartu.
export function rescueStoredData() {
  for (const key of ['active', 'extensions', 'adminSettings', 'quickValues']) {
    try { setAside(key); } catch { /* ignore */ }
  }
  try { localStorage.removeItem('ks-online'); } catch { /* ignore */ }
}

// „Vymazať všetko“ odstráni aj odložené kópie.
export function clearRescueData() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.includes(DAMAGED) || k === 'ks-unsynced')
      .forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
}
