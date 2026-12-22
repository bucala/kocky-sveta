import { useEffect, useState } from 'react';
import { isSlowRendering, isWeakDevice, resolveEffects } from '../lib/effects.js';

const PROBE_DELAY = 1500;
const PROBE_LENGTH = 1500;

// V režime 'auto' začne podľa pamäte a jadier a po štarte raz zmeria plynulosť.
// Ak obraz trhá, prepne na úsporné efekty do konca behu appky.
export function useEffectsLevel(mode, enabled) {
  const [weak, setWeak] = useState(() => isWeakDevice(navigator));
  const probe = enabled && !weak && mode !== 'full' && mode !== 'lite';

  useEffect(() => {
    if (!probe) return undefined;
    let raf = 0;
    const timer = setTimeout(() => {
      const frames = [];
      let start = 0, last = 0;
      const tick = (now) => {
        if (document.hidden) return;
        if (last) frames.push(now - last); else start = now;
        last = now;
        if (now - start < PROBE_LENGTH) raf = requestAnimationFrame(tick);
        else if (isSlowRendering(frames)) setWeak(true);
      };
      raf = requestAnimationFrame(tick);
    }, PROBE_DELAY);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [probe]);

  return resolveEffects(mode, weak);
}
