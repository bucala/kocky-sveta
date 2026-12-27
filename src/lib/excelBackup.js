// Záloha archívu do Excelu a jej obnova. Čisté funkcie: knižnica XLSX sa odovzdáva
// zvonka, lebo sa v aplikácii načítava až pri prvom použití.
import { formatDateTime } from './format.js';

const WIN = '🏆';

function winnersOf(tour) {
  if (tour.winner === null || tour.winner === undefined) return [];
  return Array.isArray(tour.winner) ? tour.winner : [tour.winner];
}

const STATUS_LABEL = { finished: 'Dokončený', aborted: 'Nedokončený' };

export function buildBackupWorkbook(XLSX, tournaments) {
  const wb = XLSX.utils.book_new();
  const summaryRows = tournaments.map((tour, idx) => {
    const names = winnersOf(tour).map((i) => tour.players[i]);
    return {
      '#': idx + 1,
      'Začiatok': formatDateTime(tour.date),
      'Koniec': tour.finishedAt ? formatDateTime(tour.finishedAt) : '—',
      'Cieľ': tour.targetScore || 10000,
      'Počet hráčov': tour.players.length,
      'Hráči': tour.players.join(', '),
      'Víťaz': names.length === 0 ? '—' : names.length === 1 ? names[0] : `Remíza: ${names.join(', ')}`,
      'Stav': STATUS_LABEL[tour.status] || 'Aktívny',
    };
  });
  const summaryWs = XLSX.utils.json_to_sheet(summaryRows);
  summaryWs['!cols'] = [{ wch: 5 }, { wch: 20 }, { wch: 20 }, { wch: 8 }, { wch: 12 }, { wch: 30 }, { wch: 20 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Prehľad');

  tournaments.forEach((tour, i) => {
    const aoa = [];
    const startedAt = new Date(tour.date);
    const finishedAt = tour.finishedAt ? new Date(tour.finishedAt) : null;
    const time = (d) => d.toLocaleTimeString('sk-SK', { hour: '2-digit', minute: '2-digit' });
    const datePart = startedAt.toLocaleDateString('sk-SK', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\s/g, '');
    const timePart = finishedAt ? `${time(startedAt)}-${time(finishedAt)}` : time(startedAt);
    aoa.push([`Hra ${datePart} ${timePart} — ${tour.players.join(', ')}`]);
    aoa.push([]);
    aoa.push(['Kolo', ...tour.players]);

    const cumulative = new Array(tour.players.length).fill(0);
    (tour.rounds || []).forEach((round, roundIndex) => {
      const row = [roundIndex + 1];
      for (let p = 0; p < tour.players.length; p++) {
        const val = round[p];
        if (typeof val === 'number') {
          cumulative[p] += val;
          row.push(cumulative[p]);
        } else {
          row.push(val === 'dash' ? '—' : null);
        }
      }
      aoa.push(row);
    });
    aoa.push(['MAX', ...cumulative]);

    const winners = winnersOf(tour);
    const parts = winners.map((w) => `${tour.players[w]} (${cumulative[w]})`);
    if (parts.length === 0) aoa.push(['— Nedokončený turnaj']);
    else aoa.push([`${WIN} ${parts.length === 1 ? 'Víťaz' : 'Remíza'}: ${parts.join(', ')}`]);

    // Údaje na presnú obnovu. Značka víťaza je v stĺpci hráča, aby nezáležalo na menách.
    aoa.push([]);
    aoa.push(['Údaje na obnovu']);
    aoa.push(['Stav', STATUS_LABEL[tour.status] || 'Nedokončený']);
    aoa.push(['Cieľ', tour.targetScore || 10000]);
    aoa.push(['Výhra', ...tour.players.map((_, p) => (winners.includes(p) ? WIN : null))]);
    aoa.push(['Začiatok', tour.date ?? null]);
    aoa.push(['Koniec', tour.finishedAt ?? null]);
    aoa.push(['ID', String(tour.id ?? '')]);
    aoa.push(['Pravidlá', JSON.stringify({ minWriteOff: tour.minWriteOff, penalty: tour.penalty, ruleSnapshot: tour.ruleSnapshot })]);

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!cols'] = [{ wch: 16 }, ...tour.players.map(() => ({ wch: 14 }))];
    XLSX.utils.book_append_sheet(wb, ws, `Hra ${i + 1}`.substring(0, 31));
  });
  return wb;
}

const text = (v) => (v === null || v === undefined ? '' : String(v).trim());
const isDash = (v) => ['—', '-', '–', '−'].includes(text(v));

function asNumber(v) {
  if (typeof v === 'number') return v;
  const n = parseFloat(text(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function validIso(v) {
  const d = new Date(text(v));
  return text(v) && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
}

// Prehľad v staršej zálohe (do 1.8.0) nesie cieľ a stav hry; riadok # patrí listu „Hra #“.
function readSummary(XLSX, wb) {
  const name = wb.SheetNames.find((n) => /prehľad|prehlad|summary/i.test(n));
  const rows = name ? XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: null, raw: true }) : [];
  return new Map(rows.map((r) => [`Hra ${r['#']}`, r]));
}

// Riadky pod nadpisom „Údaje na obnovu“ (zálohy od 1.8.1).
function readDetails(aoa) {
  const from = aoa.findIndex((r) => text(r?.[0]) === 'Údaje na obnovu');
  if (from < 0) return null;
  return new Map(aoa.slice(from + 1).filter((r) => text(r?.[0])).map((r) => [text(r[0]), r.slice(1)]));
}

// „🏆 Víťaz: Ján Novák (10000)“ alebo „🏆 Remíza: Anna (10000), Boris (10000)“.
// Vráti indexy víťazov, [] pre nedokončený turnaj, null keď záloha víťaza neuvádza.
function winnersFromLine(aoa, players) {
  const find = (name) => players.findIndex((p) => p.toLowerCase() === name.trim().toLowerCase());
  for (const row of aoa) {
    const cell = text(row?.[0]);
    if (/nedokončený turnaj/i.test(cell)) return [];
    const m = cell.match(/^(?:🏆\s*)?(?:víťaz|vitaz|remíza|remiza)[^:]*:\s*(.+)$/iu);
    if (!m) continue;
    const scored = [...m[1].matchAll(/(.+?)\s*\(-?[\d\s]+\)(?:,\s*|$)/g)].map((x) => find(x[1]));
    const found = (scored.length ? scored : [find(m[1])]).filter((i) => i >= 0);
    return found.length ? found : null;
  }
  return null;
}

export function parseBackupWorkbook(XLSX, wb, t) {
  const games = [];
  const skipped = [];
  const summary = readSummary(XLSX, wb);

  for (const sheetName of wb.SheetNames) {
    if (/prehľad|prehlad|summary/i.test(sheetName)) continue;
    const aoa = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: null, raw: true });
    if (!aoa || aoa.length < 4) { skipped.push(t('app.import.skip.short', { sheet: sheetName })); continue; }

    const columnsRowIdx = aoa.slice(0, 6).findIndex((r) => /^kolo$/i.test(text(r?.[0])));
    if (columnsRowIdx < 0) { skipped.push(t('app.import.skip.noRoundRow', { sheet: sheetName })); continue; }

    const players = [];
    for (const v of aoa[columnsRowIdx].slice(1)) {
      if (!text(v)) break;
      players.push(text(v));
    }
    if (players.length < 2) { skipped.push(t('app.import.skip.noPlayers', { sheet: sheetName })); continue; }

    const cumulativeRows = [];
    for (const row of aoa.slice(columnsRowIdx + 1)) {
      if (!Number.isFinite(parseInt(text(row?.[0]), 10))) break; // MAX, víťaz, prázdny riadok
      cumulativeRows.push(row.slice(1, 1 + players.length));
    }
    if (cumulativeRows.length === 0) { skipped.push(t('app.import.skip.noRows', { sheet: sheetName })); continue; }

    // Záloha má priebežné súčty, hra si pamätá body za kolo.
    const totals = players.map(() => 0);
    const rounds = cumulativeRows.map((row) => players.map((_, p) => {
      if (isDash(row[p])) return 'dash';
      const n = asNumber(row[p]);
      if (n === null) return null;
      const delta = n - totals[p];
      totals[p] = n;
      return delta;
    }));
    const maxTotal = Math.max(...totals);

    const details = readDetails(aoa);
    const overview = summary.get(sheetName);

    let winners = details?.has('Výhra')
      ? players.map((_, p) => p).filter((p) => text(details.get('Výhra')[p]))
      : winnersFromLine(aoa, players);
    // Ručne písaná tabuľka bez víťaza: ako doteraz najvyšší súčet od 5 000 bodov.
    if (winners === null) winners = maxTotal >= 5000 ? [totals.indexOf(maxTotal)] : [];

    const statusLabel = text(details?.get('Stav')?.[0] ?? overview?.['Stav']);
    const finished = winners.length > 0 && !/^nedokonč/i.test(statusLabel);
    const target = asNumber(details?.get('Cieľ')?.[0] ?? overview?.['Cieľ']);

    // Dátum z hlavičky (staršie zálohy), presný čas z údajov na obnovu.
    const header = text(aoa[0]?.[0]);
    const d = header.match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/);
    const h = header.match(/(\d{1,2}):(\d{2})(?:\s*[-–—]\s*(\d{1,2}):(\d{2}))?/);
    let start = new Date();
    let end = null;
    if (d) {
      start = new Date(+d[3], +d[2] - 1, +d[1], h ? +h[1] : 12, h ? +h[2] : 0);
      if (h?.[3]) {
        end = new Date(+d[3], +d[2] - 1, +d[1], +h[3], +h[4]);
        if (end < start) end.setDate(end.getDate() + 1); // hra cez polnoc
      }
    }
    const date = validIso(details?.get('Začiatok')?.[0]) || start.toISOString();

    let extra = {};
    try { extra = JSON.parse(text(details?.get('Pravidlá')?.[0]) || '{}') || {}; } catch { /* poškodený riadok */ }
    const id = text(details?.get('ID')?.[0]);

    games.push({
      id: id ? (/^\d{1,15}$/.test(id) ? Number(id) : id) : Date.now() + Math.floor(Math.random() * 1000) + games.length,
      date,
      finishedAt: validIso(details?.get('Koniec')?.[0]) || (end || new Date(date)).toISOString(),
      players,
      rounds,
      currentPlayer: 0,
      currentRound: rounds.length,
      status: finished ? 'finished' : 'aborted',
      winner: !finished ? null : winners.length === 1 ? winners[0] : winners,
      confirmationPendingPlayer: null,
      targetScore: target > 0 ? target : (maxTotal >= 3500 && maxTotal < 7500 ? 5000 : 10000),
      minWriteOff: Number.isFinite(extra.minWriteOff) ? extra.minWriteOff : 300,
      ...(Number.isFinite(extra.penalty) ? { penalty: extra.penalty } : {}),
      ...(Array.isArray(extra.ruleSnapshot) ? { ruleSnapshot: extra.ruleSnapshot } : {}),
      imported: true,
      importedFrom: sheetName,
    });
  }
  return { games, skipped };
}

// Tá istá hra: rovnaké ID, alebo (staršie zálohy bez ID) rovnakí hráči, zápisy a minúta začiatku.
const signature = (g) => JSON.stringify([
  Math.floor(new Date(g.date).getTime() / 60000), g.players.map(text),
  (g.rounds || []).map((r) => g.players.map((_, p) => r[p] ?? null)),
]);

export function withoutDuplicates(games, existing) {
  const ids = new Set(existing.map((g) => String(g.id)));
  const seen = new Set(existing.map(signature));
  const imported = [];
  for (const g of games) {
    const sig = signature(g);
    if (ids.has(String(g.id)) || seen.has(sig)) continue;
    ids.add(String(g.id));
    seen.add(sig);
    imported.push(g);
  }
  return { imported, duplicates: games.length - imported.length };
}
