# D365-komponenter

En fil per komponent (`Field.tsx`, `Lookup.tsx`, `FastTab.tsx`, `Grid.tsx` …) med tillhörande CSS,
så att varje komponent kan finjusteras mot skärmdumparna i `docs/reference/` (mått i `measurements.md`).

- `registry.ts` – namn i paletten, standardstorlek, standardvärden och redigerbara egenskaper per typ.
- `FieldShell.tsx` – gemensam layout för fält: etikett ovanför + inmatningsyta (`box` = redigeringsläge, `underline` = visningsläge).
- Färger och typsnitt kommer från CSS-variablerna i `src/styles/theme.css`.
- Alla mått skrivs vid 100 % och multipliceras med `--s` (projektets skalning): `calc(30px * var(--s))`.
- Komponenterna är rena presentationskomponenter: props in, ingen egen state.
