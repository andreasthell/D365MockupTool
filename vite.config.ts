import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Content Security Policy för den publicerade sidan (GitHub Pages kan inte sätta egna headers, därför meta-tagg).
 * - Bara sidans egna skript körs; inga inline-skript, ingen eval.
 * - Inga anrop till andra värdar: det som klistras in kan inte skickas någonstans.
 *   ('self', data: och blob: behövs för att PNG-exporten bäddar in sidans egna typsnitt och bilder.)
 * - style-src 'unsafe-inline' krävs av Reacts style-attribut (positioner, storlekar); ingen extern CSS.
 * Läggs bara in vid bygge – utvecklingsservern använder inline-skript för hot reload.
 */
export const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self' data: blob:",
  "object-src 'none'",
  "frame-src 'none'",
  "worker-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

const csp = (): Plugin => ({
  name: 'd365mock-csp',
  apply: 'build',
  // Direkt efter charset, före alla skript och stilmallar
  transformIndexHtml: (html) => {
    const tag = '<meta charset="UTF-8" />';
    if (!html.includes(tag)) throw new Error('index.html saknar <meta charset="UTF-8" />');
    return html.replace(tag, `${tag}\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />`);
  },
});

// base måste matcha repo-namnet för GitHub Pages (https://<user>.github.io/D365MockupTool/)
export default defineConfig({
  plugins: [react(), csp()],
  base: '/D365MockupTool/',
});
