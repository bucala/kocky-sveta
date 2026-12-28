// Výsledok hry ako obrázok PNG 1080 px na zdieľanie. Farby a písmo berie zo skinu.
import { computePlayerTotals, computeRanking } from './tournamentEngine.js';
import { getWinners } from './stats.js';
import { formatDateTime } from './format.js';

const W = 1080;
const ROW = 104;

// Skráti text na šírku, ak ani najmenšie písmo nestačí.
function fitText(ctx, text, maxWidth, size, min, font) {
  let s = size;
  do { ctx.font = font(s); if (ctx.measureText(text).width <= maxWidth) return text; s -= 4; } while (s >= min);
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut}…`;
}

export async function renderResultImage(tournament, { t, locale }) {
  const css = getComputedStyle(document.documentElement);
  const v = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  const color = { bg: v('--ks-bg-main', '#0e0c0a'), text: v('--ks-text', '#f4e9d0'), muted: v('--ks-text-muted', '#a89878'), accent: v('--ks-accent', '#d4b86a') };
  const stack = v('--ks-font-display', 'Georgia, serif');
  const font = (px, weight = 700) => `${weight} ${px}px ${stack}`;
  try { await document.fonts?.load(font(48)); } catch { /* náhradné písmo */ }

  const totals = computePlayerTotals(tournament.rounds, tournament.players.length);
  const winners = getWinners(tournament);
  const ranking = computeRanking(tournament.players, totals);
  const listTop = 620;
  const H = listTop + ranking.length * ROW + 150;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color.bg; ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 260, 40, W / 2, 260, 620);
  glow.addColorStop(0, color.accent); glow.addColorStop(1, 'transparent');
  ctx.globalAlpha = 0.2; ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  ctx.strokeStyle = color.accent; ctx.lineWidth = 4; ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color.accent; ctx.font = font(52); ctx.fillText('KOCKY SVETA', W / 2, 130);
  ctx.fillStyle = color.muted; ctx.font = font(34, 500);
  ctx.fillText(formatDateTime(tournament.finishedAt || tournament.date, locale), W / 2, 182);
  ctx.fillStyle = color.accent; ctx.font = font(42);
  ctx.fillText(winners.length > 1 ? t('archive.drawN', { n: winners.length }) : t('archive.winner'), W / 2, 300);
  ctx.fillStyle = color.text;
  ctx.fillText(fitText(ctx, winners.map((i) => tournament.players[i]).join(' & '), W - 160, 132, 56, font), W / 2, 428);
  ctx.fillStyle = color.accent; ctx.font = font(72);
  ctx.fillText(t('archive.points', { n: (totals[winners[0]] ?? 0).toLocaleString(locale) }), W / 2, 530);

  ranking.forEach((p, i) => {
    const y = listTop + i * ROW;
    const won = winners.includes(p.playerIdx);
    ctx.globalAlpha = won ? 0.22 : 0.07; ctx.fillStyle = won ? color.accent : color.text;
    ctx.fillRect(80, y, W - 160, ROW - 14); ctx.globalAlpha = 1;
    const base = y + 60;
    ctx.textAlign = 'left'; ctx.fillStyle = color.muted; ctx.font = font(42); ctx.fillText(`${p.rank}.`, 110, base);
    ctx.fillStyle = won ? color.accent : color.text; ctx.fillText(fitText(ctx, p.name, 540, 50, 34, font), 190, base);
    ctx.textAlign = 'right'; ctx.font = font(50); ctx.fillText(p.total.toLocaleString(locale), W - 110, base);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = color.muted; ctx.font = font(32, 500);
  ctx.fillText(t('image.footer', { target: (tournament.targetScore || 10000).toLocaleString(locale), n: tournament.rounds.length }), W / 2, H - 78);

  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('toBlob'))), 'image/png'));
}
