import { useEffect, useRef } from 'react';
import type { Split } from '../model/types';
import { useT } from '../i18n';

type Props = {
  split: Split;
  img: HTMLImageElement | null;
  top: number;
  width: number;
  zoom: number;
  selected: boolean;
  interactive: boolean;
  onSelect: () => void;
  onResize: (height: number) => void;
};

/**
 * Ett infogat glapp. I läget 'row' sträcks en bildrad (srcY) ut över hela glappet,
 * så att kortkanter, ramar och scrollbar fortsätter obrutet.
 */
export function SplitGap({ split, img, top, width, zoom, selected, interactive, onSelect, onResize }: Props) {
  const t = useT();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img || split.fill.mode !== 'row') return;
    c.width = width;
    c.height = Math.max(1, split.height);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const srcY = split.fill.srcY ?? Math.max(0, split.y - 1);
    ctx.drawImage(img, 0, srcY, width, 1, 0, 0, width, c.height);
  }, [img, split.y, split.height, split.fill, width]);

  const startResize = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    (document.activeElement as HTMLElement | null)?.blur?.();
    onSelect();
    const startY = e.clientY;
    const startH = split.height;
    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => onResize(startH + (ev.clientY - startY) / zoom);
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
  };

  return (
    <div
      className={'split-gap' + (selected ? ' selected' : '') + (interactive ? '' : ' passive')}
      data-testid="split-gap"
      style={{
        top,
        height: split.height,
        width,
        background: split.fill.mode === 'color' ? split.fill.color : undefined,
      }}
      onMouseDown={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {split.fill.mode === 'row' && <canvas ref={canvasRef} />}
      {interactive && (
        <div className="split-handle" data-testid="split-handle" onPointerDown={startResize} title={t.canvas.resizeGap}>
          <span style={{ transform: `scale(${1 / zoom})` }} />
        </div>
      )}
    </div>
  );
}
