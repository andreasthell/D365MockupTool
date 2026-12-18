import { CanvasArea } from './canvas/CanvasArea';

/**
 * Applikationsskal: verktygsrad, komponentpalett, canvas, egenskapspanel.
 * Funktionerna byggs i ordningen i CLAUDE.md (MVP 1–7).
 */
export function App() {
  return (
    <div className="app">
      <header className="toolbar">
        <h1>D365 Mockup</h1>
      </header>
      <aside className="palette">
        <p className="panel-title">Komponenter</p>
      </aside>
      <main className="canvas-area">
        <CanvasArea />
      </main>
      <aside className="properties">
        <p className="panel-title">Egenskaper</p>
      </aside>
    </div>
  );
}
