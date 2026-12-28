// Zásady ochrany súkromia – jeden zdroj textu pre obrazovku v aplikácii
// aj verejnú stránku public/privacy.html (Google Play – Data safety).
export const PRIVACY_UPDATED = '28. 12. 2026';

export const PRIVACY_SECTIONS = [
  {
    title: 'Čo aplikácia ukladá na tvojom zariadení',
    body: 'Mená hráčov, rozohranú hru, archív turnajov, štatistiky a nastavenia. Údaje zostávajú v zariadení (úložisko prehliadača alebo aplikácie) a nikam sa neposielajú, kým nepoužiješ online režim alebo import z fotky. Vymazať ich môžeš v Nastavenia → Vymazať všetky dáta alebo odinštalovaním aplikácie.',
  },
  {
    title: 'Online režim (Google Firebase)',
    body: 'Ak vytvoríš miestnosť alebo sa k nej pripojíš, do služby Google Firebase (Firestore) sa ukladá meno zariadenia, mená hráčov, rozohraná hra, archív turnajov miestnosti, správy v chate a pseudonymný identifikátor zariadenia, ktorý je pre každú miestnosť iný. Prihlásenie je anonymné, nepotrebuješ účet ani e-mail. Údaje vidia všetci, ktorí poznajú kód miestnosti. Zostávajú uložené, kým miestnosť nevymaže niektorý jej člen.',
  },
  {
    title: 'Import tabuľky z fotky (Anthropic)',
    body: 'Fotka sa po tvojom potvrdení odošle cez náš server (Vercel) službe Anthropic (Claude, USA), ktorá prečíta tabuľku. Fotku ani výsledok neukladáme a neposielame do logov. Anthropic údaje spracúva podľa svojich zásad (anthropic.com/legal/privacy). Na fotke by mala byť iba tabuľka, bez tvárí a iných osobných údajov.',
  },
  {
    title: 'Čítanie nahlas',
    body: 'Komentátor používa nahrávky uložené v aplikácii, nič nikam neposiela a mená nečíta. Ak vyberieš hlas zariadenia, mená hráčov a body prečíta hlas nainštalovaný v zariadení alebo prehliadači. Prednosť má hlas, ktorý pracuje priamo v zariadení; niektoré hlasy prehliadača alebo systému však text spracúvajú na serveri svojho výrobcu.',
  },
  {
    title: 'Čo aplikácia nerobí',
    body: 'Nezobrazuje reklamy, nepoužíva analytiku ani sledovanie, nepredáva údaje a nežiada prístup ku kontaktom ani k polohe.',
  },
  {
    title: 'Kontakt',
    body: 'Otázky k ochrane súkromia a žiadosti o vymazanie online údajov: cez GitHub repozitár bucala/kocky-sveta (záložka Issues).',
  },
];

// Anglický preklad rovnakého textu – len pre obrazovku v aplikácii pri jazyku EN.
// public/privacy.html sa generuje iba zo slovenskej verzie vyššie.
export const PRIVACY_UPDATED_EN = '28 December 2026';

export const PRIVACY_SECTIONS_EN = [
  {
    title: 'What the app stores on your device',
    body: 'Player names, the game in progress, the tournament archive, statistics and settings. The data stays on the device (browser or app storage) and is not sent anywhere until you use online mode or import from a photo. You can delete it in Settings → Clear All Data or by uninstalling the app.',
  },
  {
    title: 'Online mode (Google Firebase)',
    body: 'If you create or join a room, the Google Firebase service (Firestore) stores the device name, player names, the game in progress, the room\'s tournament archive, chat messages and a pseudonymous device identifier that is different for each room. Sign-in is anonymous; you don\'t need an account or an e-mail address. The data can be seen by everyone who knows the room code. It stays stored until one of the room\'s members deletes the room.',
  },
  {
    title: 'Importing a table from a photo (Anthropic)',
    body: 'After you confirm, the photo is sent through our server (Vercel) to the Anthropic service (Claude, USA), which reads the table. We do not store the photo or the result and do not send them to logs. Anthropic processes the data according to its own policy (anthropic.com/legal/privacy). The photo should show only the table, without faces or other personal data.',
  },
  {
    title: 'Reading aloud',
    body: 'The commentator uses recordings stored in the app, sends nothing anywhere and does not read names. If you choose the device voice, player names and points are read by the voice installed on the device or in the browser. A voice that works on the device is preferred, but some browser or system voices process the text on their maker\'s server.',
  },
  {
    title: 'What the app does not do',
    body: 'It does not show ads, does not use analytics or tracking, does not sell data and does not ask for access to contacts or location.',
  },
  {
    title: 'Contact',
    body: 'Privacy questions and requests to delete online data: via the GitHub repository bucala/kocky-sveta (Issues tab).',
  },
];
