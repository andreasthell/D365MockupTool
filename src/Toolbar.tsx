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
  onNew: () => void;
};

export function Toolbar(p: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <header className="toolbar">
      <h1>D365 Mockup</h1>
      <button onClick={p.onNew}>Ny</button>
      <button onClick={() => fileRef.current?.click()}>Öppna bild…</button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        data-testid="file-input"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) p.onOpenFile(f);
          e.target.value = '';
        }}
      />
      <span className="sep" />
      <button
        className={p.tool === 'split' ? 'active' : ''}
        disabled={!p.hasImage}
        onClick={() => p.setTool(p.tool === 'split' ? 'select' : 'split')}
        title="Klicka i bilden där ett tomt utrymme ska infogas (G)"
      >
        ⇕ Infoga glapp
      </button>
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
    </header>
  );
}
