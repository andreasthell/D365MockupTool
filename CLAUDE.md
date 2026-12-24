# D365 Mockup – projektinstruktioner

## Syfte
Webbverktyg för att skapa mockups av Dynamics 365 Finance & Operations-formulär till FDD:er.
Arbetsflöde: klistra in skärmdump → infoga utrymme → lägg till D365-lika komponenter → exportera PNG.

## Stack
- Vite + React + TypeScript, ingen backend
- Ren CSS (CSS-variabler för tema), ingen UI-ramverk som drar åt "fel" utseende
- Export: `html-to-image` (PNG)
- Hosting: GitHub Pages via GitHub Actions (`vite.config.ts` → `base: '/<repo-namn>/'`)
- Persistens: projekt som JSON (spara/öppna fil) + autosave i localStorage (try/catch)

## Datamodell (utgångspunkt)
```ts
type Project = {
  version: 1;
  background:               // null = startskärmen
    | { kind?: 'image'; dataUrl: string; width: number; height: number }   // skärmdump (kind saknas i äldre filer)
    | { kind: 'blank'; width: number; height: number; color: string }      // tom canvas; glapp skjuter ned element och gör canvasen högre
    | null;
  scale: number;            // 1, 1.25, 1.5 – matchar skärmdumpens Windows-skalning
  theme: { accent: string };
  splits: Split[];          // infogade glapp i bakgrundsbilden
  elements: Element[];      // komponenter, absolut positionerade i canvas-koordinater
  showMarks?: boolean;      // röda ramar och callouts syns (även i export); standard true
};
type Split = { id: string; y: number; height: number; fill: SplitFill };  // y = bildrad där bilden klipps
type SplitFill = { mode: 'row'; srcY?: number } | { mode: 'color'; color: string };  // 'row' sträcker ut en lugn bildrad
type Element = {
  id: string; type: ElementType; x: number; y: number; w: number; h: number;
  props: Record<string, unknown>; highlight?: boolean; callout?: number;
  name?: string;            // eget namn i lagerlistan (annars visas innehållet)
  hidden?: boolean;          // dold via lagerlistan: ritas inte och exporteras inte
};
type ElementType =
  | 'field' | 'lookup' | 'enum' | 'date' | 'checkbox' | 'toggle'
  | 'fieldGroup' | 'fastTab' | 'grid' | 'actionButton' | 'tab' | 'label'
  | 'navPane' | 'menuTree' | 'tile' | 'icon'   // icon = fristående ikon (egen grupp i paletten)
  | 'drawShape' | 'drawText';   // ritverktyget (knappen Rita), inte i paletten
```

## Kärnfunktioner (MVP, i denna ordning) – alla klara
1. Canvas: klistra in bild (Ctrl+V) eller dra in fil; zoom
2. Split: klicka på y-position → bakgrunden ritas i segment med tomt glapp (fyll med D365:s bakgrundsfärg, inte transparent). Glapp ska kunna justeras/tas bort. Element under splitten flyttas med.
3. Komponentpalett + dra-och-släpp, flytta, ändra storlek, snap mot 4 px-rutnät
4. Egenskapspanel per typ (etikett, värde, obligatorisk, kolumner+rader för grid, osv.)
5. Markering: röd ram och/eller numrerade callouts på nya element (av/på vid export)
6. Export PNG i full upplösning; spara/öppna JSON
7. Ångra/gör om

## Visuell fidelity
- Typsnitt: Segoe UI, reserv Selawik (medföljer appen, offline) så att Mac blir nästan rätt. Etiketter 12px semibold, värden 14px vid scale 1.
- Fältrad: etikett ovanför input, input-höjd 30px (ram, redigeringsläge) eller 33px med underkant (visningsläge).
- Uppmätta mått och färger: `docs/reference/measurements.md`. Jämför nya komponenter mot referensbilderna innan de checkas in.
- Lookup: input + liten pil till höger. Obligatoriskt: röd markering enligt D365.
- FastTab: rubrikrad med chevron, titel, sammanfattningsfält i grått till höger, tunn avdelare.
- Grid: rubrikrad med sorteringsbara kolumnnamn, kryssrutekolumn, markerad rad i ljus accentfärg.
- Alla mått multipliceras med `scale`.
- Lägg komponentstilar i `src/d365/` – en fil per komponent, så de går att finjustera mot verkliga skärmdumpar.

## Senare (ej MVP)
- Vertikala splits
- Generera mockup från formulär-XML (AOT/metadata: FormDesign → grupper, fält, grids)
- Generera från textbeskrivning
- Flera sidor/skärmar per projekt

## Tester
- `npm test` bygger sidan och kör de viktigaste flödena i Chromium (Playwright, `e2e/`). CI kör samma sak på varje PR.
- Ny funktion eller rättat fel → lägg till ett test. Testerna faller även på konsolfel, CSP-blockeringar och externa anrop.
- Testdata: bara bilder ur `docs/reference/` eller sådant som testet skapar själv – aldrig kunddata.

## Konventioner
- UI-språk: svenska och engelska via `src/i18n/` (`sv.ts` är källan, `en.ts` typkontrolleras mot den). Standard = webbläsarens föredragna språk, annars engelska; valet sparas i localStorage. Nya UI-strängar läggs alltid in i båda språken – inga hårdkodade texter i komponenterna.
- Komponenttexter (etiketter, värden) matas in av användaren och översätts inte (oftast engelska D365-etiketter)
- Inga externa anrop vid körning; allt ska fungera offline efter laddning

## Säkerhet – inget hemligt får läcka (gäller varje steg)
Repot och Pages-sidan är publika. Före varje commit, push, PR, kommentar och publicering:
- Inga nycklar, tokens, lösenord eller `.env`-filer. Appen behöver inga hemligheter alls.
- Ingen kunddata: skärmdumpar i `docs/reference/` ska komma från demomiljö (USMF) eller vara suddade.
  Osuddade original läggs i `docs/reference/private/` (gitignorerad). Granska varje bild innan den checkas in.
- Inga kundnamn, interna värdnamn, miljö-URL:er eller personuppgifter (namn, e-post) i kod, commits, PR-texter eller testdata.
- Sparade projektfiler (`*.d365mock.json`) innehåller inbäddade skärmdumpar och är gitignorerade – checka inte in dem.
- Appen gör inga externa anrop vid körning; det som klistras in stannar i webbläsaren (localStorage).
- CI kör gitleaks på varje push och PR. Kontrollera `git diff --cached` innan commit.
- Content Security Policy (`vite.config.ts`, `public/demo/index.html`): inga inline-skript, ingen `eval`, inga externa
  värdar. Nya funktioner får inte kräva att CSP:n luckras upp – lägg skript i egna filer.
- Inläsning av projekt (fil och autosparning) går alltid via `src/model/validate.ts`. Nya fält i datamodellen
  måste läggas in där, annars försvinner de vid öppning.
- Ingen `dangerouslySetInnerHTML`/`innerHTML` med användardata. CI kör även CodeQL och `npm audit`; Dependabot föreslår uppdateringar.
