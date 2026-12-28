// Pripomienka zálohy: po každých 10 nových hrách od posledného exportu.
export const REMIND_EVERY = 10;

const time = (v) => { const ms = typeof v === 'number' ? v : Date.parse(v); return Number.isFinite(ms) ? ms : 0; };
const gameTime = (g) => time(g?.finishedAt || g?.date);

export function loadBackupState(stored) {
  return { lastAt: time(stored?.lastAt), snoozedAt: Math.max(0, Number(stored?.snoozedAt) || 0) };
}

export function gamesSinceBackup(tournaments, state) {
  return (Array.isArray(tournaments) ? tournaments : []).filter((g) => gameTime(g) > state.lastAt).length;
}

// Po „Neskôr“ sa ozve až po ďalších 10 hrách.
export function shouldRemind(tournaments, state) {
  return gamesSinceBackup(tournaments, state) >= state.snoozedAt + REMIND_EVERY;
}

// Obnova zo zálohy do prázdneho archívu: tieto hry už zálohované sú.
export function newestGameTime(tournaments) {
  return tournaments.reduce((max, g) => Math.max(max, gameTime(g)), 0);
}
