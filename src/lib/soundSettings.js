// Nastavenie zvukov: celková hlasitosť, sada a úroveň každej skupiny.
export const LEVELS = [0, 0.35, 0.7, 1]; // vypnuté, tichšie, stredné, hlasné
export const VOICE_MODES = ['off', 'turn', 'full'];
export const SPEAKERS = ['male', 'female', 'device']; // dabing muž/žena, hlas zariadenia
export const COMMENTS = ['funny', 'info', 'result'];

// Skupina → zvuky v nej; prvý je ukážka.
export const SOUND_GROUPS = {
  score: ['score', 'bank', 'undo'],
  dash: ['dash'],
  penalty: ['penalty'],
  turn: ['turn'],
  events: ['milestone', 'drama'],
  funny: ['funny'],
  result: ['win', 'start'],
  dice: ['dice1', 'dice2', 'dice3', 'dice4'],
  click: ['click'],
};
const GROUP_OF = Object.fromEntries(Object.entries(SOUND_GROUPS).flatMap(([g, list]) => list.map((s) => [s, g])));

export const DEFAULT_SOUND_SETTINGS = {
  enabled: true,
  volume: 80,      // 0–100 %
  pack: 'real',    // 'real' = nahrávky, 'tones' = jednoduché tóny
  levels: { score: 3, dash: 2, penalty: 3, turn: 2, events: 2, funny: 2, result: 3, dice: 3, click: 0 },
  voice: 'off',    // 'off' | 'turn' = kto je na ťahu | 'full' = aj zapísané body
  speaker: 'male',
  comment: { funny: true, info: true, result: true }, // čo hovorí komentátor
};

const int = (v, min, max, fallback) => (Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback);

// `legacyEnabled` je pôvodný jediný prepínač zvukov (do verzie 1.8.1).
export function loadSoundSettings(stored, legacyEnabled) {
  const d = DEFAULT_SOUND_SETTINGS;
  const s = stored && typeof stored === 'object' ? stored : {};
  const levels = {};
  for (const g of Object.keys(d.levels)) levels[g] = int(s.levels?.[g], 0, LEVELS.length - 1, d.levels[g]);
  return {
    enabled: typeof s.enabled === 'boolean' ? s.enabled : legacyEnabled !== false,
    volume: int(s.volume, 0, 100, d.volume),
    pack: s.pack === 'tones' ? 'tones' : 'real',
    levels,
    speaker: SPEAKERS.includes(s.speaker) ? s.speaker : d.speaker,
    comment: Object.fromEntries(COMMENTS.map((k) => [k, typeof s.comment?.[k] === 'boolean' ? s.comment[k] : d.comment[k]])),
    voice: VOICE_MODES.includes(s.voice) ? s.voice : d.voice,
  };
}

export function soundGain(settings, name) {
  if (!settings.enabled) return 0;
  return (LEVELS[settings.levels[GROUP_OF[name]] ?? 0] || 0) * (settings.volume / 100);
}
