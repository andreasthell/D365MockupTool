import { useState } from 'react';
import { useT } from '../i18n';
import { clampCanvas, PAGE_BG } from '../model/project';
import { loadLastScale, SCALES, screenScale } from '../model/scalePref';

/** Förval i CSS-pixlar vid 100 % skalning; canvasens pixlar = förval × skalning (som en skärmdump). */
const PRESETS = {
  form: { w: 1366, h: 768 },
  hd: { w: 1920, h: 1080 },
  dialog: { w: 600, h: 500 },
} as const;
type PresetKey = keyof typeof PRESETS | 'custom';
const COLORS = { page: PAGE_BG, white: '#ffffff' } as const;

export type BlankOptions = { width: number; height: number; scale: number; color: string };

/** Startskärmens val för att börja med en tom canvas i stället för en skärmdump. */
export function BlankStart({ onCreate }: { onCreate: (o: BlankOptions) => void }) {
  const t = useT().blank;
  const [open, setOpen] = useState(false);
  const [preset, setPreset] = useState<PresetKey>('form');
  // Samma skalning som senast, annars skärmens
  const [scale, setScale] = useState(() => loadLastScale() ?? screenScale());
  const [color, setColor] = useState<keyof typeof COLORS>('page');
  const [custom, setCustom] = useState({ w: 1366, h: 768 });

  const size = preset === 'custom' ? custom : { w: Math.round(PRESETS[preset].w * scale), h: Math.round(PRESETS[preset].h * scale) };

  if (!open) {
    return (
      <button type="button" className="blank-open" data-testid="blank-open" onClick={() => setOpen(true)}>
        {t.open}
      </button>
    );
  }
  return (
    <form
      className="blank-start"
      data-testid="blank-start"
      noValidate // storleken begränsas av clampCanvas; webbläsaren skulle annars bara godta jämna steg
      onSubmit={(e) => {
        e.preventDefault();
        onCreate({ width: clampCanvas(size.w), height: clampCanvas(size.h), scale, color: COLORS[color] });
      }}
    >
      <p className="blank-title">{t.title}</p>
      <label className="prop">
        <span>{t.size}</span>
        <select data-testid="blank-preset" value={preset} onChange={(e) => {
          const v = e.target.value as PresetKey;
          if (v === 'custom') setCustom(size);
          setPreset(v);
        }}>
          {(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => (
            <option key={k} value={k}>
              {t.presets[k]} ({PRESETS[k].w} × {PRESETS[k].h})
            </option>
          ))}
          <option value="custom">{t.presets.custom}</option>
        </select>
      </label>
      {preset === 'custom' && (
        <div className="prop-grid">
          <label className="prop">
            <span>{t.width}</span>
            <input data-testid="blank-w" type="number" min={100} max={8000} step={4} value={custom.w} onChange={(e) => setCustom({ ...custom, w: Number(e.target.value) })} />
          </label>
          <label className="prop">
            <span>{t.height}</span>
            <input data-testid="blank-h" type="number" min={100} max={8000} step={4} value={custom.h} onChange={(e) => setCustom({ ...custom, h: Number(e.target.value) })} />
          </label>
        </div>
      )}
      <div className="prop-grid">
        <label className="prop">
          <span>{t.scale}</span>
          <select data-testid="blank-scale" value={scale} onChange={(e) => setScale(Number(e.target.value))}>
            {SCALES.map((s) => (
              <option key={s} value={s}>
                {s * 100} %
              </option>
            ))}
          </select>
        </label>
        <label className="prop">
          <span>{t.background}</span>
          <select data-testid="blank-color" value={color} onChange={(e) => setColor(e.target.value as keyof typeof COLORS)}>
            <option value="page">{t.colorPage}</option>
            <option value="white">{t.colorWhite}</option>
          </select>
        </label>
      </div>
      <p className="prop-hint">{t.result(clampCanvas(size.w), clampCanvas(size.h))}</p>
      <div className="btn-row">
        <button type="submit" className="primary" data-testid="blank-create">
          {t.create}
        </button>
        <button type="button" onClick={() => setOpen(false)}>
          {t.cancel}
        </button>
      </div>
    </form>
  );
}
