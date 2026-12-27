// Hry, ktoré sa nepodarilo odoslať do miestnosti (server zápis odmietol). Prežijú aj
// reštart aplikácie; platia iba pre miestnosť, v ktorej vznikli.
const KEY = 'ks-unsynced';

export function readUnsynced(roomId) {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    return data && data.roomId === roomId && Array.isArray(data.games) ? data.games : [];
  } catch { return []; }
}

export function writeUnsynced(roomId, games) {
  try {
    if (games.length === 0) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify({ roomId, games }));
  } catch { /* plné úložisko hlási window.storage */ }
}
