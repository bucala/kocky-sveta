// Čo sa práve zapísalo do tabuľky – pre zvuky, hlas a hlášky. Iba číta stav,
// takže funguje aj na zariadení, ktoré hru len sleduje online (napr. TV).
import { computePlayerTotals } from './tournamentEngine.js';

// Jediné nové políčko medzi dvoma stavmi tabuľky, inak null (vrátený zápis,
// načítanie inej hry, viac zmien naraz po návrate z offline).
export function findNewEntry(prev, next) {
  if (!Array.isArray(prev) || !Array.isArray(next) || prev === next) return null;
  let found = null;
  for (let round = 0; round < Math.max(prev.length, next.length); round++) {
    const before = prev[round] || [], after = next[round] || [];
    for (let player = 0; player < Math.max(before.length, after.length); player++) {
      const a = before[player] ?? null, b = after[player] ?? null;
      if (a === b) continue;
      if (a !== null || found) return null;
      found = { round, player, value: b };
    }
  }
  return found;
}

const BIG_SCORE = 1000;

function soleLeader(totals) {
  const max = Math.max(...totals);
  return max > 0 && totals.filter((x) => x === max).length === 1 ? totals.indexOf(max) : -1;
}

// Názov zvuku pre nový zápis.
export function soundForEntry(entry, prevRounds, rounds, playerCount) {
  if (entry.value === 'dash' || entry.value === 0) return 'dash';
  if (entry.value < 0) return 'penalty';
  const before = soleLeader(computePlayerTotals(prevRounds, playerCount));
  const after = soleLeader(computePlayerTotals(rounds, playerCount));
  if (before !== -1 && after === entry.player && before !== after) return 'milestone'; // nový líder
  return entry.value >= BIG_SCORE ? 'bank' : 'score';
}

// Podpichovacia hláška patrí hráčovi, ktorý zaostáva a zapísal málo.
export function deservesFunny(entry, prevRounds, playerCount, target) {
  if (typeof entry.value !== 'number' || entry.value <= 0 || entry.value >= 500) return false;
  const totals = computePlayerTotals(prevRounds, playerCount);
  const total = totals[entry.player];
  if (total + entry.value >= target) return false;
  return total < Math.max(...totals) - 1500
    || (total === Math.min(...totals) && totals.some((x) => x > total + 800));
}
