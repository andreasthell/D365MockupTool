# D365 Mockup Tool

Webbverktyg för att skapa mockups av Dynamics 365 Finance & Operations-formulär till FDD:er.
Klistra in skärmdump → infoga utrymme → lägg till D365-lika komponenter → exportera PNG.

Allt körs i webbläsaren – inget skickas någonstans.

![Demo: glapp infogas, en FastTab och en grid med egna värden läggs till och markeras](docs/demo.gif)

Prova: https://andreasthell.github.io/D365MockupTool/ · Demo att dela: https://andreasthell.github.io/D365MockupTool/demo/

## Utveckling

```bash
npm install
npm run dev
```

### Tester

```bash
npx playwright install chromium   # första gången
npm test
```

Bygger sidan och kör de viktigaste flödena i en webbläsare. CI kör samma tester på varje PR.

### Demo-animationen

`docs/demo.gif` (README), `public/demo.mp4` (startskärmen och demosidan `public/demo/`) och
`public/demo-poster.png` (länkförhandsvisning) spelas in automatiskt
från en USMF-skärmdump, så att de kan göras om när gränssnittet ändras:

```bash
npm run build
node scripts/demo/record.cjs
```

Kräver Playwright och ffmpeg.

## Publicering

Push till `main` bygger och publicerar via GitHub Actions till
https://andreasthell.github.io/D365MockupTool/

Kräver en gång: **Settings → Pages → Source: GitHub Actions**.

## Struktur

| Sökväg | Innehåll |
|---|---|
| `CLAUDE.md` | Projektinstruktioner (syfte, datamodell, MVP-ordning) |
| `docs/reference/` | Referensskärmdumpar från D365 vid 100 % skalning |
| `src/model/` | Datamodell (`Project`, `Split`, `MockElement`) |
| `src/canvas/` | Canvas: bakgrund, splits, element |
| `src/d365/` | D365-komponenter, en fil per komponent |
| `src/styles/` | Tema (CSS-variabler) och verktygets UI |

## Licens

Koden är fri att använda, ändra och sprida enligt [MIT-licensen](LICENSE).

Licensen gäller projektets egen kod, inte Microsofts varumärken eller gränssnittet som syns i referensbilderna
(`docs/reference/`). Projektet är fristående och varken kopplat till eller godkänt av Microsoft.
Microsoft och Dynamics 365 är varumärken som tillhör Microsoft.

## Tredjepartskomponenter
- Typsnittet [Selawik](https://github.com/microsoft/Selawik) (© Microsoft, SIL Open Font License 1.1) medföljer som reserv för Segoe UI via `@fontsource/selawik`.
- Den publicerade sidan innehåller även React och html-to-image (MIT). Alla licenstexter finns i `licenses.txt`, som skapas vid bygget.
