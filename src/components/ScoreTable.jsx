import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { RotateCcw, Crown } from 'lucide-react';
import { PLAYER_COLORS, getInitials, playerTextColor } from '../lib/extensions.js';
import { CurrentPlayerBadge } from './CurrentPlayerBadge.jsx';
import { useT, useLang, numberLocale } from '../lib/i18n.js';

function ScoreTable({ tournament, totals, highlightPlayer, highlightVariant = 'turn', pendingPreview = 0, target, displayMode = 'delta', onToggleMode, hideModeToolbar = false, hideModeToggle = false, compactObserver = false, extensions = {} }) {
  const t = useT();
  const locale = numberLocale(useLang());
  if (!tournament || !Array.isArray(tournament.players) || !Array.isArray(tournament.rounds)) return null;
  const { players, rounds } = tournament;
  const tableRef = useRef(null);

  useLayoutEffect(() => {
    if (!compactObserver) return;
    const body = tableRef.current;
    const viewport = body?.closest('.ks-observer-scroll');
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
    const table = body?.closest('table');
    const header = table?.querySelectorAll('thead th')[highlightPlayer + 1];
    const horizontal = [viewport, table, table?.parentElement].find(el => el && el.scrollWidth > el.clientWidth);
    if (horizontal && header) {
      const cell = header.getBoundingClientRect();
      const bounds = horizontal.getBoundingClientRect();
      if (cell.right > bounds.right) horizontal.scrollLeft += cell.right - bounds.right + 8;
      else if (cell.left < bounds.left + 36) horizontal.scrollLeft -= bounds.left + 36 - cell.left;
    }
  }, [compactObserver, rounds, tournament.currentRound, tournament.currentPlayer, highlightPlayer]);

  const numRounds = Math.max(rounds.length, (tournament.currentRound ?? 0) + 1);

  const cumulative = useMemo(() => {
    const result = Array.from({ length: numRounds }, () => new Array(players.length).fill(null));
    const running = new Array(players.length).fill(0);
    const everScored = new Array(players.length).fill(false);
    for (let r = 0; r < rounds.length; r++) {
      for (let p = 0; p < players.length; p++) {
        const v = rounds[r][p];
        if (typeof v === 'number') {
          running[p] += v;
          everScored[p] = true;
          result[r][p] = running[p];
        } else if (v === 'dash') {
          result[r][p] = running[p];
        } else {
          result[r][p] = null;
        }
      }
    }
    return result;
  }, [rounds, numRounds, players.length]);

  const maxTotal = Math.max(...totals, 0);
  const leaderIdx = totals.indexOf(maxTotal);
  const isTurnHighlight = highlightVariant === 'turn' && highlightPlayer >= 0 && highlightPlayer < players.length;
  const highlightColor = isTurnHighlight
    ? PLAYER_COLORS[highlightPlayer % PLAYER_COLORS.length]
    : undefined;

  return (
    <div
      className={`ks-card rounded-sm overflow-hidden ${compactObserver ? 'ks-observer-table' : ''}`}
      style={{ ...(isTurnHighlight ? { '--ks-current-player-color': highlightColor } : {}), ...(compactObserver ? { '--ks-observer-min-width': `${players.length * 96 + 36}px` } : {}) }}
    >
      {onToggleMode && !hideModeToolbar && (
        <div className={`ks-observer-toolbar flex items-center justify-between border-b border-amber-900/30 bg-stone-950/60 ${compactObserver ? 'px-3 py-1' : 'px-3 py-1.5'}`}>
          <div className={`ks-display ks-gold text-center flex-1 ${compactObserver ? 'text-xs' : 'text-sm'}`}>{t('game.observer')}</div>
          {!hideModeToggle && (
            <button onClick={onToggleMode} className={`ks-press ks-mono ks-gold flex items-center gap-1 rounded-sm hover:bg-amber-900/20 ${compactObserver ? 'text-[0.625rem] px-2 py-0.5' : 'text-[0.625rem] px-2 py-0.5'}`}>
              <RotateCcw size={10} />
              {displayMode === 'delta' ? 'Σ' : 'Δ'}
            </button>
          )}
        </div>
      )}
      <div className="overflow-x-auto ks-live-table-wrap">
        <table className="border-collapse ks-live-table">
          <colgroup>
            <col style={{ width: 36 }} />
            {players.map((_, i) => (
              <col key={i} style={{ width: `${100 / (players.length + 0.15)}%`, minWidth: `${Math.max(72, 300 / Math.max(players.length, 1))}px` }} />
            ))}
          </colgroup>
          <thead>
            <tr className="border-b border-amber-900/40">
              <th className="ks-mono ks-muted text-xs font-normal py-3 px-2 text-center sticky left-0 backdrop-blur" style={{ width: 36, background: 'var(--ks-sticky-bg, rgba(14,12,10,0.97))' }}>{t('archive.table.round')}</th>
              {players.map((p, i) => {
                const showCrown = extensions.leaderCrown && i === leaderIdx && maxTotal > 0;
                const isCurrent = isTurnHighlight && i === highlightPlayer;
                const playerColor = PLAYER_COLORS[i % PLAYER_COLORS.length];
                return (
                <th key={i} title={p}
                    className={`ks-display py-2 px-1 text-sm font-semibold text-center whitespace-nowrap overflow-hidden text-ellipsis transition-colors ${
                      isCurrent
                        ? 'ks-current-player-column ks-current-player-column-top ks-gold'
                        : i === highlightPlayer ? 'ks-gold bg-amber-900/10' : 'ks-cream'
                    }`}
                    aria-current={isCurrent ? 'true' : undefined}>
                  {extensions.coloredAvatars ? (
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className="rounded-full flex items-center justify-center text-[0.625rem] font-bold relative"
                        style={{
                          width: 26, height: 26,
                          background: playerColor,
                          color: '#1a1410',
                        }}
                      >
                        {getInitials(p)}
                        {showCrown && <Crown size={12} className="ks-gold absolute -top-2.5 left-1/2 -translate-x-1/2" fill="currentColor" />}
                      </div>
                      <span className="text-[0.6875rem] leading-none truncate max-w-[60px] block">{p}</span>
                      {isCurrent && <CurrentPlayerBadge />}
                    </div>
                  ) : (
                    <span className="inline-flex flex-col items-center gap-1">
                      <span className="inline-flex items-center gap-1">
                        {showCrown && <Crown size={12} className="ks-gold shrink-0" fill="currentColor" />}
                        {p}
                      </span>
                      {isCurrent && <CurrentPlayerBadge />}
                    </span>
                  )}
                </th>
                );
              })}
            </tr>
          </thead>
          <tbody ref={tableRef}>
            {Array.from({ length: numRounds }).map((_, rIdx) => (
              <tr key={rIdx} className="border-b border-amber-900/15 ks-live-row">
                <td className="ks-mono ks-muted text-xs py-1.5 px-2 text-center sticky left-0" style={{ background: 'var(--ks-sticky-bg, rgba(14,12,10,0.97))' }}>{rIdx + 1}</td>
                {players.map((_, pIdx) => {
                  const raw = rounds[rIdx]?.[pIdx];
                  const cum = cumulative[rIdx]?.[pIdx];
                  const value = displayMode === 'cumulative' ? cum : raw;
                  const isCurrent = isTurnHighlight && pIdx === highlightPlayer && rIdx === tournament.currentRound;
                  const isCurrentColumn = isTurnHighlight && pIdx === highlightPlayer;
                  return (
                    <td key={pIdx}
                        className={`text-center py-1.5 px-1 ks-display text-base align-middle ${
                          isCurrentColumn ? 'ks-current-player-column' : isCurrent ? 'bg-amber-900/20' : ''
                        }`}
                    >
                      {raw === 'dash' && displayMode !== 'cumulative' && <span className="ks-muted">—</span>}
                      {typeof value === 'number' && (
                        <span className={`font-medium ${value < 0 ? 'ks-score-negative text-red-300' : 'ks-cream'}`}>
                          {value.toLocaleString(locale)}
                        </span>
                      )}
                      {(value === null || value === undefined) && (
                        isCurrent && pendingPreview > 0
                          ? <span className="ks-gold italic opacity-70">+{pendingPreview}</span>
                          : null
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-amber-700/50">
              <td className="ks-mono ks-gold text-xs py-2 px-2 text-center sticky left-0" style={{ background: 'var(--ks-sticky-bg2, rgba(10,8,6,0.98))' }}>Σ</td>
              {totals.map((total, i) => {
                const reached = target && total >= target;
                const color = extensions.coloredAvatars ? PLAYER_COLORS[i % PLAYER_COLORS.length] : null;
                const isCurrent = isTurnHighlight && i === highlightPlayer;
                return (
                  <td key={`${i}-${extensions.animatedScore ? total : 0}`}
                      className={`text-center py-2 px-2 ks-display text-lg font-bold transition-colors ${extensions.animatedScore ? 'ks-score-in' : ''} ${
                        total < 0 ? 'ks-score-negative text-red-300' : reached ? 'ks-gold' : i === highlightPlayer ? 'ks-gold' : 'ks-cream'
                      } ${
                        isCurrent
                          ? `ks-current-player-column ${extensions.progressBar ? '' : 'ks-current-player-column-bottom'}`
                          : i === highlightPlayer ? 'bg-amber-900/10' : ''
                      }`}
                      style={{
                        color: extensions.coloredAvatars ? playerTextColor(i) : undefined,
                      }}>
                    {total.toLocaleString(locale)}
                  </td>
                );
              })}
            </tr>
            {extensions.progressBar && target && (
              <tr>
                <td style={{ background: 'var(--ks-sticky-bg2, rgba(10,8,6,0.98))' }} />
                {totals.map((total, i) => {
                  const pct = Math.min(100, Math.max(0, (total / target) * 100));
                  const color = PLAYER_COLORS[i % PLAYER_COLORS.length];
                  const isCurrent = isTurnHighlight && i === highlightPlayer;
                  return (
                    <td
                      key={i}
                      className={`px-1 pb-1.5 pt-0.5 ${
                        isCurrent ? 'ks-current-player-column ks-current-player-column-bottom' : ''
                      }`}
                    >
                      <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${pct}%`, background: color }}
                        />
                      </div>
                    </td>
                  );
                })}
              </tr>
            )}
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default React.memo(ScoreTable);
