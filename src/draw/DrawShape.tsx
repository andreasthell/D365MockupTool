import type { D365Props } from '../d365/props';
import { num, str } from '../d365/props';
import { arrowHead } from './model';

/** Ritad form: rektangel, ellips, linje, pil eller frihand. Mått i canvas-pixlar. */
export function DrawShape({ props, w, h }: D365Props) {
  const kind = str(props, 'kind', 'rect');
  const color = str(props, 'color', '#d13438');
  const sw = Math.max(1, num(props, 'width', 4));
  const fillMode = str(props, 'fill', 'none');
  const fill = fillMode === 'solid' ? color : fillMode === 'tint' ? color : 'none';
  const fillOpacity = fillMode === 'tint' ? 0.2 : 1;
  const flat = Array.isArray(props.points) ? (props.points as number[]) : [];
  const pts: [number, number][] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) pts.push([flat[i] * w, flat[i + 1] * h]);
  const common = { stroke: color, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

  let body: React.ReactNode = null;
  if (kind === 'rect') {
    body = <rect x={sw / 2} y={sw / 2} width={Math.max(0, w - sw)} height={Math.max(0, h - sw)} rx={2} fill={fill} fillOpacity={fillOpacity} {...common} />;
  } else if (kind === 'ellipse') {
    body = <ellipse cx={w / 2} cy={h / 2} rx={Math.max(0, (w - sw) / 2)} ry={Math.max(0, (h - sw) / 2)} fill={fill} fillOpacity={fillOpacity} {...common} />;
  } else if (pts.length >= 2) {
    if (kind === 'arrow') {
      const [ax, ay] = pts[0];
      const [bx, by] = pts[pts.length - 1];
      const len = Math.hypot(bx - ax, by - ay) || 1;
      const ux = (bx - ax) / len;
      const uy = (by - ay) / len;
      const hl = Math.min(arrowHead(sw), len);
      const hw = hl * 0.55;
      // linjen slutar vid spetsens bas så att den inte sticker ut genom spetsen
      const cx = bx - ux * hl * 0.8;
      const cy = by - uy * hl * 0.8;
      body = (
        <>
          <line x1={ax} y1={ay} x2={cx} y2={cy} {...common} />
          <polygon
            points={`${bx},${by} ${bx - ux * hl - uy * hw},${by - uy * hl + ux * hw} ${bx - ux * hl + uy * hw},${by - uy * hl - ux * hw}`}
            fill={color}
            stroke={color}
            strokeWidth={1}
            strokeLinejoin="round"
          />
        </>
      );
    } else {
      body = <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" {...common} />;
    }
  }
  return (
    <svg className="draw-shape" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
      {body}
    </svg>
  );
}
