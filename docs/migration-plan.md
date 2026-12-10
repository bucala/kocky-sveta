# Plán migrácie závislostí

Stav k 10. 12. 2026 (verzia 1.7.6). Cieľ: dostať sa na aktuálne hlavné verzie bez rozbitia hry,
po malých krokoch, každý ako samostatný PR so zeleným CI a s otestovaným APK na telefóne aj TV.

| Balík | Teraz | Najnovšia | Priorita | Riziko |
|---|---|---|---|---|
| @capacitor/* | 6.2.2 | 9.1 | vysoká (Play: API 36, podpora) | stredné – natívna časť |
| firebase | 12.19 | 13.5 | stredná (transitívne zraniteľnosti v Node časti) | nízke |
| react / react-dom | 18.3 | 19.3 | stredná | stredné – App.jsx |
| vite / @vitejs/plugin-react | 6.4 / 4.7 | 8.4 / 6.3 | nízka | nízke |
| vitest | 2.1 | 5.1 | nízka (spolu s Vite) | nízke |
| tailwindcss | 3.4 | 4.3 | nízka | vysoké – iná konfigurácia |
| lucide-react | 0.577 | 1.89 | nízka | nízke – premenované ikony |

## Krok 1 – drobné aktualizácie v rámci hlavnej verzie ✓ hotové
- Rieši Dependabot (minor/patch skupina); firebase 12.19, zustand, postcss, autoprefixer, @testing-library/react.
- Overiť: testy, build, online miestnosť s dvoma zariadeniami.

## Krok 2 – Capacitor 6 → 7 (1 deň)
- `npx cap migrate` z verzie 7 CLI; minSdk 23, Java 21 v CI.
- Pluginy `@capacitor/app`, `filesystem`, `share` na 7.x.
- Overiť: tlačidlo Späť (telefón, TV), export/zdieľanie Excelu, splash, celoobrazovkový režim na TV.

## Krok 3 – Capacitor 7 → 8 (1 deň)
- Podľa oficiálneho návodu: minSdk 24, Node 22, coreSplashScreen 1.2.0. Hotové už teraz: compile/target 36, AGP 8.13.2, Gradle 8.14.6.
- Release build (APK + AAB) cez workflow a kontrola podpisu.
- Overiť na najstaršom podporovanom TV (Android 8 → s minSdk 24 je minimum Android 7, OK).

## Krok 4 – Firebase 13 (½ dňa)
- Zmeny API skontrolovať v release notes; náš kód používa iba Firestore (doc, onSnapshot, updateDoc) a anonymné Auth.
- Overiť online miestnosť, pripojenie, návrat z offline.

## Krok 5 – Vite 8 + Vitest 5 + plugin-react 6 (½ dňa)
- Skontrolovať `vite.config.js` (manualChunks, plugin pre service worker), testovacie prostredie jsdom.

## Krok 6 – React 19 (1–2 dni)
- Najprv po rozdelení `App.jsx` na menšie obrazovky (bod 3 auditu).
- Skontrolovať `forwardRef`, `defaultProps`, StrictMode efekty a `React.lazy`.
- Overiť celú hru vo všetkých režimoch zobrazenia + undo + online.

## Krok 7 – lucide-react 1.x (½ dňa)
- Premenované ikony nahradiť; vizuálna kontrola menu, hernej obrazovky a nastavení.

## Krok 8 – Tailwind 4 (2 dni, voliteľné)
- Najväčšie riziko vizuálnych regresií (skiny, `ks-*` triedy). Robiť až keď budú vizuálne snapshot testy.

## Zásady
- Jeden krok = jeden PR, CI zelené, APK vyskúšané pred zlúčením.
- Pred každým krokom GitHub release so zálohou (workflow `backup-release.yml`).
- Dependabot: npm týždenne, GitHub Actions mesačne; hlavné verzie ignoruje – tie idú ručne podľa tohto plánu.
