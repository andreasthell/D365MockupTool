import type { MockElement, Project, Split, SplitFill } from './model/types';
import { ElementProperties } from './ElementProperties';

type Props = {
  project: Project;
  split: Split | null;
  element: MockElement | null;
  onElementChange: (id: string, patch: Partial<MockElement>) => void;
  onElementProp: (id: string, key: string, value: unknown) => void;
  onDuplicate: (id: string) => void;
  onReorder: (id: string, where: 'front' | 'back') => void;
  onRemoveElement: (id: string) => void;
  onAccent: (c: string) => void;
  scaleSource: 'dpi' | 'topbar' | 'screen' | 'manual' | null;
  autosaveOk: boolean;
  onScale: (s: number) => void;
  onResizeSplit: (id: string, h: number) => void;
  onFill: (id: string, fill: SplitFill) => void;
  sampleColor: (y: number) => string;
  quietRow: (y: number) => number;
  imageHeight: number;
  onRemoveSplit: (id: string) => void;
};

const SCALES = [1, 1.25, 1.5, 1.75, 2];

export function PropertiesPanel(p: Props) {
  const { project, split, element } = p;
  return (
    <aside className="properties">
      {element ? (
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
          <p className="panel-title">Glapp</p>
          <label className="prop">
            <span>Snitt vid bildrad</span>
            <input value={split.y} readOnly />
          </label>
          <label className="prop">
            <span>Höjd (px)</span>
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
            <span>Fyllning</span>
            <select
              value={split.fill.mode}
              onChange={(e) =>
                p.onFill(
                  split.id,
                  e.target.value === 'row' ? { mode: 'row', srcY: p.quietRow(split.y) } : { mode: 'color', color: p.sampleColor(split.y) },
                )
              }
            >
              <option value="row">Sträck ut en bildrad</option>
              <option value="color">Enfärgad</option>
            </select>
          </label>
          {split.fill.mode === 'row' && (
            <label className="prop">
              <span>Källrad (bildrad som sträcks ut)</span>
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
              <span>Färg</span>
              <input
                type="color"
                value={split.fill.color}
                onChange={(e) => p.onFill(split.id, { mode: 'color', color: e.target.value })}
              />
            </label>
          )}
          <button className="danger" onClick={() => p.onRemoveSplit(split.id)}>
            Ta bort glapp (Del)
          </button>
          <p className="hint">Dra i nederkanten av glappet för att ändra höjden. Element nedanför flyttas med.</p>
        </>
      ) : (
        <>
          <p className="panel-title">Mockup</p>
          {project.background ? (
            <>
              <label className="prop">
                <span>Bild</span>
                <input value={`${project.background.width} × ${project.background.height} px`} readOnly />
              </label>
              <label className="prop">
                <span>Skalning (Windows)</span>
                <select value={project.scale} onChange={(e) => p.onScale(Number(e.target.value))}>
                  {SCALES.map((s) => (
                    <option key={s} value={s}>
                      {s * 100} %
                    </option>
                  ))}
                </select>
                {p.scaleSource && p.scaleSource !== 'manual' && (
                  <span className={'prop-hint' + (p.scaleSource === 'screen' ? ' warn' : '')}>
                    {p.scaleSource === 'dpi' && 'Avläst från bildens DPI.'}
                    {p.scaleSource === 'topbar' && 'Avläst från höjden på D365:s topprad.'}
                    {p.scaleSource === 'screen' &&
                      'Antagen från din skärms skalning – kontrollera att en ny komponent blir lika stor som motsvarande i bilden.'}
                  </span>
                )}
                {project.elements.length > 0 && (
                  <span className="prop-hint">Ändrad skalning påverkar nya komponenters storlek och alla komponenters text och mått.</span>
                )}
              </label>
              <label className="prop">
                <span>Temafärg (accent)</span>
                <input type="color" value={project.theme.accent} onChange={(e) => p.onAccent(e.target.value)} />
              </label>
              <p className="hint">
                Välj <strong>Infoga glapp</strong> (G) och klicka i bilden där det nya innehållet ska in. Dra sedan in komponenter från paletten.
              </p>
            </>
          ) : (
            <p className="hint">Klistra in eller öppna en skärmdump för att börja.</p>
          )}
        </>
      )}
      {!p.autosaveOk && (
        <p className="warn">Autosparning misslyckades – bilden är troligen för stor för webbläsarens lagring.</p>
      )}
    </aside>
  );
}
