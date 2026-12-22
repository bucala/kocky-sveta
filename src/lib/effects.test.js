import { describe, expect, it } from 'vitest';
import { isSlowRendering, isWeakDevice, resolveEffects } from './effects.js';
import { DEFAULT_EXTENSIONS, loadExtensions } from './extensions.js';

describe('úroveň efektov', () => {
  it('slabé zariadenie spozná podľa pamäte alebo jadier, neznáme údaje nechá na plno', () => {
    expect(isWeakDevice({ deviceMemory: 2, hardwareConcurrency: 4 })).toBe(true);
    expect(isWeakDevice({ hardwareConcurrency: 2 })).toBe(true);
    expect(isWeakDevice({ deviceMemory: 4, hardwareConcurrency: 8 })).toBe(false);
    expect(isWeakDevice({})).toBe(false);
  });
  it('trvalé trhanie áno, jedno zaseknutie nie', () => {
    expect(isSlowRendering(Array(30).fill(40))).toBe(true);
    expect(isSlowRendering([...Array(29).fill(16), 900])).toBe(false);
    expect(isSlowRendering([500, 500])).toBe(false);
  });
  it('ručná voľba má prednosť pred automatikou', () => {
    expect(resolveEffects('full', true)).toBe('full');
    expect(resolveEffects('lite', false)).toBe('lite');
    expect(resolveEffects('auto', true)).toBe('lite');
    expect(resolveEffects(undefined, false)).toBe('full');
  });
});

describe('predvolené rozšírenia', () => {
  it('konfety a kocky sú zapnuté, pozadie a herné efekty vypnuté', () => {
    expect(DEFAULT_EXTENSIONS).toMatchObject({ confetti: true, menuDice: true, background: false, gameEffects: false });
  });
  it('staré uložené nastavenie dostane konfety raz, ostatné voľby ostanú', () => {
    const migrated = loadExtensions({ confetti: false, leaderCrown: true });
    expect(migrated).toMatchObject({ confetti: true, leaderCrown: true, menuDice: true });
    expect(loadExtensions({ ...migrated, confetti: false }).confetti).toBe(false);
    expect(loadExtensions({ ...migrated, background: true, gameEffects: true })).toMatchObject({ background: true, gameEffects: true });
  });
  it('skúšobné zostavenie: pozadie sa vypne, vypnuté konfety ostanú vypnuté', () => {
    expect(loadExtensions({ _v: 2, background: true, confetti: false })).toMatchObject({ background: false, confetti: false });
  });
});
