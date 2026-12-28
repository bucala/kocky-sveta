import { describe, it, expect } from 'vitest';
import { findNewScore } from './scoreBurst.js';

describe('findNewScore', () => {
  it('nájde nový zápis v rozohranom aj v novom kole', () => {
    expect(findNewScore([[300, null]], [[300, 450]])).toEqual({ round: 0, player: 1, value: 450 });
    expect(findNewScore([[300, 450]], [[300, 450], [1000, null]])).toEqual({ round: 1, player: 0, value: 1000 });
    expect(findNewScore([], [[-1000, null]])).toEqual({ round: 0, player: 0, value: -1000 });
  });
  it('čiarka efekt spustí', () => {
    expect(findNewScore([[300, null]], [[300, 'dash']])).toEqual({ round: 0, player: 1, value: 'dash' });
  });
  it('prázdne nové kolo efekt nespustí', () => {
    expect(findNewScore([[300, 400]], [[300, 400], [null, null]])).toBeNull();
  });
  it('vrátenie, prepis a viac zmien naraz efekt nespustia', () => {
    expect(findNewScore([[300, 450]], [[300, null]])).toBeNull();
    expect(findNewScore([[300]], [[500]])).toBeNull();
    expect(findNewScore([], [[300, 400]])).toBeNull();
    expect(findNewScore(undefined, [[300]])).toBeNull();
  });
});
