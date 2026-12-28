export const PLAYER_COLORS = ['#d4b86a', '#60a5fa', '#86efac', '#fb923c', '#c084fc', '#f87171'];

export function playerTextColor(index) {
  const i = index % PLAYER_COLORS.length;
  return `var(--ks-player-text-${i}, ${PLAYER_COLORS[i]})`;
}

export const DEFAULT_EXTENSIONS = {
  _v: 3,
  confetti: true,
  menuDice: true,        // rotujúce kocky v menu, nezávislé od pozadia
  background: false,     // animované pozadie
  gameEffects: false,    // body nad stolom, žiara hráča, záblesky, lúče
  effects: 'auto',       // 'auto' | 'full' | 'lite' (lib/effects.js)
  coloredAvatars: false,
  leaderCrown: false,
  progressBar: false,
  milestoneFlash: false,
  animatedScore: false,
  dramaticWinner: false,
  turnNotification: false,
};

// Do verzie 1.7.6 sa vypnuté konfety ukladali ako predvolená hodnota, nie ako
// voľba hráča. Také nastavenie ich raz zapne; neskoršie vypnutie už platí.
export function loadExtensions(stored) {
  const merged = { ...DEFAULT_EXTENSIONS, ...stored };
  const version = stored?._v || 1;
  if (version < 2) merged.confetti = true;
  if (version < 3) merged.background = false; // skúšobné zostavenie 1.8.0 ho malo zapnuté
  return { ...merged, _v: DEFAULT_EXTENSIONS._v };
}

export const MILESTONE_VALUES = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000];

// Vzory vibrácií v ms (vibrácia, pauza, …).
export const HAPTICS = { score: [20], dash: [12], penalty: [70, 50, 70], undo: [12, 40, 12], win: [80, 60, 80, 60, 200] };

export function hapticFeedback(pattern = HAPTICS.score) {
  try { navigator.vibrate?.(pattern); } catch {}
}

export function hapticForValue(value) {
  return typeof value !== 'number' ? HAPTICS.dash : value < 0 ? HAPTICS.penalty : HAPTICS.score;
}

export function getInitials(name = '') {
  return name.trim().slice(0, 2).toUpperCase() || '?';
}
