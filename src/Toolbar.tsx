import { useRef } from 'react';

export type Tool = 'select' | 'split';

type Props = {
  hasImage: boolean;
  tool: Tool;
  setTool: (t: Tool) => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomFit: () => void;
  onZoomPixel: () => void;
  onOpenFile: (f: File) => void;
  onOpenProject: (f: File) => void;
  onSaveProject: () => void;
  onNew: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  showMarks: boolean;
  onShowMarks: (v: boolean) => void;
  onExport: () => void;
  onCopy: () => void;
  busy: boolean;
};

export function Toolbar(p: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const projRef = useRef<HTMLInputElement>(null);
  const pick = (cb: (f: File) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) cb(f);
    e.target.value = '';
  };
  return (
    <header className="toolbar">
      <h1>D365 Mockup</h1>
      <button onClick={p.onNew}>Ny</button>
      <button onClick={() => fileRef.current?.click()}>Öppna bild…</button>
      <input ref={fileRef} type="file" accept="image/*" hidden data-testid="file-input" onChange={pick(p.onOpenFile)} />
      <button onClick={() => projRef.current?.click()} title="Öppna en sparad mockup (.d365mock.json)">
        Öppna projekt…
      </button>
      <input ref={projRef} type="file" accept=".json,application/json" hidden data-testid="project-input" onChange={pick(p.onOpenProject)} />
      <button onClick={p.onSaveProject} disabled={!p.hasImage} title="Spara mockupen som fil för att redigera senare">
        Spara projekt
      </button>
      <span className="sep" />
      <button onClick={p.onUndo} disabled={!p.canUndo} title="Ångra (Ctrl+Z)">
        ↶
      </button>
      <button onClick={p.onRedo} disabled={!p.canRedo} title="Gör om (Ctrl+Y)">
        ↷
      </button>
      <span className="sep" />
      <button
        className={p.tool === 'split' ? 'active' : ''}
        disabled={!p.hasImage}
        onClick={() => p.setTool(p.tool === 'split' ? 'select' : 'split')}
        title="Klicka i bilden där ett tomt utrymme ska infogas (G)"
      >
        ⇕ Infoga glapp
      </button>
      <label className="tb-check" title="Visa röda ramar och callouts – styr även exporten">
        <input type="checkbox" data-testid="show-marks" checked={p.showMarks} onChange={(e) => p.onShowMarks(e.target.checked)} />
        Markeringar
      </label>
      <span className="sep" />
      <button onClick={p.onZoomOut} disabled={!p.hasImage} title="Zooma ut (Ctrl+scroll)">
        −
      </button>
      <span className="zoom-label">{Math.round(p.zoom * 100)} %</span>
      <button onClick={p.onZoomIn} disabled={!p.hasImage} title="Zooma in (Ctrl+scroll)">
        +
      </button>
      <button onClick={p.onZoomFit} disabled={!p.hasImage}>
        Anpassa
      </button>
      <button onClick={p.onZoomPixel} disabled={!p.hasImage} title="En bildpixel = en skärmpixel">
        1:1
      </button>
      <span className="spacer" />
      <button onClick={p.onCopy} disabled={!p.hasImage || p.busy} title="Kopiera bilden till urklipp (klistra in i Word)">
        Kopiera bild
      </button>
      <button className="primary" onClick={p.onExport} disabled={!p.hasImage || p.busy} title="Spara som PNG i full upplösning">
        Exportera PNG
      </button>
    </header>
  );
}
