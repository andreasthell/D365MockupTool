# D365-komponenter

En fil per komponent (t.ex. `Field.tsx`, `Lookup.tsx`, `FastTab.tsx`, `Grid.tsx`), med tillhörande CSS
(`Field.css` osv.) så att varje komponent kan finjusteras mot de verkliga skärmdumparna i `docs/reference/`.

Regler:
- Använd CSS-variablerna i `src/styles/theme.css` för färger och typsnitt.
- Alla mått multipliceras med `scale` (`calc(32px * var(--d365-scale))`).
- Komponenterna är rena presentationskomponenter: props in, ingen egen state.
