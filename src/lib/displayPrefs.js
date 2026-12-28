// Funny hlášky podľa režimu zobrazenia a veľkosť písma.
export const VIEW_MODES = ['basic', 'basicSimplified', 'observer', 'observerSimplified', 'recorder', 'combined'];

// Zapisovateľ potrebuje pokoj na písanie, ostatné režimy sa bavia.
export const DEFAULT_FUNNY_MODES = { basic: true, basicSimplified: true, observer: true, observerSimplified: true, recorder: false, combined: true };

export function loadFunnyModes(stored) {
  return Object.fromEntries(VIEW_MODES.map((m) => [m, typeof stored?.[m] === 'boolean' ? stored[m] : DEFAULT_FUNNY_MODES[m]]));
}

export const TEXT_SCALES = { normal: 100, large: 112.5, xlarge: 125 }; // % základnej veľkosti
export const loadTextScale = (stored) => (Object.keys(TEXT_SCALES).includes(stored) ? stored : 'normal');
