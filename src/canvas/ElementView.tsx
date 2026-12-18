import type { MockElement } from '../model/types';
import { REGISTRY } from '../d365/registry';
import { drawTextStyle } from '../draw/DrawText';
import { useT } from '../i18n';

type Props = {
  el: MockElement;
  zoom: number;
  selected: boolean;
  /** Storlekshandtag visas bara när exakt ett element är markerat */
  handles: boolean;
  interactive: boolean;
  showMarks: boolean;
  /** Pekare ned på elementet (handle = null) eller på ett storlekshandtag – hanteras av CanvasArea */
  onPointerDownEl: (e: React.PointerEvent, handle: Handle | null) => void;
  /** Ritad text som redigeras direkt i bilden */
  editing?: boolean;
  onStartEdit?: () => void;
  onEditText?: (text: string, h: number) => void;
  onEditDone?: () => void;
};

export const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;
export type Handle = (typeof HANDLES)[number];

/** Ett element på canvasen: rendera D365-komponenten + markering och handtag. Flytt/storlek sköts av CanvasArea. */
export function ElementView(p: Props) {
  const { el, zoom, selected, interactive, showMarks, editing } = p;
  const def = REGISTRY[el.type];
  const t = useT();
  const drag = (e: React.PointerEvent, handle: Handle | null) => {
    if (e.button !== 0 || !interactive) return;
    p.onPointerDownEl(e, handle);
  };

  // Dolda element ritas inte (och exporteras inte); markerat via lagerlistan syns det som en kontur
  if (el.hidden && !selected) return null;

  return (
    <div
      className={'el' + (selected ? ' selected' : '') + (interactive ? '' : ' passive') + (el.hidden ? ' hidden-el' : '') + (editing ? ' editing' : '')}
      data-testid={`el-${el.type}`}
      data-el-id={el.id}
      style={{ left: el.x, top: el.y, width: el.w, height: el.h }}
      onPointerDown={(e) => !editing && drag(e, null)}
      onDoubleClick={() => el.type === 'drawText' && interactive && p.onStartEdit?.()}
    >
      {editing ? (
        <textarea
          className="draw-text-edit"
          data-testid="draw-text-edit"
          autoFocus
          placeholder={t.draw.textPlaceholder}
          style={drawTextStyle(el.props)}
          value={String(el.props.text ?? '')}
          onPointerDown={(e) => e.stopPropagation()}
          onChange={(e) => p.onEditText?.(e.target.value, Math.max(el.h, e.target.scrollHeight))}
          onBlur={() => p.onEditDone?.()}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) {
              e.preventDefault();
              e.stopPropagation();
              e.currentTarget.blur();
            }
          }}
        />
      ) : (
        <def.Component props={el.props} w={el.w} h={el.h} />
      )}
      {showMarks && el.highlight && <span className="mark-frame" />}
      {showMarks && !!el.callout && <span className="mark-callout">{el.callout}</span>}
      {selected && p.handles && interactive && !editing &&
        HANDLES.map((hd) => (
          <span
            key={hd}
            className={`handle h-${hd}`}
            style={{ transform: `scale(${1 / zoom})` }}
            onPointerDown={(e) => drag(e, hd)}
          />
        ))}
    </div>
  );
}
