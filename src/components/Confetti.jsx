import React, { useEffect, useRef } from 'react';

const COLORS = ['#d4b86a', '#60a5fa', '#86efac', '#fb923c', '#c084fc', '#f87171', '#ffffff'];
const PALETTES = {
  brawlstars: ['#d6b7ff', '#ffdc91', '#f8e8ff'],
  brawlblue: ['#a1f4ff', '#60a5fa', '#ffffff'],
  harrypotter: ['#ffdc91', '#ffd6a0', '#ffffff'],
};
const SHAPES = { brawlstars: ['star', 'strip'], harrypotter: ['star', 'strip'], brawlblue: ['diamond', 'strip'] };
const SPRITE = 32;
const DURATION = 2200; // rovnako dlho ako oslava v TournamentScreen

// Každý tvar a farba sa nakreslí raz; v animácii sa už iba kopíruje obrázok.
function makeSprite(shape, color) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE;
  const c = sprite.getContext('2d');
  if (!c) return null;
  c.translate(SPRITE / 2, SPRITE / 2);
  c.fillStyle = color;
  c.beginPath();
  if (shape === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 6 : 15;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
  } else if (shape === 'diamond') {
    c.moveTo(0, -15); c.lineTo(9, 0); c.lineTo(0, 15); c.lineTo(-9, 0);
  } else if (shape === 'strip') {
    c.rect(-13, -5, 26, 10);
  } else {
    c.rect(-12, -12, 24, 24);
  }
  c.closePath();
  c.fill();
  if (shape === 'dice') {
    c.fillStyle = '#19101f';
    for (const p of [-7, 0, 7]) { c.beginPath(); c.arc(p, p, 2.6, 0, Math.PI * 2); c.fill(); }
  }
  return sprite;
}

// Dve delá zo spodných rohov, papieriky sa vo vzduchu pretáčajú a padajú.
// `lite`: menej kusov a nižšie rozlíšenie pre slabý hardvér.
export function Confetti({ active, skin = 'classic', lite = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = active && canvas?.getContext('2d');
    if (!ctx) return undefined;
    let width, height, ratio, raf = 0, start = 0, previous = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = lite ? Math.min(1, 960 / width) : Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = PALETTES[skin] || COLORS;
    const shapes = SHAPES[skin] || ['dice', 'strip'];
    const sprites = shapes.flatMap((s) => colors.map((c) => makeSprite(s, c))).filter(Boolean);
    const power = Math.sqrt(height) * 0.98;
    const particles = Array.from({ length: lite ? 32 : 120 }, (_, i) => {
      const side = i % 2 ? 1 : -1;
      const speed = power * (0.55 + Math.random() * 0.6);
      return {
        x: side < 0 ? -10 : width + 10, y: height * 0.92,
        vx: -side * width * (0.004 + Math.random() * 0.014), vy: -speed,
        sprite: sprites[i % sprites.length],
        size: (10 + Math.random() * 12) * Math.max(1, Math.min(width, height) / 700),
        angle: Math.random() * 6.28, spin: (Math.random() - 0.5) * 0.2,
        flip: Math.random() * 6.28, flipSpeed: 0.08 + Math.random() * 0.14,
      };
    });

    const draw = (now) => {
      if (!start) start = previous = now;
      const step = Math.min((now - previous) / (1000 / 60), 3);
      const elapsed = now - start;
      previous = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (elapsed >= DURATION) return;
      ctx.globalAlpha = Math.min(1, (DURATION - elapsed) / 500);
      const gravity = height * 0.00056;
      const drag = Math.pow(0.985, step);
      for (const p of particles) {
        p.vx *= drag;
        p.vy = Math.min(p.vy * drag + gravity * step, height * 0.008);
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.angle += p.spin * step;
        p.flip += p.flipSpeed * step;
        if (p.y > height + 30) continue;
        const k = (p.size / SPRITE) * ratio;
        const cos = Math.cos(p.angle) * k, sin = Math.sin(p.angle) * k, turn = Math.cos(p.flip);
        ctx.setTransform(cos, sin, -sin * turn, cos * turn, p.x * ratio, p.y * ratio);
        ctx.drawImage(p.sprite, -SPRITE / 2, -SPRITE / 2);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [active, skin, lite]);

  if (!active) return null;
  return (
    <canvas ref={canvasRef} aria-hidden="true" className="ks-confetti fixed inset-0 pointer-events-none"
      style={{ zIndex: 999, width: '100%', height: '100%' }} />
  );
}
