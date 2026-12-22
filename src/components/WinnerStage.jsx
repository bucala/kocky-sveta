// Oslava víťaza na celú obrazovku: lúče, koruna, meno, body a kocky.
// `dramatic` (rozšírenie Dramatický výsledok) pridá výraznejší nástup.
import React, { useEffect, useState } from 'react';
import { Die3D } from './Dice.jsx';

export function CrownArt({ size = 96 }) {
  return (
    <svg className="ks-crown-art" width={size} height={size * 0.78} viewBox="0 0 120 94" aria-hidden="true">
      <defs>
        <linearGradient id="ksCrownMetal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff0bd" /><stop offset="0.45" stopColor="#e2b94f" /><stop offset="1" stopColor="#96651b" />
        </linearGradient>
      </defs>
      <path d="M14 70 5 24l27 19L60 6l28 37 27-19-9 46Z" fill="url(#ksCrownMetal)" stroke="#6d4611" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M22 66 15 36l19 14L60 17l26 33 19-14-7 30Z" fill="#fff" opacity="0.16" />
      <rect x="13" y="70" width="94" height="17" rx="5" fill="url(#ksCrownMetal)" stroke="#6d4611" strokeWidth="2.5" />
      <g stroke="#6d4611" strokeWidth="2"><circle cx="5" cy="22" r="5.5" fill="#fbe39d" /><circle cx="60" cy="7" r="6.5" fill="#fbe39d" /><circle cx="115" cy="22" r="5.5" fill="#fbe39d" /></g>
      <circle cx="60" cy="78.5" r="5" fill="#c8323c" /><circle cx="36" cy="78.5" r="4" fill="#2f7fd0" /><circle cx="84" cy="78.5" r="4" fill="#2f7fd0" />
    </svg>
  );
}

export function WinnerStage({ names, points, label, isDraw, dramatic }) {
  const [turns, setTurns] = useState(0);
  useEffect(() => { const id = setTimeout(() => setTurns(1), 120); return () => clearTimeout(id); }, []);
  return (
    <div className={`ks-win-stage ${dramatic ? 'ks-win-dramatic' : ''}`}>
      <div className="ks-win-rays" />
      <div className="ks-win-ring" />
      <div className="ks-win-body">
        <div className="ks-win-crowns">
          {(isDraw ? names.slice(0, 3) : [0]).map((_, i) => <CrownArt key={i} size={isDraw ? 78 : 118} />)}
        </div>
        <div className="ks-win-label ks-mono">{label}</div>
        <div className="ks-win-name ks-display">{names.join(' & ')}</div>
        <div className="ks-win-points ks-display">{points}</div>
        <div className="ks-win-dice">
          <Die3D value={5} size={44} turns={turns} tiltX={-26} tiltY={30} />
          <Die3D value={6} size={56} turns={-turns} tiltX={-24} tiltY={-18} />
          <Die3D value={1} size={44} turns={turns} tiltX={-26} tiltY={-36} />
        </div>
      </div>
    </div>
  );
}
