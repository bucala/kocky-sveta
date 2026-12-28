import fs from 'node:fs';
import { describe, it, expect } from 'vitest';
import { loadSoundSettings, soundGain, DEFAULT_SOUND_SETTINGS } from './soundSettings.js';
import { deservesFunny, findNewEntry, soundForEntry } from './gameEvents.js';
import { DEFAULT_FUNNY_MODES, loadFunnyModes, loadTextScale } from './displayPrefs.js';
import { gamesSinceBackup, loadBackupState, newestGameTime, shouldRemind } from './backupReminder.js';
import { archiveYears, filterArchive } from './archiveFilter.js';
import { groupRecords, headToHead, winStreak } from './records.js';
import { parseRoomLink, roomLink } from './roomLink.js';
import { translate } from './i18n.js';

const game = (players, rounds, winner, date, extra = {}) => ({ id: date, players, rounds, winner, date, finishedAt: date, status: 'finished', targetScore: 10000, ...extra });
const G = [
  game(['Tomáš', 'Boris'], [[10000, 500]], 0, '2025-01-01T10:00:00Z'),
  game(['Boris', 'Tomáš', 'Eva'], [[3000, 1000, 4000], [0, 9000, 6000]], [1, 2], '2025-06-01T10:00:00Z'),
  game(['Tomáš', 'Boris'], [[6000, 9000], [4000, 'dash']], 0, '2026-02-01T10:00:00Z'),
  game(['Tomáš', 'Boris'], [[5000, 1000], [5000, 1000]], 0, '2026-03-01T10:00:00Z'),
  { ...game(['Eva', 'Boris'], [[100, null]], null, '2026-04-01T10:00:00Z'), status: 'aborted' },
];

describe('nastavenie zvukov', () => {
  it('prevezme starý prepínač a opraví neplatné hodnoty', () => {
    expect(loadSoundSettings(null, false).enabled).toBe(false);
    expect(loadSoundSettings(null, undefined).enabled).toBe(true);
    const s = loadSoundSettings({ enabled: true, volume: 900, pack: 'x', levels: { score: 9, dash: 'a' }, voice: 'zle' }, false);
    expect(s).toMatchObject({ enabled: true, volume: 100, pack: 'real', voice: 'off' });
    expect(s.levels).toMatchObject({ score: 3, dash: DEFAULT_SOUND_SETTINGS.levels.dash });
  });
  it('hlasitosť násobí skupinu a celok; vypnuté je ticho', () => {
    const s = { ...DEFAULT_SOUND_SETTINGS, volume: 50 };
    expect(soundGain(s, 'win')).toBe(0.5);
    expect(soundGain(s, 'click')).toBe(0);
    expect(soundGain({ ...s, enabled: false }, 'win')).toBe(0);
  });
});

describe('udalosti hry', () => {
  it('nájde čiarku aj body, vrátený zápis nie', () => {
    expect(findNewEntry([], [['dash', null]])).toEqual({ round: 0, player: 0, value: 'dash' });
    expect(findNewEntry([[300, null]], [])).toBeNull();
    expect(findNewEntry([], [[1, 2]])).toBeNull();
  });
  it('vyberie zvuk podľa zápisu', () => {
    const snd = (prev, next) => soundForEntry(findNewEntry(prev, next), prev, next, 2);
    expect(snd([], [[300, null]])).toBe('score');
    expect(snd([], [[1000, null]])).toBe('bank');
    expect(snd([], [[-1000, null]])).toBe('penalty');
    expect(snd([], [['dash', null]])).toBe('dash');
    expect(snd([[300, null]], [[300, 500]])).toBe('milestone');
  });
  it('hláška patrí len zaostávajúcemu s malým zápisom', () => {
    expect(deservesFunny({ player: 1, value: 300 }, [[2000, 'dash']], 2, 10000)).toBe(true);
    expect(deservesFunny({ player: 1, value: 500 }, [[2000, 'dash']], 2, 10000)).toBe(false);
    expect(deservesFunny({ player: 0, value: 300 }, [[2000, 'dash']], 2, 10000)).toBe(false);
  });
});

describe('zobrazenie', () => {
  it('zapisovateľ má hlášky predvolene vypnuté, voľba používateľa platí', () => {
    expect(DEFAULT_FUNNY_MODES).toMatchObject({ recorder: false, observer: true, observerSimplified: true });
    expect(loadFunnyModes({ recorder: true, basic: 'x' })).toMatchObject({ recorder: true, basic: true });
  });
  it('neznáma veľkosť písma je bežná', () => {
    expect(loadTextScale('large')).toBe('large');
    expect(loadTextScale('toString')).toBe('normal');
    expect(loadTextScale(null)).toBe('normal');
  });
});

describe('pripomienka zálohy', () => {
  const many = (n) => Array.from({ length: n }, (_, i) => ({ date: 1000 + i }));
  it('ozve sa po 10 hrách a po odložení až po ďalších 10', () => {
    expect(shouldRemind(many(9), loadBackupState())).toBe(false);
    expect(shouldRemind(many(10), loadBackupState())).toBe(true);
    expect(shouldRemind(many(19), { lastAt: 0, snoozedAt: 10 })).toBe(false);
    expect(shouldRemind(many(20), { lastAt: 0, snoozedAt: 10 })).toBe(true);
  });
  it('zálohované hry nepočíta', () => {
    expect(gamesSinceBackup(many(10), { lastAt: newestGameTime(many(8)), snoozedAt: 0 })).toBe(2);
  });
});

describe('hľadanie v archíve', () => {
  it('hráč bez diakritiky, rok, výsledok', () => {
    expect(filterArchive(G, { query: 'tomas' })).toHaveLength(4);
    expect(filterArchive(G, { query: 'tomas', result: 'won' })).toHaveLength(3);
    expect(filterArchive(G, { query: 'boris', result: 'lost' })).toHaveLength(4);
    expect(filterArchive(G, { result: 'draw' })).toHaveLength(1);
    expect(filterArchive(G, { result: 'unfinished' })).toHaveLength(1);
    expect(filterArchive(G, { year: '2025', query: 'eva' })).toHaveLength(1);
    expect(archiveYears(G)).toEqual(['2026', '2025']);
  });
});

describe('vzájomné zápasy a rekordy', () => {
  it('bilancia a série', () => {
    expect(headToHead(G, 'tomáš')).toEqual([
      { name: 'Boris', games: 4, wins: 4, losses: 0, other: 0 },
      { name: 'Eva', games: 1, wins: 0, losses: 0, other: 1 },
    ]);
    expect(winStreak(G, 'Tomáš')).toEqual({ longest: 2, current: 2 });
  });
  it('rekordy partie', () => {
    const r = groupRecords(G);
    expect(r.bestRound).toMatchObject({ value: 10000, name: 'Tomáš' });
    expect(r.fastest).toMatchObject({ value: 1 });
    expect(r.margin).toMatchObject({ value: 9500 });
    expect(r.streak).toMatchObject({ value: 2, name: 'Tomáš' });
    expect(groupRecords([]).bestRound).toBeNull();
  });
  it('dopísané body pri 6 rovnakých nie sú rekordný zápis', () => {
    const g = game(['A', 'B'], [[200, 300], [9800, null]], 0, '2026-01-01', { _suddenWin: { playerIdx: 0, round: 1 } });
    expect(groupRecords([g]).bestRound.value).toBe(300);
  });
});

describe('odkaz do miestnosti', () => {
  it('prečíta vlastný odkaz a iné odmietne', () => {
    expect(parseRoomLink(roomLink('AB12CD'))).toBe('AB12CD');
    expect(parseRoomLink(roomLink('NAŠA CHATA'))).toBe('NAŠA CHATA');
    expect(parseRoomLink('https://x.sk/?room=AB')).toBeNull();
    expect(parseRoomLink('https://x.sk/join?room=../a')).toBeNull();
    expect(parseRoomLink('nie je odkaz')).toBeNull();
  });
});

it('všetky preklady použité v kóde existujú v oboch jazykoch', () => {
  const src = fs.readFileSync('src/lib/i18n.js', 'utf8');
  const [sk, en] = src.split(/\n {2}en: \{/);
  const keys = (s) => [...s.matchAll(/^ {4}'([\w.]+)':/gm)].map((m) => m[1]).sort();
  expect(keys(en)).toEqual(keys(sk));
  expect(translate('en', 'rematch.same')).toBe('Rematch');
});
