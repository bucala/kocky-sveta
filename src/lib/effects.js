// Úroveň efektov: 'full' (všetko) alebo 'lite' (slabý hardvér).
// Režim v nastaveniach: 'auto' | 'full' | 'lite'.
export const EFFECT_MODES = ['auto', 'full', 'lite'];

// Slabé zariadenie podľa toho, čo prezradí prehliadač. Chýbajúci údaj nič neznamená.
export function isWeakDevice({ deviceMemory, hardwareConcurrency } = {}) {
  return (deviceMemory > 0 && deviceMemory <= 2) || (hardwareConcurrency > 0 && hardwareConcurrency <= 2);
}

// Medián znesie ojedinelé zaseknutie (načítanie, zápis), trvalé trhanie nie.
// 26 ms je menej než približne 38 snímok za sekundu.
export function isSlowRendering(frameTimes) {
  if (frameTimes.length < 10) return false;
  const sorted = [...frameTimes].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] > 26;
}

export function resolveEffects(mode, weak) {
  if (mode === 'full' || mode === 'lite') return mode;
  return weak ? 'lite' : 'full';
}
