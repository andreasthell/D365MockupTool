# Referensskärmdumpar

Lägg 2–3 skärmdumpar från D365 F&O här, så att komponenterna kan matchas mot riktiga mått och färger.

Förslag:
1. Formulär med FastTabs och fält (t.ex. kund- eller leverantörsdetaljer)
2. Formulär med en grid (listsida eller rader)
3. Formulär med action pane och flikar

Riktlinjer:
- Ta dem vid **100 % Windows-skalning** och ange det i filnamnet, t.ex. `fasttabs-fields_100.png`.
- Använd en demomiljö (USMF) eller sudda ut kunddata – repot och Pages-sidan är publika.
- Osuddade original läggs i `private/` (gitignorerad) – checka bara in rensade bilder.
- Gärna även en uppmätt notering (fälthöjd, radhöjd i grid, avstånd mellan fält) i `measurements.md`.

## Incheckade referenser

Alla från USMF, tagna vid **125 % skalning** (120 DPI) – dela mått med 1,25 för att få värden vid scale 1.
Datavärden är utbytta mot påhittade (ClearType-lik rendering med Selawik); etiketter, rubriker och enum-värden är orörda.

| Fil | Innehåll |
|---|---|
| `released-product-details_fasttabs_125.png` | Detaljformulär: action pane med flik öppen, titel, FastTabs med sammanfattningsfält, fältgrupper, toggle |
| `released-products_listpage-grid_125.png` | Listsida: action pane, filterfält, grid med sorterad kolumn och länkkolumn |
| `procurement-params_general-toggles_125.png` | Parameterformulär: vertikala flikar, dropdowns, många toggles |
| `procurement-params_rebate-fields_125.png` | Parameterformulär: fält i flera kolumner utan FastTab |
| `procurement-params_numseq-grid_125.png` | Redigerbar grid med markerad rad och cell i redigeringsläge |
| `procurement-params_rfq-fields_125.png` | Fältgrupper i två kolumner, numeriskt fält (högerjusterat), låst fält, länkar |
