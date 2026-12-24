import { useState } from 'react';
import type { MockElement, Project, Split, SplitFill } from './model/types';
import { ElementProperties } from './ElementProperties';
import { MultiProperties } from './MultiProperties';
import type { Align } from './model/elements';
import { useT } from './i18n';
import { isGuess, SCALES, type ScaleSource } from './model/scalePref';
import { scaleSourceText } from './ScaleControl';
import { clampCanvas, isBlankBg, MAX_CANVAS, MIN_CANVAS, PAGE_BG } from './model/project';

type Props = {
  project: Project;
  split: Split | null;
  element: MockElement | null;
  /** Antal markerade element (flera → justera/fördela) */
  multiCount: number;
  onAlign: (how: Align) => void;
  onDuplicateMany: () => void;
  onRemoveMany: () => void;
  onElementChange: (id: string, patch: Partial<MockElement>) => void;
  onElementProp: (id: string, key: string, value: unknown) => void;
  onDuplicate: (id: string) => void;
  onReorder: (id: string, where: 'front' | 'back') => void;
  onRemoveElement: (id: string) => void;
  onAccent: (c: string) => void;
  scaleSource: ScaleSource | null;
  autosaveOk: boolean;
  onScale: (s: number) => void;
  onResizeSplit: (id: string, h: number) => void;
  onFill: (id: string, fill: SplitFill) => void;
  sampleColor: (y: number) => string;
  quietRow: (y: number) => number;
  imageHeight: number;
  onRemoveSplit: (id: string) => void;
  /** Tom canvas: ändra storlek och bakgrundsfärg */
  onResizeCanvas: (size: { width?: number; height?: number }) => void;
  onCanvasColor: (color: string) => void;
};

/**
 * Bredd/höjd för tom canvas. Det som skrivs visas som det är; giltiga värden slår igenom direkt,
 * övriga begränsas först när fältet lämnas (annars blir "1200" 100 → 1002 → …).
 */
function CanvasSizeInput({ value, onCommit, testId }: { value: number; onCommit: (v: number) => void; testId: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const finish = () => {
    if (draft && clampCanvas(Number(draft)) !== value) onCommit(clampCanvas(Number(draft)));
    setDraft(null);
  };
  return (
    <input
      type="number"
      data-testid={testId}
      min={MIN_CANVAS}
      max={MAX_CANVAS}
      step={4}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value);
        const v = Number(e.target.value);
        if (e.target.value && v === clampCanvas(v)) onCommit(v);
      }}
      onBlur={finish}
      onKeyDown={(e) => e.key === 'Enter' && finish()}
    />
  );
}

export function PropertiesPanel(p: Props) {
  const { project, split, element } = p;
  const tAll = useT();
  const t = tAll.panel;
  return (
    <aside className="properties">
      {p.multiCount > 1 ? (
        <MultiProperties count={p.multiCount} onAlign={p.onAlign} onDuplicate={p.onDuplicateMany} onRemove={p.onRemoveMany} />
      ) : element ? (
        <ElementProperties
          key={element.id}
          el={element}
          onChange={(patch) => p.onElementChange(element.id, patch)}
          onProp={(k, v) => p.onElementProp(element.id, k, v)}
          onDuplicate={() => p.onDuplicate(element.id)}
          onReorder={(w) => p.onReorder(element.id, w)}
          onRemove={() => p.onRemoveElement(element.id)}
          nextCallout={Math.max(0, ...project.elements.map((e) => e.callout ?? 0)) + 1}
        />
      ) : split ? (
        <>
          <p className="panel-title">{t.gap}</p>
          <label className="prop">
            <span>{t.cutAt}</span>
            <input value={split.y} readOnly />
          </label>
          <label className="prop">
            <span>{t.heightPx}</span>
            <input
              type="number"
              data-testid="gap-height"
              min={4}
              step={4}
              value={split.height}
              onChange={(e) => p.onResizeSplit(split.id, Number(e.target.value) || 4)}
            />
          </label>
          <label className="prop">
            <span>{t.fill}</span>
            <select
              value={split.fill.mode}
              onChange={(e) =>
                p.onFill(
                  split.id,
                  e.target.value === 'row' ? { mode: 'row', srcY: p.quietRow(split.y) } : { mode: 'color', color: p.sampleColor(split.y) },
                )
              }
            >
              <option value="row">{t.fillRow}</option>
              <option value="color">{t.fillColor}</option>
            </select>
          </label>
          {split.fill.mode === 'row' && (
            <label className="prop">
              <span>{t.sourceRow}</span>
              <input
                type="number"
                min={0}
                max={p.imageHeight - 1}
                value={split.fill.srcY ?? split.y - 1}
                onChange={(e) =>
                  p.onFill(split.id, {
                    mode: 'row',
                    srcY: Math.min(p.imageHeight - 1, Math.max(0, Number(e.target.value) || 0)),
                  })
                }
              />
            </label>
          )}
          {split.fill.mode === 'color' && (
            <label className="prop">
              <span>{t.color}</span>
              <input
                type="color"
                value={split.fill.color}
                onChange={(e) => p.onFill(split.id, { mode: 'color', color: e.target.value })}
              />
            </label>
          )}
          <button className="danger" onClick={() => p.onRemoveSplit(split.id)}>
            {t.removeGap}
          </button>
          <p className="hint">{t.gapHint}</p>
        </>
      ) : (
        <>
          <p className="panel-title">{t.mockup}</p>
          {project.background ? (
            <>
              {isBlankBg(project.background) ? (
                <>
                  <div className="prop-grid">
                    <label className="prop">
                      <span>{tAll.blank.width}</span>
                      <CanvasSizeInput testId="canvas-w" value={project.background.width} onCommit={(width) => p.onResizeCanvas({ width })} />
                    </label>
                    <label className="prop">
                      <span>{tAll.blank.height}</span>
                      <CanvasSizeInput testId="canvas-h" value={project.background.height} onCommit={(height) => p.onResizeCanvas({ height })} />
                    </label>
                  </div>
                  <label className="prop">
                    <span>{t.bgColor}</span>
                    <span className="color-row">
                      <input type="color" data-testid="canvas-color" value={project.background.color} onChange={(e) => p.onCanvasColor(e.target.value)} />
                      <button type="button" className="plain" onClick={() => p.onCanvasColor(PAGE_BG)}>
                        {t.pageColor}
                      </button>
                      <button type="button" className="plain" onClick={() => p.onCanvasColor('#ffffff')}>
                        {t.white}
                      </button>
                    </span>
                  </label>
                </>
              ) : (
                <label className="prop">
                  <span>{t.image}</span>
                  <input value={`${project.background.width} × ${project.background.height} px`} readOnly />
                </label>
              )}
              <label className="prop">
                <span>{t.scale}</span>
                <select value={project.scale} onChange={(e) => p.onScale(Number(e.target.value))}>
                  {SCALES.map((s) => (
                    <option key={s} value={s}>
                      {s * 100} %
                    </option>
                  ))}
                </select>
                {p.scaleSource && p.scaleSource !== 'manual' && (
                  <span className={'prop-hint' + (isGuess(p.scaleSource) ? ' warn' : '')}>{scaleSourceText(tAll, p.scaleSource)}</span>
                )}
                {project.elements.length > 0 && (
                  <span className="prop-hint">{t.scaleChanged}</span>
                )}
              </label>
              <label className="prop">
                <span>{t.accent}</span>
                <input type="color" value={project.theme.accent} onChange={(e) => p.onAccent(e.target.value)} />
              </label>
              <p className="hint">
                {isBlankBg(project.background) ? t.blankHint(tAll.toolbar.insertGap) : t.startHint(tAll.toolbar.insertGap)}
              </p>
            </>
          ) : (
            <p className="hint">{t.noImage}</p>
          )}
        </>
      )}
      {!p.autosaveOk && (
        <p className="warn">{t.autosaveFailed}</p>
      )}
    </aside>
  );
}
