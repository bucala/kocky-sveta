import { describe, it, expect, beforeEach } from 'vitest';
import { readStoredArchive, readStoredActive, isPlayableGame, rescueStoredData, clearRescueData } from './storedData.js';

const game = { id: 1, players: ['A', 'B'], rounds: [[100, null]], currentPlayer: 1, currentRound: 0 };
const aside = (key) => Object.keys(localStorage).filter((k) => k.startsWith(`${key}-damaged-`)).map((k) => localStorage.getItem(k));

describe('uložené dáta', () => {
  beforeEach(() => localStorage.clear());

  it('prázdne a zdravé dáta nechá tak', () => {
    expect(readStoredArchive()).toEqual({ games: [], damaged: false });
    expect(readStoredActive()).toEqual({ game: null, damaged: false });
    localStorage.setItem('tournaments', JSON.stringify([game]));
    localStorage.setItem('active', JSON.stringify(game));
    expect(readStoredArchive()).toEqual({ games: [game], damaged: false });
    expect(readStoredActive()).toEqual({ game, damaged: false });
  });

  it.each(['[{"id":1', '{}', '5'])('nečitateľný archív %s odloží bokom', (raw) => {
    localStorage.setItem('tournaments', raw);
    expect(readStoredArchive()).toEqual({ games: [], damaged: true });
    expect(aside('tournaments')).toEqual([raw]);
  });

  it('z čiastočne poškodeného archívu zachráni zdravé hry', () => {
    const raw = JSON.stringify([null, game, { id: 2 }]);
    localStorage.setItem('tournaments', raw);
    expect(readStoredArchive()).toEqual({ games: [game], damaged: true });
    expect(aside('tournaments')).toEqual([raw]);
  });

  it('pokazená rozohraná hra sa nepoužije', () => {
    for (const bad of ['{"id":1}', '5', JSON.stringify({ ...game, currentPlayer: 7 })]) {
      localStorage.clear();
      localStorage.setItem('active', bad);
      expect(readStoredActive()).toEqual({ game: null, damaged: true });
      expect(aside('active')).toEqual([bad]);
    }
    expect(isPlayableGame(null)).toBe(false);
  });

  it('oprava appky nechá archív, „Vymazať všetko“ zmaže aj odložené kópie', () => {
    localStorage.setItem('tournaments', '[]');
    localStorage.setItem('active', 'x');
    localStorage.setItem('ks-online', '{}');
    rescueStoredData();
    expect(localStorage.getItem('tournaments')).toBe('[]');
    expect(localStorage.getItem('active')).toBeNull();
    expect(localStorage.getItem('ks-online')).toBeNull();
    expect(aside('active')).toEqual(['x']);
    clearRescueData();
    expect(aside('active')).toEqual([]);
  });
});
