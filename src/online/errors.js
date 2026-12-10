// Preklad chybových kódov Firebase do slovenčiny (alebo angličtiny) pre používateľa.
const MESSAGES = {
  'permission-denied': 'K miestnosti nemáš prístup. Skontroluj kód miestnosti, alebo ju možno zrušil jej zakladateľ.',
  'not-found': 'Miestnosť s týmto kódom neexistuje.',
  unavailable: 'Server nie je dostupný. Skontroluj pripojenie na internet a skús znova.',
  'deadline-exceeded': 'Server neodpovedá. Skús to o chvíľu znova.',
  'resource-exhausted': 'Online režim je dočasne preťažený. Skús to neskôr.',
  unauthenticated: 'Prihlásenie vypršalo. Obnov aplikáciu a skús znova.',
  'already-exists': 'Miestnosť s týmto kódom už existuje.',
};

const MESSAGES_EN = {
  'permission-denied': 'You don\'t have access to the room. Check the room code, or its creator may have deleted it.',
  'not-found': 'A room with this code doesn\'t exist.',
  unavailable: 'The server is not available. Check your internet connection and try again.',
  'deadline-exceeded': 'The server is not responding. Try again in a moment.',
  'resource-exhausted': 'Online mode is temporarily overloaded. Try again later.',
  unauthenticated: 'The sign-in has expired. Reload the app and try again.',
  'already-exists': 'A room with this code already exists.',
};

// Anglické znenie vlastných slovenských hlášok z online modulov (createRoom, joinRoom).
const CUSTOM_EN = {
  'Miestnosť neexistuje': 'The room doesn\'t exist',
  'Nesprávny PIN miestnosti': 'Wrong room PIN',
  'Nie si prihlásený': 'You are not signed in',
};

export function friendlyFirebaseError(e, fallback = 'Niečo sa nepodarilo. Skús znova.', lang = 'sk') {
  const messages = lang === 'en' ? MESSAGES_EN : MESSAGES;
  const code = String(e?.code || '').replace(/^firestore\//, '').replace(/^auth\//, '');
  if (messages[code]) return messages[code];
  if (code === 'network-request-failed') return messages.unavailable;
  // vlastné slovenské hlášky (napr. „Miestnosť neexistuje“) ponecháme
  const msg = e?.message || '';
  if (lang === 'en' && CUSTOM_EN[msg]) return CUSTOM_EN[msg];
  if (msg && !/[A-Za-z]{4,} [A-Za-z]{3,} [A-Za-z]{3,}/.test(msg)) return msg;
  return fallback;
}
