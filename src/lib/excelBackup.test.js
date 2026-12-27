import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import { buildBackupWorkbook, parseBackupWorkbook, withoutDuplicates } from './excelBackup.js';

const t = (key) => key;
const g = (id, players, rounds, targetScore, status, winner) => ({ id, players, rounds, targetScore, status, winner,
  date: '2026-10-01T18:00:12.000Z', finishedAt: '2026-10-01T19:30:40.000Z', minWriteOff: 350, penalty: -500 });
const GAMES = [
  g(1, ['Ján Novák', 'Eva Malá'], [[1000, 500], [1000, 500]], 2000, 'finished', 0),
  g(2, ['Anna', 'Boris'], [[5000, 5000], [5000, 5000]], 10000, 'finished', [0, 1]),
  g(3, ['Ján Novák', 'Ján Starý'], [[6000, 9900], [4000, 'dash'], [null, 200]], 10000, 'finished', 1),
  g(4, ['Anna', 'Boris'], [[4000, 3000], [2000, 1000]], 10000, 'aborted', null),
  g('scan_5', ['Anna', 'Boris'], [[null, 'dash'], [1000, -1000], [4000, 2000]], 5000, 'finished', 0),
  g(6, ['Anna, st.', 'Anna, st.'], [[2000, 1000]], 2000, 'finished', 0),
];
// cez skutočný súbor .xlsx, nie iba cez objekt v pamäti
const file = (wb) => XLSX.read(XLSX.write(wb, { type: 'array', bookType: 'xlsx' }), { type: 'array' });
const restore = (wb) => parseBackupWorkbook(XLSX, file(wb), t).games;
const KEYS = ['players', 'rounds', 'targetScore', 'status', 'winner'];
const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k]]));

// záloha z verzie 1.8.0: bez „Údajov na obnovu“
function legacy(games) {
  const wb = buildBackupWorkbook(XLSX, games);
  for (const name of wb.SheetNames.slice(1)) {
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: null });
    wb.Sheets[name] = XLSX.utils.aoa_to_sheet(aoa.slice(0, aoa.findIndex((r) => r[0] === 'Údaje na obnovu')));
  }
  return wb;
}

describe('záloha do Excelu a obnova', () => {
  it('obnoví hry presne vrátane času, cieľa, remízy a pravidiel', () => {
    const keys = [...KEYS, 'id', 'date', 'finishedAt', 'minWriteOff', 'penalty'];
    expect(restore(buildBackupWorkbook(XLSX, GAMES)).map((x) => pick(x, keys))).toEqual(GAMES.map((x) => pick(x, keys)));
  });

  it('staršia záloha: stav, cieľ, celé mená aj remíza', () => {
    const src = GAMES.slice(0, 5);
    expect(restore(legacy(src)).map((x) => pick(x, KEYS))).toEqual(src.map((x) => pick(x, KEYS)));
  });

  it('ručne písaná tabuľka bez víťaza: najvyšší súčet', () => {
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Hra 1. 5. 2026'], [], ['Kolo', 'A', 'B'], [1, 5000, 3000], [2, 10000, 4000]]), 'List1');
    expect(restore(wb)[0]).toMatchObject({ winner: 0, status: 'finished', targetScore: 10000, rounds: [[5000, 3000], [5000, 1000]] });
  });

  it('druhý import toho istého súboru nič nezdvojí', () => {
    expect(withoutDuplicates(restore(buildBackupWorkbook(XLSX, GAMES)), GAMES)).toEqual({ imported: [], duplicates: 6 });
    expect(withoutDuplicates(restore(legacy(GAMES.slice(0, 5))), GAMES)).toEqual({ imported: [], duplicates: 5 });
  });

  it('nové hry pridá', () => {
    expect(withoutDuplicates(restore(buildBackupWorkbook(XLSX, GAMES)), GAMES.slice(0, 2)).imported.map((x) => x.id)).toEqual([3, 4, 'scan_5', 6]);
  });
});
