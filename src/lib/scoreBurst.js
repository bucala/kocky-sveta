// Nájde práve pripísaný zápis medzi dvoma stavmi tabuľky. Vráti null, ak sa
// nič nepripísalo (čiarka, vrátený zápis) alebo sa zmenilo viac políčok naraz
// (načítanie inej hry, synchronizácia po návrate z offline).
export function findNewScore(prev, next) {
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
  return found && typeof found.value === 'number' && found.value !== 0 ? found : null;
}
