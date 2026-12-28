import { findNewEntry } from './gameEvents.js';

// Nájde práve pripísané body alebo čiarku ('dash') medzi dvoma stavmi tabuľky.
// Vrátený zápis ani zmena viacerých políčok naraz sa nepočíta.
export function findNewScore(prev, next) {
  const found = findNewEntry(prev, next);
  if (!found) return null;
  return found.value === 'dash' || (typeof found.value === 'number' && found.value !== 0) ? found : null;
}
