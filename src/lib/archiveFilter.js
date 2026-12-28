// Hľadanie v archíve podľa hráča, roka a výsledku.
import { getWinners, isCompletedGame } from './stats.js';

export const EMPTY_FILTER = { query: '', year: '', result: '' };
export const RESULTS = ['won', 'lost', 'draw', 'unfinished'];

// Bez diakritiky a veľkosti písmen, aby „tomas“ našlo „Tomáš“.
export const plain = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

const yearOf = (g) => { const y = new Date(g?.date || g?.finishedAt || NaN).getFullYear(); return Number.isFinite(y) ? String(y) : ''; };

export function archiveYears(tournaments) {
  return [...new Set(tournaments.map(yearOf).filter(Boolean))].sort().reverse();
}

export function filterArchive(tournaments, { query = '', year = '', result = '' }) {
  const q = plain(query);
  return tournaments.filter((g) => {
    if (!Array.isArray(g?.players)) return !q && !year && !result; // poškodený záznam vidno len bez filtra
    const hits = g.players.map((p, i) => (plain(p).includes(q) ? i : -1)).filter((i) => i >= 0);
    if (q && hits.length === 0) return false;
    if (year && yearOf(g) !== year) return false;
    if (!result) return true;
    const completed = isCompletedGame(g);
    if (result === 'unfinished') return !completed;
    if (!completed) return false;
    const winners = getWinners(g);
    if (result === 'draw') return winners.length > 1;
    // Výhra a prehra sa vzťahujú na hľadaného hráča.
    const won = hits.some((i) => winners.includes(i));
    return result === 'won' ? won && winners.length === 1 : !won;
  });
}
