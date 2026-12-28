// Kocky – vlastná grafika appky. Farby berú z --ks-die-* (podľa skinu, visual.css).
//   <Die value={5} size={24} />       plochá kocka (pravidlá, výber skinu)
//   <Die3D value={5} size={64} />     priestorová kocka (menu, víťazstvo)
import React, { useEffect, useMemo, useState } from 'react';
import { sounds } from '../lib/sounds.js';

const PIPS = {
  1: [[50, 50]],
  2: [[27, 27], [73, 73]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[27, 27], [73, 27], [27, 73], [73, 73]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[27, 22], [73, 22], [27, 50], [73, 50], [27, 78], [73, 78]],
};

function Pips({ value }) {
  return (PIPS[value] || []).map(([x, y], i) => (
    <circle key={i} cx={x} cy={y} r={value === 1 ? 12 : 9.5} fill="var(--ks-die-pip)" />
  ));
}

export function Die({ value, size = 28, style }) {
  if (!PIPS[value]) return null;
  return (
    <svg className="ks-die" width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" style={style}>
      <rect x="3" y="7" width="94" height="91" rx="20" fill="var(--ks-die-edge)" />
      <rect x="3" y="2" width="94" height="91" rx="20" fill="var(--ks-die-face)" />
      <rect x="6" y="5" width="88" height="85" rx="17" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.5" />
      <g transform="translate(0 -2.5)"><Pips value={value} /></g>
    </svg>
  );
}

// Steny: hodnota → natočenie steny a jej normála (os y ukazuje nadol ako v CSS).
const FACES = [
  { v: 1, t: 'rotateY(0deg)', n: [0, 0, 1] },
  { v: 6, t: 'rotateY(180deg)', n: [0, 0, -1] },
  { v: 3, t: 'rotateY(90deg)', n: [1, 0, 0] },
  { v: 4, t: 'rotateY(-90deg)', n: [-1, 0, 0] },
  { v: 2, t: 'rotateX(90deg)', n: [0, -1, 0] },
  { v: 5, t: 'rotateX(-90deg)', n: [0, 1, 0] },
];
// Natočenie kocky, pri ktorom hodnota smeruje k hráčovi.
const SHOW = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };
const LIGHT = [-0.36, -0.72, 0.6];

function rotate([x, y, z], rx, ry) {
  const a = (rx * Math.PI) / 180, b = (ry * Math.PI) / 180;
  const x1 = x * Math.cos(b) + z * Math.sin(b);
  const z1 = -x * Math.sin(b) + z * Math.cos(b);
  return [x1, y * Math.cos(a) - z1 * Math.sin(a), y * Math.sin(a) + z1 * Math.cos(a)];
}

export function Die3D({ value = 1, size = 64, turns = 0, tiltX = -24, tiltY = 28, delay = 0 }) {
  const [rx, ry] = SHOW[value] || SHOW[1];
  // Tieň každej steny podľa jej polohy v pokoji – svetlo svieti zhora zľava.
  const shades = useMemo(() => FACES.map(({ n }) => {
    const world = rotate(rotate(n, rx, ry), tiltX, tiltY);
    const lit = world[0] * LIGHT[0] + world[1] * LIGHT[1] + world[2] * LIGHT[2];
    return Math.min(0.52, Math.max(0, 0.46 - lit * 0.5));
  }), [rx, ry, tiltX, tiltY]);
  return (
    <span className="ks-die3d" aria-hidden="true" style={{ '--s': `${size}px` }}>
      <span className="ks-die3d-shadow" />
      <span className="ks-die3d-view" style={{ transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)` }}>
        <span className="ks-die3d-cube"
          style={{ transform: `rotateX(${rx + turns * 360}deg) rotateY(${ry + turns * 360}deg)`, transitionDelay: `${delay}ms` }}>
          {FACES.map(({ v, t }, i) => (
            <React.Fragment key={v}>
              <span className="ks-die3d-core" style={{ transform: `${t} translateZ(calc(var(--s) * 0.47))` }} />
              <span className="ks-die3d-face" style={{ transform: `${t} translateZ(calc(var(--s) * 0.5))`, '--shade': shades[i] }}>
                <svg viewBox="0 0 100 100"><Pips value={v} /></svg>
              </span>
            </React.Fragment>
          ))}
        </span>
      </span>
    </span>
  );
}

const roll = () => 1 + Math.floor(Math.random() * 6);

const AUTO_ROLL_MS = 4600;

// Trojica kociek v menu, samostatná od animovaného pozadia. Kocky sa samy
// prehadzujú (potichu) a ťuknutie nimi hodí aj so zvukom. Medzi hodmi stoja, takže nič nestoja výkon.
//   animated=false  kocky len ležia      lite  hod iba pri otvorení a ťuknutí
// Je to len ozdoba: nemá fokus, takže na TV nepridáva krok navigácie.
export function DiceHero({ animated = true, lite = false }) {
  const [state, setState] = useState({ values: [5, 1, 6], turns: 0 });
  const throwDice = () => setState((s) => ({ values: [roll(), roll(), roll()], turns: s.turns + 1 }));
  const tap = () => { sounds.dice(); if (animated) throwDice(); };
  useEffect(() => {
    if (!animated) return undefined;
    const first = setTimeout(throwDice, 60);
    const auto = lite ? 0 : setInterval(() => { if (!document.hidden) throwDice(); }, AUTO_ROLL_MS);
    return () => { clearTimeout(first); clearInterval(auto); };
  }, [animated, lite]);
  const { values: [a, b, c], turns } = state;
  // striedanie dvoch rovnakých animácií spustí poskočenie pri každom hode
  const toss = animated && !lite && turns ? `ks-toss-${turns % 2}` : '';
  return (
    <div className={`ks-dice-hero ${toss} ${animated ? '' : 'ks-dice-still'}`} aria-hidden="true" onClick={tap}>
      <span className="ks-dice-hero-a"><Die3D value={a} size={62} turns={turns} tiltX={-26} tiltY={32} /></span>
      <span className="ks-dice-hero-b"><Die3D value={b} size={50} turns={-turns} tiltX={-30} tiltY={-24} delay={70} /></span>
      <span className="ks-dice-hero-c"><Die3D value={c} size={40} turns={turns} tiltX={-22} tiltY={-38} delay={130} /></span>
    </div>
  );
}
