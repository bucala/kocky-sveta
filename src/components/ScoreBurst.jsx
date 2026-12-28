// Efekt po zápise: pripísané body vyletia nad stolom vo farbe hráča,
// čiarka ako slovo.
// Iba číta `rounds` a kreslí – funguje preto aj na zariadeniach, ktoré hru
// len sledujú online (TV). Vrátený zápis efekt nespustí.
import React, { useEffect, useRef, useState } from 'react';
import { playerTextColor } from '../lib/extensions.js';
import { numberLocale, useLang, useT } from '../lib/i18n.js';
import { findNewScore } from '../lib/scoreBurst.js';
import { Die } from './Dice.jsx';

const BIG_SCORE = 1000;

export function ScoreBurst({ rounds, players, enabled }) {
  const lang = useLang();
  const t = useT();
  const prevRef = useRef(rounds);
  const [burst, setBurst] = useState(null);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = rounds;
    if (!enabled) return;
    const hit = findNewScore(prev, rounds);
    if (hit) setBurst({ ...hit, id: `${hit.round}-${hit.player}-${Date.now()}` });
  }, [rounds, enabled]);

  useEffect(() => {
    if (!burst) return undefined;
    const id = setTimeout(() => setBurst(null), 1300);
    return () => clearTimeout(id);
  }, [burst]);

  if (!burst) return null;
  const dash = burst.value === 'dash';
  const negative = burst.value < 0;
  const big = burst.value >= BIG_SCORE;
  return (
    <div key={burst.id} aria-hidden="true"
      className={`ks-burst ${negative ? 'ks-burst-negative' : ''} ${big ? 'ks-burst-big' : ''}`}
      style={{ '--ks-burst-color': negative ? 'var(--ks-negative-ink, #ff8d86)' : playerTextColor(burst.player) }}>
      {negative && <div className="ks-burst-alarm" />}
      {big && <div className="ks-burst-ring" />}
      <div className="ks-burst-inner">
        <div className="ks-burst-name ks-display">{players[burst.player]}</div>
        <div className="ks-burst-value ks-display">
          {dash ? t('game.dash') : `${negative ? '−' : '+'}${Math.abs(burst.value).toLocaleString(numberLocale(lang))}`}
        </div>
        {big && [1, 5, 6, 3].map((v, i) => (
          <span key={i} className={`ks-burst-die ks-burst-die-${i}`}><Die value={v} size={34} /></span>
        ))}
      </div>
    </div>
  );
}
