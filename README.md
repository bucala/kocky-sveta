# 🎲 Kocky Sveta 2026

> Elegantná digitálna verzia bodovacej hry **Kocky** pre web aj Android — s online multiplayerom cez Firebase.

![Vite](https://img.shields.io/badge/Vite-6.x-8b5cf6?style=for-the-badge&logo=vite&logoColor=white)
![React](https://img.shields.io/badge/React-18.x-0f172a?style=for-the-badge&logo=react)
![Firebase](https://img.shields.io/badge/Firebase-12.x-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Capacitor](https://img.shields.io/badge/Capacitor-6.x-2563eb?style=for-the-badge&logo=capacitor&logoColor=white)
![Tests](https://img.shields.io/badge/tests-162%2F162%20✓-22c55e?style=for-the-badge)
![Release](https://img.shields.io/badge/release-v1.9.0-d4b86a?style=for-the-badge)

## 📦 Status: STABILNÝ — v1.9.0

> **Verzia 1.9.0** — nové zvuky a ich nastavenie, dabovaný komentátor, odveta, výsledok ako obrázok, rekordy, hľadanie v archíve, QR pripojenie, väčší text

---

## 🌐 Live Demo

**Produkcia:** [https://kocky-sveta.vercel.app](https://kocky-sveta.vercel.app)

---

## ✨ Funkcie

### 📴 Offline režim

- hra pre viac hráčov na jednom zariadení (až 6 hráčov)
- vlastné pravidlá a nastaviteľné bodovanie
- export a import turnajov cez Excel (lazy-loaded)
- archív odohraných hier a prehľad výsledkov
- niekoľko vizuálnych skinov (Klasik, Les, Royal, Pergamen, Orech, Čarovný pergamen, Aréna…)
- progress chart (SVG), standings, history graf
- Android build cez Capacitor + Android Studio
- **modulárne screens/components/lib** — časť obrazoviek a zdieľaných komponentov je extrahovaná do samostatných súborov, herná obrazovka a stav aplikácie sú v `App.jsx`, archív, nastavenia a pravidlá v `src/screens/`
- **tournamentEngine.js** — čistá doménová knižnica (pure functions, unit testovaná)

### 🔥 Online režim

- **Real-time multiplayer** — hranie s priateľmi online cez Firebase
- **Zdieľané miestnosti** — vytvor kód miestnosti alebo sa pripoj ku existujúcej
- **Vlastný kód miestnosti** — zadaj ľubovoľný názov (napr. RUBIKON) ako kód
- **Session persistencia** — zostaneš prihlásený aj po obnovení stránky (F5)
- **Live sledovanie hráčov** — vidíš kto je v miestnosti v reálnom čase
- **Online/offline badge** — vizuálny indikátor pripojenia v hlavnom menu
- **Klikateľný badge** — rýchla navigácia na online miestnosť
- **Admin panel** — PIN-chránené nastavenia (override kódu, debug mód)
- **Error badge** — vizuálna indikácia zlyhania synchronizácie

---

## 🆕 Changelog

### v1.9.0 — Zvuky, odveta a rekordy *(2026-12-28)*
- Nové zvuky, obrazovka „Zvuky, hlas a vibrácie“, komentátor s mužským a ženským dabingom, funkčné vibrácie v Android appke
- Funny hlášky podľa režimu zobrazenia, veľkosť textu
- Odveta, výsledok ako obrázok, hľadanie v archíve, vzájomné zápasy a rekordy
- Pripojenie do online miestnosti cez QR kód

### v1.8.1 — Ochrana dát *(2026-12-27)*

- Opravené APK, offline web, obnova z Excelu, online archív, plné úložisko a poškodené dáta. Podrobnosti v [CHANGELOG.md](CHANGELOG.md).

### v1.8.0 — Vizuálny upgrade *(2026-12-22)*

- **Kocky**: vlastné 3D kocky v menu (ťuknutím hodíš) a pri víťazstve, plné kocky v pravidlách; každý skin má svoju farbu kociek
- **Efekty**: pripísané body vyletia nad stolom vo farbe hráča, nástup a žiara karty hráča na ťahu, lúče a koruna pri víťazstve
- **Nastavenia**: samostatné prepínače pre rotujúce kocky v menu (zapnuté), animované pozadie a herné efekty (oboje predvolene vypnuté), úroveň efektov Automaticky / Plné / Úsporné pre slabší hardvér, konfety pri výhre predvolene zapnuté
- **TV a tablet naležato**: tabuľka vľavo, zápis vpravo – celá hra bez skrolovania; menu v dvoch stĺpcoch
- **Čitateľnosť**: rovnako vysoké číslice (1 už nevyzerá ako I), skóre v kombinovanom režime podľa veľkosti karty

### v1.7.6 — Angličtina, podpis release, Späť a TV *(2026-12-10)*

- **Angličtina** na všetkých obrazovkách (hra, dialógy, Online, Sken, Admin, súkromie, skiny) a čísla podľa jazyka
- **Release build** bez podpisových údajov opäť zlyhá (debug podpis len výslovne cez `allowDebugSignedRelease`); `gradlew` je spustiteľný
- **Späť**: z Online sa vráti tam, odkiaľ si prišiel; pri označenom „Vrátiť“ / „6 rovnakých“ iba zruší označenie
- **TV**: po Zapísať a Vrátiť zostane fokus na tlačidlách hodnôt; čitateľnejšie tlačidlo 6 rovnakých na svetlých skinoch
- Texty pravidiel r14, r17, r18 zodpovedajú tomu, čo hra robí

### v1.7.5 — 6 rovnakých cez „Práve pripisuješ“, angličtina, testy pravidiel *(2026-10-26)*

- Druhé ťuknutie na „6 rovnakých“ vloží výhru do „Práve pripisuješ“, zapíše sa tlačidlom Zapísať
- Angličtina v nastaveniach, archíve, štatistikách a pravidlách; testy pravidiel r13–r18 v prehliadači

### v1.7.4 — Tlačidlo 6 rovnakých, minimálny cieľ *(2026-10-26)*

- Tlačidlo 6 rovnakých v spodnom rade, body do cieľa turnaja, cieľ najmenej 2 000

### v1.7.3 — Vlastné skiny, súkromie, angličtina, dialógy *(2026-10-26)*

- **Skiny** Aréna a Čarovný pergamen s vlastnými vzormi (bez cudzích značiek)
- **Súkromie**: zásady v appke aj na `privacy.html`, zmazanie online miestnosti, hash ID zariadenia
- **EN preklad** hernej obrazovky a hlášok, **vlastné dialógy** namiesto systémových
- **Kód**: archív/nastavenia/pravidlá vo vlastných súboroch, testy online synchronizácie, dymový test v CI

---

### v1.7.2 — Pravidlá, online, rýchlejší štart *(2026-10-26)*

- **Nastavenia pravidiel** r13, r15, r16, r17 sa uplatňujú v hre (predvolené správanie bez zmeny)
- **Online**: pripojenie s neaktívnymi hráčmi, novší lokálny stav sa po návrate online neprepíše, heartbeat raz za minútu
- **Rýchlejší štart**: Firebase až pri online hre, vlastné písma, menšie obrázky
- **Android**: targetSdk 36 a AAB pre Google Play

---

### v1.7.1 — Kombinovaný režim, úpravy archívu, svetlé skiny *(2026-10-26)*

- **Kombinovaný režim** zobrazenia hry: veľké skóre s cieľom + karta „na ťahu“
- **Archív**: úprava cieľa, zápis −1000, prepočet víťaza po úprave
- **Opravy**: čitateľné spodné lišty na svetlých skinoch, mazanie hráča zo zoznamu cez „Upraviť“, žiadny falošný míľnik

---

### v1.7.0 — Opravy z auditu *(2026-10-26)*

- **Štatistiky hráčov** správne počítajú výhry, úspešnosť a posledné hry
- **Vrátiť posledný zápis** — nové tlačidlo v zapisovacích režimoch, v online hre chránené pred prepísaním cudzieho zápisu
- **Späť na Androide a TV** ide vždy o úroveň vyššie, vyskakovacie okná sa dajú ovládať ovládačom
- **OCR import z fotky** cez Claude Haiku 5.5, s potvrdením pred odoslaním a chráneným endpointom
- **PWA** sa po vydaní hneď aktualizuje (network-first service worker)
- **Bezpečnosť a release**: Capacitor 6.2.2, SheetJS 0.20.3, release bez podpisu zlyhá, binárky mimo gitu, CI s buildom

Detaily: [`release-notes.md`](./release-notes.md), [`CHANGELOG.md`](./CHANGELOG.md)

---

### v1.6.3 — Farby hráčov zhodné s grafom, prehľadnejší graf *(2026-07-05)*

- **Zjednotená paleta** — graf priebehu hry a veľké zobrazenie skóre zdieľajú rovnaké farby hráčov
- **Pozorovateľ zjednodušený** — graf bez legendy (farby už sedia s tabuľkou skóre), body sa pri dlhšej hre nestláčajú (horizontálny scroll namiesto splývania), poradie hráča v rohu karty (líder = korunka)

Detaily: [`release-notes.md`](./release-notes.md), [`CHANGELOG.md`](./CHANGELOG.md)

---

### v1.6.2 — Korunka pre lídra, zjednodušené zobrazenia, fullscreen graf *(2026-07-05)*

- **Korunka pre lídra** — nahradila "Pulzujúceho lídra", aktuálny líder má pri mene korunku namiesto glow efektu
- **Klasický zjednodušený** a **Pozorovateľ zjednodušený** — nové režimy zobrazenia bez tabuľky kôl, iba veľké mená a skóre (3×/6×), pozorovateľ navyše s grafom priebehu hry
- **Fullscreen "Priebeh hry"** — graf sa teraz otvára na celú obrazovku s väčším písmom
- **UX** — jemné odlíšenie pozadia aktuálne hrajúceho hráča vo všetkých režimoch

Detaily: [`release-notes.md`](./release-notes.md), [`CHANGELOG.md`](./CHANGELOG.md)

---

### v1.6.1 — Audit Cleanup: Dead Code, Security & Build Fixes *(2026-07-05)*

- **Odstránené** — 41 backup súborov + ~2900 riadkov mŕtveho duplicitného kódu (opustený refaktor z 1.5.0), nepoužívaná závislosť `recharts`
- **Fix** — `/api/scan` OCR endpoint (obnovený funkčný AI model), sanitizované error hlášky, `vitest` zosúladený s Vite 6
- **Android** — release signing zlyhá rýchlo pri chýbajúcom kľúči namiesto tichého nesprávneho buildu
- **A11y** — `aria-label` na icon-only tlačidlách

Detaily: [`release-notes.md`](./release-notes.md), [`CHANGELOG.md`](./CHANGELOG.md)

---

### v1.6.0 — Online Sync Overhaul + Skins + UX *(2026-05-21)*

#### 🔄 Online sync — kompletný prepis

- **Firestore nested arrays fix** — turnaj sa ukladá ako JSON string (Firestore nepodporuje vnorené polia)
- **Bidirectional real-time sync** — všetky zariadenia syncujú v oboch smeroch bez master-slave logiky
- **Stale ghost cleanup** — pri odpojení sa vyčistia všetky prítomnostné záznamy
- **Recorder-only writes** — observer nikdy nezapíše do Firestore (žiadna korupcia dát)
- **pendingWriteCount guard** — eager module load zabraňuje race condition pri prvom zápise
- **Error badge** — červený indikátor pri zlyhaní Firestore zápisu
- **Firestore ako source of truth** — klientské timestamps odstránené, používa serverový čas
- **Anti-revert ochrana** — porovnanie remote ↔ last-written (nie aktuálny local state)
- **Crash fix: rounds guard** — `ScoreTable` a `ProgressChart` chránené pred `undefined` `rounds` počas sync

#### 🎨 Vizuálne skiny

- **Čarovný pergamen** (pôvodne „Harry Potter“) — pergamenové pozadie a plávajúce magické ikony
- **Aréna** (pôvodne „Brawl Stars“) — dva odtiene (fialová a modrá) s vlastnými vzormi
- **Poster backgrounds** — reálne plagátové obrázky ako pozadia skinov
- **Comprehensive skinning** — CSS custom properties pre všetky popupy a overlaye

#### 🔊 Zvuky & animácie

- **Zvukový systém** — nahrávky s hlasitosťou po skupinách, náhradné tóny, dabovaný komentátor
- **Animácie** — konfigurovateľné cez nastavenia
- **Funny windows** — konfigurovateľný mód zobrazenia vtipných hlášok
- **Caveat Brush** — nový ručne písaný font

#### 📊 UX a herné funkcie

- **SVG Progress Chart** — vlastný graf vývoja skóre (náhrada Recharts)
- **Score display mode** — prepínač Delta (Δ) / Kumulatívny (Σ) v tabuľke skóre
- **Tournament view mode** — základný / rozšírený pohľad na turnaj
- **Web Wake Lock API** — displej nespadne do spánku počas hry
- **OCR import z fotky** — v aplikácii (Archív → Import z fotky), od 1.7.0 cez Claude Haiku 5.5

---

### v1.5.5 — Firebase Online Features *(predchádzajúci stabilný release)*

- Real-time multiplayer cez Firebase Firestore
- Zdieľané miestnosti s vlastným kódom
- Session persistencia (anonymný auth)
- Presence systém (online/offline hráči)
- Archive sync cez Firebase

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + Vite 6
- **Lucide React** (ikony)
- **SheetJS / xlsx** (Excel export/import, lazy-loaded)
- **Zustand** (state management + persist middleware)
- **Tailwind CSS** (štýlovanie)

### Backend & Služby
- **Firebase Authentication** — anonymné prihlásenie
- **Cloud Firestore** — real-time databáza pre online miestnosti
- **Vercel** — produkčné nasadenie webu, preview pre každý PR a serverless `/api/scan` (OCR)
- **Capacitor 6** — Android natívne buildy

---

## 🚀 Rýchly štart

### Predpoklady

- Node.js 22 (minimálne 20.19; vyžaduje jsdom pre testy)
- npm alebo yarn
- Firebase účet (pre online funkcie)

### Inštalácia

```bash
# Klonovanie repozitára
git clone https://github.com/bucala/kocky-sveta.git
cd kocky-sveta

# Inštalácia závislostí
npm install

# Nastavenie env premenných
cp .env.example .env.local
# Uprav .env.local s tvojimi Firebase údajmi
```

### Nastavenie prostredia

Vytvor `.env.local` s Firebase prihlasovacími údajmi:

```bash
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

### OCR import z fotky (`/api/scan` na Verceli)

Nastavenie vo Verceli (Settings → Environment Variables), nikdy nie v kóde ani v `VITE_*` premenných:

| Premenná | Povinná | Význam |
|---|---|---|
| `ANTHROPIC_API_KEY` | áno | kľúč k Anthropic API (iba na serveri) |
| `SCAN_MODEL` | nie | iný model než predvolený `claude-haiku-5-5` |
| `SCAN_ALLOWED_ORIGINS` | nie | ďalšie povolené pôvody oddelené čiarkou |

Endpoint prijíma len požiadavky z webu aplikácie, náhľadových deployov a Android aplikácie a má rate-limit 20 skenov za hodinu na IP.
Pre tvrdú ochranu kreditu odporúčame nastaviť v Anthropic Console mesačný limit útraty pre kľúč a vo Verceli pravidlo Firewall → Rate limit pre `/api/scan`.
Jeden sken stojí zlomok centu (fotka sa zmenší na 1568 px, model beží s nízkym úsilím).

Údaje nájdeš vo [Firebase Console](https://console.firebase.google.com/project/kocky-sveta-2026/settings/general/web).

### Vývoj

```bash
npm run dev      # dev server
npm test         # Vitest unit testy
npm run e2e      # testy v prehliadači: dymový test, pravidlá r13–r18, krízové situácie, funkcie 1.9.0 (po npm run build)
npm run build    # produkčný build
npm run preview  # lokálny náhľad produkcie
```

---

## 📦 Nasadenie

### Web (Vercel)

Vercel nasadí `main` automaticky po každom zlúčení (build `npm run build`, výstup `dist/`, nastavenia vo `vercel.json`). Každý PR dostane vlastný náhľad. OCR endpoint `api/scan.js` beží ako serverless funkcia a potrebuje premennú `ANTHROPIC_API_KEY` v nastaveniach projektu na Verceli.

### Firestore pravidlá

Pravidlá (`firestore.rules`) sa nasadzujú zvlášť cez Firebase CLI:

```bash
npm install -g firebase-tools
firebase login
firebase deploy --only firestore:rules
```

### Android

APK a AAB zostavuje workflow **📱 Android aplikácia Kocky sveta** (pozri `docs/android-signing.md`).

---

## 🔧 Firebase konfigurácia

### Požadované služby

- **Authentication** → povolené anonymné prihlásenie
- **Firestore Database** → produkčný mód s bezpečnostnými pravidlami
- **Hosting** → napojené na repozitár

### Bezpečnostné pravidlá

Pozri `firestore.rules` pre databázové prístupové pravidlá.

---

## 📱 Android Build

```bash
npm install
npm run build-android   # vite build + cap sync + post-sync fixes
npx cap open android    # otvorí Android Studio
```

V Android Studio: **Build → Clean Project**, potom **Build → Rebuild Project**.

---

## 🎮 Pravidlá hry

| Kategória | Pravidlo |
|-----------|----------|
| **Cieľ** | 10 000 (klasická), 5 000 (krátka) alebo vlastný cieľ z pravidla r15 |
| **Zápis** | Každý zápis aspoň 300 bodov, alebo čiarka (—) |
| **Penalta** | −1 000 bodov, ak v hode nepadla žiadna bodujúca kombinácia (r16) |
| **Koncovka** | Nad 9 700 bodov (cieľ − minimálny zápis) treba trafiť presne |
| **Presný zásah v koncovke** | Popup Potvrdil / Nepotvrdil (r18 = Áno) |
| **Prekročenie** | Automatická čiarka, alebo „hod sa neuznáva“ a hráč hádže znova (r17) |
| **Šesť rovnakých** | Automatická výhra, alebo +3 000 (r13) |
| **Kolo musí dohrať** | Všetci hráči dokončia kolo pred vyhodnotením víťaza |
| **Remíza** | Viacero hráčov dosiahne cieľ v rovnakom kole |

Podrobne: [`docs/game-rules.md`](./docs/game-rules.md).

---

## 🧱 Štruktúra projektu

> **Pozn.:** `App.jsx` je hlavný orchestrátor (routing, stav, perzistencia, online synchronizácia) a obsahuje hernú obrazovku `TournamentScreen`. Ostatné obrazovky sú v `src/screens/`.

```
src/
├── App.jsx                    — orchestrátor + TournamentScreen (herná obrazovka)
├── app.css                    — aplikačné štýly
├── fonts.css                  — lokálne písma (@fontsource)
├── index.css                  — globálne štýly a skiny
├── visual.css                 — vizuálna vrstva: pozadie, karty, kocky, efekty
├── main.jsx                   — entry point + ErrorBoundary + window.storage
├── atoms/
│   ├── ErrorBoundary.jsx      — React Error Boundary
│   └── ToggleRow.jsx          — prepínač v nastaveniach
├── components/
│   ├── BigScoreDisplay.jsx    — veľké skóre (pozorovateľ, kombinovaný režim)
│   ├── BrawlBackground.jsx    — animované pozadie pre skiny Aréna a Čarovný pergamen
│   ├── Confetti.jsx           — canvas confetti animácia
│   ├── CurrentPlayerBadge.jsx — odznak hráča na ťahu
│   ├── Dice.jsx               — kocky: plochá, 3D a trojica v menu
│   ├── ScoreBurst.jsx         — efekt pripísaných bodov
│   ├── WinnerStage.jsx        — oslava víťaza
│   ├── Dialogs.jsx            — vlastné dialógy (showAlert / showConfirm)
│   ├── ProgressChart.jsx      — vlastný SVG graf vývoja skóre
│   ├── ScoreTable.jsx         — tabuľka skóre (delta / kumulatívny mód)
│   └── ui.jsx                 — zdieľané UI: Header, GoldButton, Toast, Modal, Standings…
├── constants/
│   ├── game.js                — TARGET_OPTIONS a ďalšie herné konštanty
│   ├── rules.js               — predvolené pravidlá + mergeRulesWithDefaults, ruleFrom
│   └── skins.js               — definície skinov
├── content/privacy.js         — text zásad ochrany súkromia
├── hooks/                     — useBackHandler, useFocusTrap, useDpadNavigation…
├── lib/
│   ├── extensions.js          — voliteľné vizuálne rozšírenia (haptika, konfety…)
│   ├── firebase.js            — Firebase konfigurácia
│   ├── format.js              — formátovanie dátumu a dĺžky
│   ├── i18n.js                — SK/EN preklady + React Context
│   ├── scoreInput.js          — zápis bunky skóre (číslo / čiarka)
│   ├── sounds.js              — zvukový systém
│   ├── stats.js               — štatistiky hráčov
│   └── tournamentEngine.js    — čistá doménová knižnica (pure functions)
├── online/
│   ├── createRoom.ts, joinRoom.ts, deleteRoom.ts — správa miestnosti
│   ├── deviceId.ts            — ID zariadenia (hash pre každú miestnosť)
│   ├── errors.js              — zrozumiteľné chyby Firebase
│   ├── hashPin.ts             — PIN hashing
│   ├── onlineStore.ts         — Zustand store s persist middleware
│   ├── syncDecision.js        — rozhodovanie synchronizácie a undo (testované)
│   ├── updateGameState.ts     — Firestore write (ukladá JSON string)
│   ├── updatePresence.ts      — heartbeat prítomnosti hráčov
│   └── useRoomSubscription.ts — real-time Firestore listener
└── screens/
    ├── AdminScreen.jsx        — PIN-chránený admin panel
    ├── ArchiveScreens.jsx     — archív, detail a úprava turnaja
    ├── GameViewModesScreen.jsx
    ├── MainMenu.jsx
    ├── NewTournament.jsx
    ├── OnlineScreen.jsx       — online miestnosti (create/join)
    ├── PlayerStatsScreen.jsx  — štatistiky hráčov
    ├── PrivacyScreen.jsx      — zásady ochrany súkromia
    ├── RulesScreens.jsx       — prehľad a editor pravidiel
    ├── ScanImportScreen.jsx   — OCR import z fotky
    ├── SettingsMenu.jsx       — nastavenia
    └── VisualAndSkinScreen.jsx
api/scan.js                    — OCR endpoint (Vercel, Claude Haiku)
e2e/smoke.mjs                  — dymový test v prehliadači (Playwright)
e2e/rules.mjs                  — testy pravidiel r13–r18 na hernej obrazovke
e2e/features.mjs               — zvuky, odveta, QR, hľadanie a ďalšie funkcie 1.9.0
```

---

## 🔬 tournamentEngine.js — Domain API

Čistá knižnica bez React závislostí. Importovaná vo všetkých spotrebiteľoch.

| Funkcia | Popis |
|---------|-------|
| `normalizeRoundValue(value)` | Normalizuje bunku kola (number / 'dash' / null) |
| `computePlayerTotals(rounds, n)` | Súčty skóre pre všetkých hráčov |
| `validateTournamentChecksum(rounds, totals)` | Overuje konzistenciu uložených totálov |
| `detectSuddenWin(tournament)` | Detekuje Náhlu výhru (6 kociek = cieľ) |
| `computeRanking(players, totals)` | Zoradí hráčov, pridelí rank (zdieľaný pri remíze) |
| `computeWinners(tournament)` | Určí víťazov — strict / classic / sudden win / pendingDecision |
| `evaluateTournamentState(tournament)` | Komplexný derivovaný stav (status, ranking, eligibility…) |

---

## 🛠 Troubleshooting

### Po update appky na Androide vidím staré dáta / starú verziu
Capacitor WebView agresívne kešuje. Po `cap sync` v Android Studio: **Build → Clean Project → Rebuild**. Na zariadení: **Nastavenia → Aplikácie → Kocky sveta → Úložisko → Vymazať dáta**.

### Chýba `capacitor.settings.gradle`
```bash
npx cap sync android
```

### Service worker drží starý web build
Dev tools: **Application → Service Workers → Unregister**, potom hard-refresh (Ctrl+Shift+R).

### Vitest testy nefungujú
```bash
npm install
npm test
```

### Firebase Auth — nový UID po každom refreshi
Skontroluj, či je `browserLocalPersistence` nastavené vo `firebase.js` a či `ensureAuth()` čaká na `authStateReady()` pred `signInAnonymously()`.

### Online sync — červený error badge
Firestore odmietol zápis (napr. bezpečnostné pravidlá). Skontroluj `firestore.rules` a Firebase Console → Firestore → Rules Playground.

---

## ✅ Manual Testing Checklist — v1.7.6

### 🏗️ Build
- [ ] `npm run build` — build prebehne bez chýb
- [ ] `npm test` — všetky Vitest testy zelené
- [ ] `npm run e2e` — dymový test aj testy pravidiel v prehliadači prejdú
- [ ] `npm run dev` — app štartuje bez chýb v konzole

### 🌐 Online funkcie
- [ ] Vytvorenie novej miestnosti — vygeneruje kód
- [ ] Vlastný kód miestnosti (napr. RUBIKON)
- [ ] Pripojenie cez kód — druhé zariadenie vidí miestnosť
- [ ] Real-time sync — zmena skóre sa prejaví na oboch zariadeniach v reálnom čase
- [ ] Pozorovateľ (observer) — nedostane sync späť na recorder, iba číta
- [ ] Session persistencia — po F5 zostáva v miestnosti
- [ ] Online/offline badge — zobrazuje správny stav
- [ ] Kliknutie na badge — navigácia na online miestnosť
- [ ] Error badge — červený indikátor pri Firestore zlyhaní
- [ ] Odpojenie zariadenia — ghost hráč sa vyčistí

### 🎮 Herný flow
- [ ] **Scenár A:** Hráč 1 Nepotvrdil → Hráč 2 Potvrdil → Results screen, Hráč 2 = winner
- [ ] **Scenár B:** Alice Potvrdil (10000) → Bob normálny (9800) → Results screen, Alice = winner
- [ ] **Scenár C:** Alice Potvrdil (10000) → Bob Potvrdil (10000) → Results screen, DRAW
- [ ] **Scenár D:** Bust (prekročenie) → zostáva na pôvodnom skóre, žiadna penalta
- [ ] **Scenár E:** Penalta (hod = 0 bodov) → −1 000 sa odpočíta
- [ ] **Scenár F:** Online hra — obaja hráči pridávajú body, stav je konzistentný na oboch zariadeniach
- [ ] **Scenár G:** Online hra — zariadenie sa odpojí a znovu pripojí, stav sa obnoví

### 📊 Tabuľka skóre
- [ ] Prepínač Delta (Δ) / Kumulatívny (Σ) — oba módy zobrazujú správne hodnoty
- [ ] Progress Chart — graf sa plní po každom kole
- [ ] Standings — poradie hráčov aktuálne po každom kole

### 🎨 Skins & vizuál
- [ ] Čarovný pergamen — pergamenové pozadie + magické ikony
- [ ] Aréna (fialová + modrá) — vlastné vzory v pozadí
- [ ] Ostatné skiny (Klasik, Les, Royal, Pergamen, Orech) — fungujú správne
- [ ] Skin sa synchronizuje online — pozorovateľ vidí rovnaký skin ako recorder

### 🔊 Zvuky & animácie
- [ ] Zapnutie/vypnutie zvukov v nastaveniach — efekty reagujú
- [ ] Zapnutie/vypnutie animácií v nastaveniach
- [ ] Funny windows — vtipné hlášky sa zobrazujú (nastaviteľný mód)

### 📱 Wake Lock
- [ ] Displej nespadne do spánku počas hry (Web Wake Lock API)

### 📤 Export / Import
- [ ] Export do Excelu — súbor sa stiahne
- [ ] Import z Excelu — turnaje sa importujú správne
- [ ] Import neznámeho súboru — error, nie crash

---

**Aktuálna verzia:** 1.9.0
