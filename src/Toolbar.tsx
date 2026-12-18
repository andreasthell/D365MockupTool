import { useRef } from 'react';
import { LANGS, useI18n, type Lang } from './i18n';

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
  drawOpen: boolean;
  onToggleDraw: () => void;
  layersOpen: boolean;
  onToggleLayers: () => void;
};

export function Toolbar(p: Props) {
  const { t: tt, lang, setLang } = useI18n();
  const t = tt.toolbar;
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
      <button onClick={p.onNew}>{t.new}</button>
      <button onClick={() => fileRef.current?.click()}>{t.openImage}</button>
      <input ref={fileRef} type="file" accept="image/*" hidden data-testid="file-input" onChange={pick(p.onOpenFile)} />
      <button onClick={() => projRef.current?.click()} title={t.openProjectTitle}>
        {t.openProject}
      </button>
      <input ref={projRef} type="file" accept=".json,application/json" hidden data-testid="project-input" onChange={pick(p.onOpenProject)} />
      <button onClick={p.onSaveProject} disabled={!p.hasImage} title={t.saveProjectTitle}>
        {t.saveProject}
      </button>
      <span className="sep" />
      <button onClick={p.onUndo} disabled={!p.canUndo} title={t.undo}>
        ↶
      </button>
      <button onClick={p.onRedo} disabled={!p.canRedo} title={t.redo}>
        ↷
      </button>
      <span className="sep" />
      <button
        className={p.tool === 'split' ? 'active' : ''}
        disabled={!p.hasImage}
        onClick={() => p.setTool(p.tool === 'split' ? 'select' : 'split')}
        title={t.insertGapTitle}
      >
        ⇕ {t.insertGap}
      </button>
      <label className="tb-check" title={t.marksTitle}>
        <input type="checkbox" data-testid="show-marks" checked={p.showMarks} onChange={(e) => p.onShowMarks(e.target.checked)} />
        {t.marks}
      </label>
      <button
        className={p.drawOpen ? 'active' : ''}
        disabled={!p.hasImage}
        data-testid="toggle-draw"
        onClick={p.onToggleDraw}
        title={tt.draw.buttonTitle}
      >
        ✎ {tt.draw.button}
      </button>
      <button
        className={p.layersOpen ? 'active' : ''}
        disabled={!p.hasImage}
        data-testid="toggle-layers"
        onClick={p.onToggleLayers}
        title={tt.layers.buttonTitle}
      >
        ☰ {tt.layers.button}
      </button>
      <span className="sep" />
      <button onClick={p.onZoomOut} disabled={!p.hasImage} title={t.zoomOut}>
        −
      </button>
      <span className="zoom-label">{Math.round(p.zoom * 100)} %</span>
      <button onClick={p.onZoomIn} disabled={!p.hasImage} title={t.zoomIn}>
        +
      </button>
      <button onClick={p.onZoomFit} disabled={!p.hasImage}>
        {t.fit}
      </button>
      <button onClick={p.onZoomPixel} disabled={!p.hasImage} title={t.pixelTitle}>
        1:1
      </button>
      <span className="spacer" />
      <button onClick={p.onCopy} disabled={!p.hasImage || p.busy} title={t.copyTitle}>
        {t.copy}
      </button>
      <button className="primary" onClick={p.onExport} disabled={!p.hasImage || p.busy} title={t.exportTitle}>
        {t.export}
      </button>
      <select
        className="lang"
        data-testid="lang"
        value={lang}
        title={t.language}
        aria-label={t.language}
        onChange={(e) => setLang(e.target.value as Lang)}
      >
        {(Object.keys(LANGS) as Lang[]).map((l) => (
          <option key={l} value={l}>
            {LANGS[l].langName}
          </option>
        ))}
      </select>
    </header>
  );
}
