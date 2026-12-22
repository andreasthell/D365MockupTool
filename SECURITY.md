# Säkerhet / Security

## Rapportera en sårbarhet
Rapportera inte säkerhetsproblem som publika issues. Använd i stället **Security → Report a vulnerability**
här i repot (privat rapport till ägaren).

Please do not open public issues for security problems. Use **Security → Report a vulnerability** in this
repository to report privately.

## Hur sidan är skyddad
- Allt körs i webbläsaren; det finns ingen server, inloggning eller databas. Skärmdumpar och projekt stannar lokalt (localStorage).
- **Content Security Policy** (`vite.config.ts`, `public/demo/index.html`): bara sidans egna skript körs och
  inga anrop till andra värdar tillåts – det som klistras in kan inte skickas någonstans.
- **Projektfiler kontrolleras strikt** (`src/model/validate.ts`): bara kända fält med rätt typer läses in;
  bakgrunden måste vara en inbäddad bild (`data:image/…`).
- All användartext visas som text (React), aldrig som HTML.
- **CI:** gitleaks (hemligheter), CodeQL (kodanalys), `npm audit` (kända sårbarheter i beroenden).
- **Dependabot** föreslår uppdateringar av npm-paket och GitHub Actions varje vecka.
