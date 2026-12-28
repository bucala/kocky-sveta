import { findNewEntry } from './gameEvents.js';

// Nájde práve pripísané body medzi dvoma stavmi tabuľky. Čiarka, vrátený zápis
// ani zmena viacerých políčok naraz sa nepočíta.
export function findNewScore(prev, next) {
  const found = findNewEntry(prev, next);
  return found && typeof found.value === 'number' && found.value !== 0 ? found : null;
}
