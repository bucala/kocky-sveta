# Changelog — Kocky Sveta 2026

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.9.0] — 2026-12-28 — Zvuky, odveta a rekordy

### Pridané (Added)

- **Nové zvuky** z ElevenLabs (`src/assets/sounds`, 16 nahrávok, spolu 180 kB): zápis, zápis nad 1 000 bodov, čiarka, penalizácia, vrátenie, nový líder, rozhodovanie o výhre, hláška, ťah, začiatok, výhra, tlačidlo, hod kociek po ťuknutí na kocky v menu. Fungujú offline. Znejú aj na zariadení, ktoré hru len sleduje online.
- **Obrazovka „Zvuky, hlas a vibrácie“**: celková hlasitosť, zvuková sada (skutočné zvuky / jednoduché tóny), štyri úrovne hlasitosti pre každú z 9 skupín a ukážka. Zvuk tlačidiel je predvolene vypnutý.
- **Komentátor hry**: slovenský dabing z ElevenLabs, mužský a ženský hlas (`src/assets/voice`, 2 × 68 nahrávok, 1,6 MB, offline). Samostatne sa zapína čítanie po zápise (predvolene vypnuté), funny hlášky, informačné hlášky a oznámenie víťaza. Dabing hovorí všeobecne; mená číta voľba „Zariadenie“ (Android cez `SpeechPlugin.java`, web cez hlas prehliadača).
- **Funny hlášky podľa režimu zobrazenia**: šesť prepínačov, Zapisovateľ je predvolene vypnutý. Hlášky sa ukážu aj na sledujúcich zariadeniach, nielen na tom, kde sa zapisuje.
- **Odveta** z detailu dohranej hry: rovnakí hráči a cieľ, voliteľne začína ďalší hráč.
- **Výsledok ako obrázok** na zdieľanie, vo farbách skinu.
- **Hľadanie v archíve** podľa hráča (aj bez diakritiky), roka a výsledku; zobrazí sa od 4 hier.
- **Vzájomné zápasy, séria výhier a rekordy partie** v štatistikách.
- **QR kód online miestnosti** s odkazom `/join?room=KÓD`. Kód sa len predvyplní, pripojenie treba potvrdiť. V Androide odkaz otvorí appku (`assetlinks.json`).
- **Veľkosť textu**: Bežná, Väčšia, Najväčšia.
- **Čiarka v efekte nad stolom**: pri zapnutých herných efektoch vyletí slovo „Čiarka“.
- Test nových funkcií v prehliadači (`e2e/features.mjs`).

### Opravené (Fixed)

- **Vibrácie v Android appke**: chýbalo povolenie `VIBRATE`. Penalizácia, vrátenie zápisu a výhra majú vlastný vzor.
- Zrušenie zdieľania po exporte v Androide už nehlási chybu; záloha je v Dokumentoch.

### Zmenené (Changed)

- Zvuky a vibrácie sa presunuli z „Vizuál, Zvuky a Skiny“ na vlastnú obrazovku. Predchádzajúce vypnutie zvukov ostáva v platnosti.

---

## [1.8.1] — 2026-12-27 — Ochrana dát

### Opravené (Fixed)

- **APK bez hry**: súbor vo vydaní v1.8.0 neobsahoval webovú časť. Android build teraz zlyhá, keď hra chýba alebo má inú verziu (`android/web-assets-check.gradle`), a workflow skontroluje aj hotové APK.
- **Web offline**: hra funguje bez internetu hneď po prvej návšteve aj po novej verzii. Service worker uloží celú hru ešte pred prepnutím na novú verziu.
- **Obnova z Excelu**: zachová stav, cieľ, celé mená, remízu, čas aj pravidlá hry. Číta aj staršie zálohy a hry, ktoré v archíve už sú, preskočí.
- **„Vymazať všetko“ v online miestnosti** najprv odpojí zariadenie, takže archív miestnosti ostane ostatným.
- **Zrušená miestnosť** už nezmaže rozohranú hru na ostatných zariadeniach, zobrazí sa vysvetlenie.
- **Plné úložisko**: appka upozorní, že sa zmeny neukladajú, a ponúkne zálohu.
- **Poškodené dáta**: nečitateľný archív alebo hra sa odloží bokom namiesto prepísania; chybová obrazovka má tlačidlo „Opraviť aplikáciu“. Pokazené dáta z miestnosti appku nezhodia.
- **Odmietnutý zápis archívu**: dohraná hra ostane na zariadení a zobrazí sa chyba.

### Pridané (Added)

- Testy zálohy, uložených dát a online archívu; test krízových situácií v prehliadači (`e2e/crisis.mjs`).

---

## [1.8.0] — 2026-12-22 — Vizuálny upgrade

### Pridané (Added)

- **3D kocky** (`Dice.jsx`): trojica v menu sa sama prehadzuje a ťuknutím sa ňou dá hodiť. Má vlastný prepínač „Rotujúce kocky v menu“, nezávislý od pozadia (predvolene zapnutý); kocky sú aj na obrazovke víťaza. Pravidlá a výber skinu používajú plné kocky. Každý z 12 skinov má vlastnú farbu kociek (`--ks-die-*`).
- **Pripísané body nad stolom** (`ScoreBurst.jsx`): po zápise vyletí hodnota vo farbe hráča, od 1 000 bodov s kockami, penalizácia červeno. Funguje aj na zariadeniach, ktoré hru len sledujú online. Pri čiarke, vrátení zápisu, vypnutých animáciách a v režime „Potlačený“ sa nezobrazí.
- **Oslava víťaza** (`WinnerStage.jsx`): lúče, vlastná koruna, meno víťaza ako hlavný text. Dĺžka oslavy ani uloženie do archívu sa nemenia. Rozšírenie „Dramatický výsledok“ pridáva výraznejší nástup.
- **Úroveň efektov** (Vizuál, Zvuky a Skiny): Automaticky / Plné / Úsporné. Automatika prepne na úsporné pri pamäti do 2 GB, najviac 2 jadrách alebo keď obraz po štarte trhá. Úsporné efekty nemajú pohyblivé pozadie, nekonečné animácie, filtre ani žiary a konfiet je menej.
- Samostatné prepínače „Animované pozadie“ a „Herné efekty“ (body nad stolom, žiara hráča, záblesky, lúče víťaza), **oba predvolene vypnuté**. Kocky už nie sú súčasťou pozadia skinov.
- Prstenec svetla pri zápise od 1 000 bodov a pri výhre, červený záblesk pri penalizácii.

### Zmenené (Changed)

- **Konfety pri výhre sú predvolene zapnuté**, raz sa zapnú aj na zariadeniach so starším nastavením; dajú sa vypnúť. Vyletujú z dvoch strán a trvajú presne ako oslava. V režime „Potlačený“ sa nezobrazia.
- **Výkon**: konfety kopírujú vopred nakreslené obrázky, motívy pozadia majú polovicu animovaných vrstiev, lúče víťaza menšiu plochu.
- **Široké displeje (TV, tablet naležato)**: tabuľka a hráč na ťahu vľavo, zápis vpravo; menu v dvoch stĺpcoch. Na výšku ostáva poradie prvkov rovnaké.
- Jednotné pozadie „stôl pod lampou“ namiesto pruhov, karty s hĺbkou, jednotné zaoblenie, tlačidlá, ktoré sa pri stlačení zatlačia.
- Číslice majú rovnakú výšku a šírku (predtým „I ooo“ namiesto „1 000“).
- Kombinovaný režim a veľké skóre: písmo podľa veľkosti karty, hladina v karte ukazuje postup k cieľu.
- Slovenské tvary počtu v menu: 2 uložené turnaje, 4 hráči.

### Opravené (Fixed)

- Po otvorení na telefóne nesvieti rámik okolo „Offline“; na TV je prvý fokus na Pokračovať v turnaji / Nový turnaj.
- Ovládač TV sa dostane aj do poľa „Vlastná hodnota“ (predtým ho pri niektorých šírkach preskočil).
- Android build nepadá, keď Maven Central odmietne sťahovanie (429): knižnice sa berú najprv zo zrkadla od Googlu (`android/settings.gradle`).
- Tlačidlá Späť s ikonou v štatistikách, skene a online majú názov pre čítačku.

---

## [1.7.6] — 2026-12-10 — Angličtina všade, podpis release, Späť a TV (krížový audit)

### Opravené (Fixed)

- **Release build** bez podpisových údajov opäť zlyhá namiesto tichého podpisu debug kľúčom (taký APK sa nedá aktualizovať ostrou verziou a Google Play ho odmietne). Lokálny test: `-PallowDebugSignedRelease=true` alebo riadok v `~/.gradle/gradle.properties`. `android/gradlew` je spustiteľný; `npm run sync:release` na Windows volá `gradlew.bat`.
- **Späť z Online** sa vráti tam, odkiaľ si prišiel (menu, Nastavenia alebo Admin), nie vždy do menu.
- **Späť pri označenom „Vrátiť posledný zápis“ alebo „6 rovnakých“** iba zruší označenie a neopustí hru.
- **TV ovládač**: po Zapísať a Vrátiť sa fokus vráti na tlačidlá hodnôt namiesto začiatku stránky.
- **Svetlé skiny**: tlačidlo 6 rovnakých má farby skinu (predtým tmavé, slabý kontrast); tlmený text na Pergamene má kontrast 5,4 : 1 (predtým 4,0 : 1).
- Texty pravidiel r14 (výnimka v koncovke), r17 (anglický opis „Hod sa neuznáva“) a r18 (potvrdenie skupinou v koncovke) zodpovedajú tomu, čo hra robí.

### Zmenené (Changed)

- **Angličtina** na všetkých obrazovkách: herná obrazovka, potvrdzovacie dialógy, Online, Sken, Admin, Ochrana súkromia, režimy zobrazenia, skiny a ciele; čísla sa formátujú podľa jazyka.
- README (nasadenie cez Vercel, Node 22, verzie 1.7.4–1.7.6, testy), plán migrácie a návod na podpis aktualizované.

---

## [1.7.5] — 2026-10-26 — 6 rovnakých cez „Práve pripisuješ“

### Zmenené (Changed)

- Tlačidlo **6 rovnakých**: prvé ťuknutie ho označí (po 4 s sa samo zruší), druhé vloží do „Práve pripisuješ“ položku **Víťazstvo 6 rovnakých kociek** s bodmi do cieľa (napr. +9 500 → 10 000). Výhra sa zapíše až tlačidlom **Zapísať**; položku možno odstrániť alebo nahradiť inými bodmi.
- Závislosti vrátené na otestované verzie (Capacitor 6, React 18, Vite 6, TypeScript 6); Dependabot už neponúka hlavné verzie.
- **Angličtina** pre nastavenia, archív (aj dátumy), štatistiky, pravidlá (názvy a popisy predvolených pravidiel, kategórie, voľby) a okná počas hry (funny hlášky, dočasný kráľ, víťaz, potvrdenie výhry). Slovenčina sa nezmenila.
- Záloha cez vetvu `backup/**` vytvorí release s tagom podľa verzie v `package.json`.

### Pridané (Added)

- **Testy pravidiel v prehliadači** (`e2e/rules.mjs`, 9 scenárov na hernej obrazovke): r13 6 rovnakých, r14 minimálny zápis, r15 minimálny cieľ, r16 penalizácia, r17 obe voľby, koncovka, r18 prísny aj s potvrdením. Bežia v CI cez `npm run e2e`.

### Opravené (Fixed)

- Odstránený nepoužívaný kód v `App.jsx` (komponent `PendingChips`, nepoužité premenné).

---

## [1.7.4] — 2026-10-26 — Tlačidlo 6 rovnakých, minimálny cieľ

### Zmenené (Changed)

- Tlačidlo **6 rovnakých** je v spodnom rade medzi Čiarkou a penalizáciou (menej frekventované miesto). Prvé ťuknutie ho označí, druhé zapíše výhru.
- Pri výhre šiestimi rovnakými sa hráčovi pripíšu body presne do cieľa turnaja (10 000, 5 000 alebo vlastný cieľ).
- Cieľ turnaja je najmenej **2 000** bodov (nastavenie r15 aj Nový turnaj).
- Obrazovka Pravidlá uvádza hranicu koncovky aj pre hru do 5 000.

---

## [1.7.3] — 2026-10-26 — Vlastné skiny, súkromie, angličtina, vlastné dialógy

### Pridané (Added)

- **Zásady ochrany súkromia** v Nastaveniach aj ako verejná stránka `privacy.html` (pre Google Play); podklad pre Data safety v `docs/play-data-safety.md`.
- **Zmazanie online miestnosti** (dvojité ťuknutie) a upozornenie o súkromí pri vytváraní miestnosti.
- **Angličtina** pre hernú obrazovku, hlášky a tlačidlo Späť; čísla sa formátujú podľa jazyka a stránka má správny atribút `lang`.
- **Vlastné dialógy** namiesto systémových `alert/confirm/prompt`: vyzerajú podľa skinu, fungujú s ovládačom TV a tlačidlom Späť; vymazanie všetkých dát sa potvrdzuje dvojitým ťuknutím.
- **Dymový test v prehliadači** (`npm run e2e`) beží v CI pri každom PR; testy rozhodovania online synchronizácie a undo.
- Dependabot (npm a GitHub Actions) a plán migrácie závislostí v `docs/migration-plan.md`.

### Zmenené (Changed)

- Skiny **Aréna**, **Aréna modrá** a **Čarovný pergamen** majú vlastné vzory namiesto cudzích obrázkov a názvov.
- V online miestnosti sa namiesto trvalého ID zariadenia ukladá jeho odvodený hash, iný pre každú miestnosť.
- Archív, nastavenia, pravidlá a zdieľané UI sú vo vlastných súboroch (`src/screens`, `src/components/ui.jsx`); herná logika sa nemenila. Odstránené nepoužívané duplikáty a `scripts/scan_sheet`.

### Opravené (Fixed)

- Hláška „dosiahol cieľ“ v prísnom režime ukazovala „…“ namiesto cieľa.

---

## [1.7.2] — 2026-10-26 — Nastavenia pravidiel naozaj platia, spoľahlivejší online režim, rýchlejší štart

### Pridané (Added)

- **Šesť rovnakých (r13)**: tlačidlo „6 rovnakých = výhra“ (potvrdenie druhým ťuknutím), alebo „+3 000“ pri voľbe Pevná hodnota.
- **Vlastný cieľ (r15)**: Nový turnaj predvolí cieľ z pravidiel; iná hodnota než 5 000/10 000 sa ponúkne ako tretia možnosť.
- **Prekročenie cieľa (r17)**: voľba „Hod sa neuznáva“ nič nezapíše a hráč hádže znova.
- **Penalizácia (r16)** sa ukladá do turnaja a používa v tlačidle aj kontrole.
- Android **targetSdk 36** (požiadavka Google Play) a release build vytvára aj **AAB** pre Google Play.

### Opravené (Fixed)

- Nové zariadenie sa dá pripojiť do miestnosti aj vtedy, keď sú v nej neaktívni hráči (predtým „Missing or insufficient permissions“).
- Po návrate z offline alebo reštarte sa novší lokálny stav hry odošle namiesto prepísania stavom zo servera; offline zápisy prežijú aj zatvorenie appky.
- Chyby online režimu sú po slovensky.
- Texty pravidiel (obrazovka Pravidlá, README, `docs/game-rules.md`) zodpovedajú skutočnému správaniu; r14 platí pre každý zápis.

### Zmenené (Changed)

- Heartbeat online režimu raz za minútu a len keď je appka na obrazovke (predtým každých 15 s): menej prenosu a čítaní Firestore.
- Firebase sa načíta až pri použití online režimu; písma sú súčasťou appky (fungujú offline), menšie obrázky.
- Predvolené hodnoty pravidiel sa nemenili, hra sa správa rovnako, kým nastavenia neupravíš.

---

## [1.7.1] — 2026-10-26 — Kombinovaný režim, úpravy archívu, svetlé skiny

### Pridané (Added)

- **Kombinovaný režim zobrazenia** (prenesený z vetiev v1.6.4–v1.6.6): veľké skóre všetkých hráčov s cieľom hry („/ 10 000“ alebo „/ 5 000“) a pod ním karta „na ťahu“, bez zapisovania. Funguje na výšku aj na šírku.
- **Úprava cieľa v archíve**: pri úprave turnaja sa dá zmeniť cieľ (5 000 / 10 000).

### Opravené (Fixed)

- Spodné lišty s tlačidlami (Hodnoty hry, kategória pravidiel, úprava pravidiel, úprava turnaja) berú pozadie zo skinu; na svetlých skinoch boli tlačidlá takmer neviditeľné.
- Nový turnaj: mazanie hráča zo zoznamu má vlastný režim „Upraviť“ s viditeľným tlačidlom. Skryté tlačidlo predtým zachytávalo ťuky a na TV sa nedalo použiť.
- Editor archívu: dá sa zapísať −1000, „1 000“ aj „1.000“; neplatný text sa vráti. Uloženie prepočíta víťaza, stav a súčty.
- Poškodený záznam v archíve už nezhodí zoznam.
- Pri otvorení rozohranej hry sa už neukáže falošný „míľnik“.

---

## [1.7.0] — 2026-10-26 — Opravy z auditu: štatistiky, undo, tlačidlo Späť, OCR, PWA

Pred týmito zmenami vznikla záloha predchádzajúceho stavu: release [`v1.6.4-backup-2026-10-26`](https://github.com/bucala/kocky-sveta/releases/tag/v1.6.4-backup-2026-10-26).

### Opravené (Fixed)

- **Štatistiky hráčov** ukazovali pri hrách z aplikácie 0 výhier a „PREHRA“. Víťazi sa teraz čítajú z jedného miesta (`src/lib/stats.js`), zrušené hry sa nerátajú, „Posledné hry“ sú od najnovšej a mená sa porovnávajú bez ohľadu na veľké písmená.
- **Hardvérové Späť na Androide a TV ovládači** ukončilo aplikáciu, lebo plugin `@capacitor/app` chýbal v APK. Späť teraz ide vždy o úroveň vyššie, aj z importu fotky (späť do Nastavení), z úpravy pravidla a z úprav v archíve.
- **Vyskakovacie okná** (potvrdenie výhry, Dočasný kráľ, vtipné okná) sa dajú ovládať ovládačom: fokus zostane v okne, Späť okno zatvorí a z hry neodíde. Potvrdenie výhry sa Späť preskočiť nedá.
- **PWA dostávala staré verzie**: service worker načítava stránku najprv zo siete, verzia cache sa generuje pri každom builde a po deployi sa stránka sama obnoví, ak chýba starý súbor.
- **Import z fotky (OCR)** volal vyradený model a nefungoval, v APK smeroval na neexistujúci lokálny server.

### Pridané (Added)

- **Tlačidlo „Vrátiť posledný zápis“** v zapisovacích režimoch (až 5 krokov, potvrdenie druhým ťuknutím). V online hre sa vrátenie odmietne, ak medzitým zapisovalo iné zariadenie.
- **OCR cez Claude Haiku 5.5** so štruktúrovaným výstupom. Fotka sa zmenší na 1568 px a pred odoslaním ju používateľ uvidí a potvrdí. Endpoint prijíma len požiadavky z aplikácie, má rate-limit a neloguje obsah fotiek.

### Zmenené (Changed)

- Turnaj si pri štarte ukladá snímku pravidiel (`ruleSnapshot`), takže všetky zariadenia aj archív používajú rovnaké nastavenie. Vyhodnotenie víťaza sa nemení.
- Capacitor 6.2.2 (bezpečnostná oprava GHSA-rvm3-566m-v7fv), SheetJS 0.20.3 z oficiálneho CDN, Excel import s limitom 5 MB.
- Release build bez podpisových údajov zlyhá namiesto podpisu debug kľúčom.
- APK, vygenerované assety, `local.properties` a `.idea` už nie sú v gite; APK sa distribuuje cez GitHub Releases.
- CI spúšťa pri každom PR testy, produkčný build a testy podpisovania (Node 22).

---

## [1.6.4] — 2026-10-04 — Čitateľné skiny, pozorovateľ a tematické animácie

### Opravené (Fixed)

- V1–V5: kontrast svetlých skinov, farebné skóre, odznaky poradia, tmavé popupy a tlačidlo zápisu.
- Z1–Z5: veľkosť textu na TV, automatické a klávesové posúvanie tabuľky, výška a šírka pozorovateľa, fokus grafu a prepínač Δ/Σ v zjednodušených režimoch.
- Zjednotený zdroj definícií skinov pre všetky obrazovky; predvolená paleta Klasik zachovaná.

### Zmenené (Changed)

- Tematické vektorové animácie alternatívnych skinov a tematické konfety s časovým krokom nezávislým od obnovovacej frekvencie.
- Efekty rešpektujú systémové obmedzenie pohybu, vypnutie animácií a skrytú stránku.
- Web/PWA a Android zdieľajú aktualizované assety; Android versionCode 10 a nová cache PWA.

Podrobnosti a rozsah overenia: [docs/visual-fixes.md](docs/visual-fixes.md).

---

## [1.6.3] — 2026-07-05 — Farby hráčov zhodné s grafom, prehľadnejší graf

### Zmenené (Changed)

- **Zjednotená farebná paleta hráčov** — graf priebehu hry (`ProgressChart`) teraz používa presne tú istú paletu ako veľké zobrazenie skóre (`BigScoreDisplay`); mená aj hodnoty v zjednodušených režimoch sú vždy farebne odlíšené podľa hráča
- **Pozorovateľ zjednodušený** — graf priebehu hry je bez legendy (farby sa už zhodujú s farbami v tabuľke skóre nad ním) a pri dlhšej hre sa body na grafe už nestláčajú/nesplývajú (rozšíri sa a scrolluje horizontálne namiesto stláčania)
- **Pozorovateľ zjednodušený** — v pravom hornom rohu karty každého hráča sa teraz zobrazuje aktuálne poradie; líder má namiesto čísla korunku

---

## [1.6.2] — 2026-07-05 — Korunka pre lídra, zjednodušené zobrazenia, fullscreen graf

### Pridané (Added)

- **Korunka pre lídra** — nahradila "Pulzujúceho lídra" (glow efekt); aktuálny líder má teraz pri svojom mene korunku (Rozšírenia, defaultne vypnuté)
- **Klasický zjednodušený režim zobrazenia** — bez tabuľky jednotlivých kôl, iba mená hráčov a aktuálne skóre vo veľkom fonte (3× väčšie), layout sa nehýbe, menia sa len hodnoty; zapisovanie bodov zostáva rovnaké ako v klasickom režime
- **Pozorovateľ zjednodušený režim zobrazenia** — rovnaký princíp ako vyššie, font 6× väčší (určené pre TV/väčšiu obrazovku), pod veľkým skóre navyše živý graf priebehu hry
- **"Priebeh hry" vo fullscreen móde** — namiesto malého vyskakovacieho okna sa teraz otvára na celú obrazovku, s výrazne väčším a čitateľnejším grafom a väčším písmom mien/skóre

### Zmenené (Changed)

- Vo všetkých režimoch zobrazenia je teraz jemne odlíšené pozadie aktuálne hrajúceho hráča (hlavička aj súčtový riadok tabuľky skóre)

---

## [1.6.1] — 2026-07-05 — Audit Cleanup: Dead Code, Security & Build Fixes

### Odstránené (Removed)

- **41 zabudnutých backup súborov** (`App.jsx.bak_*`, `TournamentScreen.jsx.bak_*`/`.before_*`) — ladiace kópie z histórie vývoja
- **Mŕtve duplicitné súbory** — `src/screens/{TournamentScreen,ArchiveScreen,SettingsMenu,RulesEditor}.jsx`, `src/components/{FunnyOverlay,SkinSelector,GameWidgets}.jsx`, `src/game/` (celý priečinok), `src/online/startGame.ts`, `src/atoms/SafeFallback.jsx`, `src/styles/appStyles.js`, `src/utils/xlsxLazy.js` — pozostatky opusteného refaktoru z 1.5.0, nikde neimportované, appka beží na vlastných kópiách vnútri `App.jsx`
- **`recharts`** — nepoužívaná závislosť (nahradená vlastným SVG grafom už v 1.6.0)

### Opravené (Fixed)

- **`/api/scan` OCR endpoint** — obnovený funkčný model `claude-3-haiku-20240307` (merge omylom vrátil neplatný `claude-sonnet-4-6`, čo spôsobovalo HTTP 400)
- **Info-leak v error hláškach** — `/api/scan` už neposiela klientovi surový text z Anthropic API alebo interné chybové hlásenia, detail sa loguje len server-side
- **`vitest` 1.6.0 → 2.1.9** — zosúladené s nainštalovaným Vite 6 (predtým testy tichy bežali proti vnorenej Vite 5 závislosti)
- **Android release signing** — zlyhá rýchlo pri chýbajúcich env premenných namiesto tichého `CHANGE_ME` fallbacku
- **`apply-android-fixes.js`** — odstránená mŕtva regex logika pre `compileSdkVersion`/`targetSdkVersion`, ktorá už nesedela s aktuálnou štruktúrou `build.gradle` (SDK verzie sú centrálne vo `variables.gradle`)

### Bezpečnosť (Security)

- `.gitignore` doplnený o Android build artefakty a keystore súbory (`*.jks`, `*.keystore`)
- Validácia `mimeType` allow-listu v `/api/scan`

### Prístupnosť (Accessibility)

- `aria-label` pridaný na icon-only tlačidlá (úprava rýchlych hodnôt, mazanie kola, pridanie/odobratie kocky, prepínač zobrazenia skóre)

---

## [1.6.0] — 2026-05-21 — Online Sync Overhaul + Skins + UX

### Pridané (Added)

**Online sync:**
- **Error badge** — červený vizuálny indikátor pri zlyhaní Firestore zápisu
- **Bidirectional sync** — všetky zariadenia syncujú v oboch smeroch bez master-slave logiky
- **pendingWriteCount guard** + eager module load — zabraňuje race condition pri prvom zápise
- **Anti-revert ochrana** — porovnanie remote ↔ last-written (nie aktuálny local state)
- **Stale ghost cleanup** — pri odpojení zariadenia sa vyčistia všetky prítomnostné záznamy
- **Recorder-only writes** — observer nikdy nezapíše do Firestore (žiadna korupcia dát)

**Vizuálne skiny:**
- **Harry Potter skin** — pergamenové pozadie + plávajúce HP ikony
- **Brawl Stars skin** — dva odtiene (Classic + Brawl Blue) s ikonami postáv
- **Poster backgrounds** — reálne plagátové obrázky ako pozadia skinov
- **Comprehensive skinning** — CSS custom properties pre všetky popupy a overlaye

**Zvuky & animácie:**
- **Zvukový systém** — herné efekty (zápis, penalta, víťazstvo, bust…)
- **Animácie** — konfigurovateľné cez nastavenia
- **Funny windows mode** — konfigurovateľný mód zobrazenia vtipných hlášok
- **Caveat Brush** — nový ručne písaný font

**UX & herné funkcie:**
- **SVG Progress Chart** — vlastný graf vývoja skóre (náhrada Recharts, −529 KB)
- **Score display mode** — prepínač Delta (Δ) / Kumulatívny (Σ) v tabuľke skóre
- **Tournament view mode** — základný / rozšírený pohľad na turnaj
- **Web Wake Lock API** — displej nespadne do spánku počas hry
- **OCR scan_sheet tool** — fotka archy skóre → Excel tabuľka (Anthropic Vision API)

### Zmenené (Changed)

- `activeTournament` a `syncedTournaments` sa ukladajú ako **JSON string** — Firestore neumožňuje vnorené polia (nested arrays)
- Online sync prepísaný — Firestore ako jediný source of truth, klientské timestamps odstránené
- Vercel (`kocky-sveta.vercel.app`) ako primárna produkčná platforma; Firebase Hosting zachovaný ako záloha
- `updateGameState.ts` — zápis cez JSON stringify/parse pre všetky online dáta

### Opravené (Fixed)

- **Firestore nested arrays** — `FirebaseError: Function updateDoc() called with invalid data. Nested arrays are not supported` → riešené JSON string serializáciou
- **Crash `Cannot read properties of undefined (reading 'length')`** — `ScoreTable` a `ProgressChart` nemali guard pre `tournament.rounds`; pridaný `!Array.isArray(tournament.rounds)` do oboch komponentov
- **Ghost players** pri odpojení — deviceId dedup + heartbeat-based prítomnostný systém
- **Echo-zápisy** — porovnanie JSON stringov zabraňuje zbytočným Firestore zápisom

### Infraštruktúra

- Vercel deployment nakonfigurovaný ako primárna produkcia
- Lokálny git tag `v1.6.0` vytvorený; GitHub release `1.6.0` automaticky vygenerovaný z CI

---

## [1.5.5] — 2026-05-17 — Firebase Online Features

### Pridané (Added)

- **Firebase Authentication** — anonymné prihlásenie bez registrácie
- **Cloud Firestore** — real-time databáza pre online miestnosti
- **Online multiplayer** — zdieľanie hry medzi zariadeniami v reálnom čase
- **Session persistencia** — `browserLocalPersistence` + `authStateReady()` → UID sa zachová po F5
- **Zustand `persist` middleware** — `roomId` a `uid` prežijú refresh stránky
- **Aktívny panel hráčov** — real-time zoznam pripojených zariadení (online/offline)
- **Online/offline badge** v hlavnom menu s vizuálnym indikátorom stavu
- **Klikateľný badge** — ťuknutím na ikonu WiFi prejdeš na online miestnosť
- **Vlastný kód miestnosti** — zadaný názov (napr. RUBIKON) sa použije priamo ako Firestore ID
- **AdminScreen** — PIN-chránený admin panel s nastaveniami pre vývojárov
- **PIN infraštruktúra** — `hashPin()`, `ownerPinHash` v Firestore, `PIN_VERIFICATION_ENABLED` flag
- **Error Boundary** — React class component, zachytí neočakávané chyby bez pádu appky
- **12-hodinový inaktivity timeout** s 2-minútovým varovaním pred odpojením
- **Easter egg** — 5× klik na ikonu ℹ v nastaveniach zobrazí fotku kociek
- **Zakázanie výberu textu** — `user-select: none` v celej appke, správanie ako natívna appka
- **Undo stack** — až 5 krokov späť v hernom stave (TournamentScreen)
- **Firebase CLI konfigurácia** — `firebase.json`, `.firebaserc`
- **Firestore security rules** — produkčné pravidlá nasadené
- **`.env.example`** — šablóna pre Firebase prihlasovacie údaje
- **CHANGELOG.md** — tento súbor

### Zmenené (Changed)

- Firebase konfigurácia teraz používa env premenné s fallback hodnotami
- `ensureAuth()` čaká na `authStateReady()` pred `signInAnonymously()` — zabraňuje duplikovaniu UID
- `OnlineScreen` zobrazuje real-time stav hráčov (🟢 online / 🔴 offline)
- Online sync používa JSON string porovnanie na predchádzanie echo-zapisov
- Firestore write chyby teraz menia status badge na červený (neboli tiché)
- Tlačidlo PRIDAJ v TournamentScreen opravené pre mobilné zobrazenie
- Konfirmačné popupy povolené aj v režimoch Pozorovateľ a Zapisovateľ
- Text pravidiel aktualizovaný podľa nových herných pravidiel
- `ProgressChart` — nahradená recharts (~529 KB) za SVG implementáciu (0.04 KB)
- Verzia balíka zvýšená na 1.5.5

### Opravené (Fixed)

- Auth stav sa neobnovoval správne po refreshi stránky (F5)
- Anonymní používatelia dostávali nové UID pri každom refreshi
- Race condition v online sync medzi remote→local a local→remote efektmi
- Tiché Firestore chyby (`.catch(() => {})` prehltávalo všetky chyby)
- Import z Excelu — `XLSX` knižnica nebola importovaná v `importFromExcel()`
- Easter egg overlay bol za iným obsahom (CSS stacking context z `ks-fade` animácie)

### Infraštruktúra

- Nasadené Firestore security rules do produkcie
- Aplikácia nasadená na Firebase Hosting: https://kocky-sveta-2026.web.app
- Pridané `.firebase/` a `firebase-debug.log` do `.gitignore`
- Odstránené `dist/` súbory z version control

### Bezpečnosť

- Produkčné Firestore pravidlá: autentifikovaní používatelia môžu čítať/vytvárať/aktualizovať miestnosti
- API key obmedzenia nakonfigurované v Google Cloud Console
- Anonymná autentifikácia povolená vo Firebase Console
- PIN infraštruktúra pripravená, zatiaľ neaktívna (`PIN_VERIFICATION_ENABLED = false`)

---

## [1.5.4] — 2026-05-16

### Pridané
- AdminScreen s PIN-chráneným prístupom
- Online miestnosti — základná infraštruktúra (createRoom, joinRoom, onlineStore)
- Real-time Firestore subscription pre stav hry

### Opravené
- Stale closure v `handleFinishTournament` / `handleAbortTournament`
- Unifikácia `computeWinners` / `computeTotals` logiky

---

## [1.5.3] — 2026-05-16 — Endgame & Domain Refactor Release

### Pridané
- `pendingDecision` domain objekt pre endgame exact-hit flow
- `resolvePendingDecision()` — jediný autoritatívny vstup pre Potvrdil/Nepotvrdil
- `DecisionPresenter` — jeden renderer pre všetky vizuálne varianty popupu
- 57 unit testov (50 tournamentEngine + 7 useFunnyQueue) — všetky zelené

### Zmenené
- `computeWinners()` rešpektuje otvorené `pendingDecision` (guard v tournamentEngine)
- Lokálne kópie `computeWinners` + `computeTotals` odstránené z App.jsx (~130 riadkov)

### Opravené
- `useCallback([])` zachytával `finishTournament` z prvého renderu → `active=null` → turnaj sa nikdy neuzavrel
- `pendingDecision:null` v provisional pred `computeWinners()` blokoval detekciu víťaza

---

## [1.5.2] — 2026-05-10

### Opravené
- Zobrazenie nového kola pri dokončení kola
- Stabilnejší browser fallback pri sťahovaní Excel exportu

### Závislosti
- Firebase zafixovaný na `^12.12.1`

---

## [1.5.1] — 2026-05-09

### Opravené
- Riadok tabuľky sa zobrazí hneď v ďalšom kole
- Export archívu do Excelu — stabilnejší browser fallback

---

## [1.5.0] — 2026-05-08 — Modularizácia & Performance Release

### Zmenené
- Extrakcia obrazoviek z App.jsx do samostatných súborov (TournamentScreen, ArchiveScreen, RulesEditor)
- GameWidgets, FunnyOverlay, ProgressChart, SkinSelector → `src/components/`
- Lazy loading XLSX knižnice (~430 KB chunk len pri exporte)
- STYLES konštanta → `src/app.css`

### Opravené
- Mojibake v SimplifiedResult.jsx (slovenská diakritika)

---

## [1.4.1] — 2026-05-07

### Opravené
- `useFunnyQueue` — cleanup, stale closure, memoization

### Testy
- Vitest test suite pre `useFunnyQueue`

---

## [1.4.0] — 2026-05-06 — Hooks Refactor Release

### Zmenené
- Migrácia komponentov na React Hooks, extrakcia `useFunnyQueue`
- Atoms extrahovane z App.jsx (−779 riadkov, −21%)

---

## [1.2.9] — 2026-05-05

### Výkon
- `React.memo` pre `ScoreTable` — ~30–60% menej re-renderov

---

## Release linky

- [v1.6.0](https://github.com/bucala/kocky-sveta/releases/tag/1.6.0) — Online Sync Overhaul + Skins + UX
- [v1.5.5](https://github.com/bucala/kocky-sveta/releases/tag/v1.5.5) — Firebase Online Features
- [v1.5.0](https://github.com/bucala/kocky-sveta/releases/tag/v1.5.0) — Modularizácia & Performance
- [Produkčná appka](https://kocky-sveta.vercel.app)
- [Firebase Hosting (záloha)](https://kocky-sveta-2026.web.app)
- [Firebase Console](https://console.firebase.google.com/project/kocky-sveta-2026)
