// Vzájomné zápasy a rekordy z archívu. Čisté funkcie bez Reactu.
import { computePlayerTotals } from './tournamentEngine.js';
import { completedGames, gameDate, getWinners, nameKey } from './stats.js';

const label = (n) => String(n).trim();

// Bilancia hráča proti každému súperovi: { name, games, wins, losses, other }.
// `other` = remíza medzi nimi alebo hru vyhral niekto tretí.
export function headToHead(tournaments, player) {
  const me = nameKey(player);
  const map = new Map();
  for (const g of completedGames(tournaments)) {
    const keys = g.players.map(nameKey);
    const mine = keys.indexOf(me);
    if (mine < 0) continue;
    const winners = getWinners(g);
    const iWon = winners.includes(mine);
    keys.forEach((key, i) => {
      if (!key || key === me || keys.indexOf(key) !== i) return;
      const row = map.get(key) || { name: label(g.players[i]), games: 0, wins: 0, losses: 0, other: 0 };
      const heWon = winners.includes(i);
      row.games++;
      if (iWon && !heWon) row.wins++;
      else if (heWon && !iWon) row.losses++;
      else row.other++;
      map.set(key, row);
    });
  }
  return [...map.values()].sort((a, b) => b.games - a.games || b.wins - a.wins || a.name.localeCompare(b.name, 'sk'));
}

// Séria samostatných výhier: { longest, current }.
export function winStreak(tournaments, player) {
  const me = nameKey(player);
  let run = 0, longest = 0;
  for (const g of completedGames(tournaments).reverse()) { // od najstaršej
    const i = g.players.map(nameKey).indexOf(me);
    if (i < 0) continue;
    const w = getWinners(g);
    run = w.length === 1 && w[0] === i ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return { longest, current: run };
}

// Rekordy celej partie; chýbajúci rekord je null. Pri zhode platí skorší držiteľ.
export function groupRecords(tournaments) {
  const games = completedGames(tournaments).reverse();
  let bestRound = null, fastest = null, margin = null, streak = null;
  const runs = new Map();
  for (const g of games) {
    const date = gameDate(g);
    const six = g._suddenWin; // výhra 6 rovnakými zapisuje chýbajúce body, nie skutočný hod
    g.rounds.forEach((r, ri) => (r || []).forEach((v, pi) => {
      if (typeof v !== 'number' || !g.players[pi]) return;
      if (six && six.playerIdx === pi && six.round === ri) return;
      if (v > (bestRound?.value ?? 0)) bestRound = { value: v, name: label(g.players[pi]), date };
    }));
    const winners = getWinners(g);
    if (winners.length !== 1) { g.players.forEach((p) => runs.set(nameKey(p), 0)); continue; }
    const name = label(g.players[winners[0]]);
    const target = g.targetScore || 10000;
    const count = g.rounds.filter((r) => (r || []).some((v) => v !== null && v !== undefined)).length;
    // Rýchlosť má zmysel porovnať len pri rovnakom cieli – klasická hra do 10 000.
    if (target === 10000 && count > 0 && (!fastest || count < fastest.value)) fastest = { value: count, name, date };
    const totals = computePlayerTotals(g.rounds, g.players.length);
    const second = Math.max(...totals.filter((_, i) => i !== winners[0]));
    const diff = totals[winners[0]] - second;
    if (diff > (margin?.value ?? 0)) margin = { value: diff, name, date };
    new Set(g.players.map(nameKey)).forEach((key) => {
      const won = key === nameKey(name);
      const run = won ? (runs.get(key) || 0) + 1 : 0;
      runs.set(key, run);
      if (won && run > (streak?.value ?? 1)) streak = { value: run, name, date };
    });
  }
  return { bestRound, fastest, margin, streak };
}
