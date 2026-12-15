import { ICanvasElement } from "@/src/types/styleWorkspace";
import { FramePoint, centerOf, framePosition, isLine } from "./utils/geometry";

export const RESIZE_HANDLES: Record<string, FramePoint> = {
  nw: { hx: -1, hy: -1 },
  n: { hx: 0, hy: -1 },
  ne: { hx: 1, hy: -1 },
  e: { hx: 1, hy: 0 },
  se: { hx: 1, hy: 1 },
  s: { hx: 0, hy: 1 },
  sw: { hx: -1, hy: 1 },
  w: { hx: -1, hy: 0 },
};

const CURSORS = ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"];
/** Resize arrow for a handle, turned along with the element. */
const cursorOf = ({ hx, hy }: FramePoint, rotation: number) => {
  const angle = (Math.atan2(hy, hx) * 180) / Math.PI + rotation;
  return CURSORS[((Math.round(angle / 45) % 4) + 4) % 4];
};

const ROTATE_GAP = 26;
const ROTATE_SIDES: FramePoint[] = [RESIZE_HANDLES.n, RESIZE_HANDLES.s, RESIZE_HANDLES.e, RESIZE_HANDLES.w];

/** Side for the rotate handle: the first one that is still on the page. */
export const rotateSide = (el: ICanvasElement, paper: { w: number; h: number }, zoom: number) => {
  const unit = 100 / zoom;
  return ROTATE_SIDES.find((side) => {
    const p = framePosition(el, side, ROTATE_GAP * unit);
    const edge = 8 * unit;
    return p.x > edge && p.y > edge && p.x < paper.w - edge && p.y < paper.h - edge;
  });
};

interface CanvasSelectionProps {
  el: ICanvasElement;
  paper: { w: number; h: number };
  zoom: number;
  /** Only a single selected element can be resized and rotated. */
  handles: boolean;
  /** Set while rotating: the handle keeps its side until the mouse is released. */
  turning?: { side?: FramePoint };
}

/** Frame around a selected element, with its resize handles and rotate handle. */
export default function CanvasSelection({ el, paper, zoom, handles, turning }: CanvasSelectionProps) {
  const unit = 100 / zoom;
  const c = centerOf(el);
  const at = ({ hx, hy }: FramePoint, gap = 0) => ({
    x: c.x + hx * (el.w / 2 + gap),
    y: c.y + hy * (el.h / 2 + gap),
  });
  const size = 9 * unit;

  const shown = Object.entries(RESIZE_HANDLES).filter(([key, { hx, hy }]) => {
    if (isLine(el)) return el.flipY ? key === "sw" || key === "ne" : key === "nw" || key === "se";
    // Small elements only have room for the corners.
    if (!hx) return el.w > 34 * unit;
    if (!hy) return el.h > 34 * unit;
    return true;
  });

  const side = turning ? turning.side : rotateSide(el, paper, zoom);
  // Filling the whole page: the handle goes inside.
  const from = at(side ?? RESIZE_HANDLES.n, side ? 0 : -4 * unit);
  const knob = at(side ?? RESIZE_HANDLES.n, (side ? 1 : -1) * ROTATE_GAP * unit);

  return (
    <>
      <g transform={`rotate(${el.rotation} ${c.x} ${c.y})`}>
        <rect
          x={el.x}
          y={el.y}
          width={el.w}
          height={el.h}
          fill="none"
          stroke="#0284C7"
          strokeDasharray={handles ? undefined : `${4 * unit} ${3 * unit}`}
          strokeWidth={unit}
          pointerEvents="none"
        />
        {handles && (
          <>
            <line x1={from.x} y1={from.y} x2={knob.x} y2={knob.y} stroke="#0284C7" strokeWidth={unit} pointerEvents="none" />
            <g data-rotate style={{ cursor: turning ? "grabbing" : "grab" }}>
              <title>Drag to rotate (hold Shift for steps of 15°)</title>
              <circle cx={knob.x} cy={knob.y} r={11 * unit} fill="transparent" />
              <circle cx={knob.x} cy={knob.y} r={6 * unit} fill="#FFFFFF" stroke="#0284C7" strokeWidth={1.5 * unit} />
            </g>
            {shown.map(([key, point]) => {
              const p = at(point);
              return (
                <rect
                  key={key}
                  data-handle={key}
                  x={p.x - size / 2}
                  y={p.y - size / 2}
                  width={size}
                  height={size}
                  fill="#FFFFFF"
                  stroke="#0284C7"
                  strokeWidth={unit}
                  style={{ cursor: cursorOf(point, el.rotation) }}
                />
              );
            })}
          </>
        )}
      </g>
      {turning && (
        <g pointerEvents="none">
          <rect x={c.x - 22 * unit} y={c.y - 10 * unit} width={44 * unit} height={20 * unit} rx={4 * unit} fill="#0F172A" fillOpacity={0.85} />
          <text x={c.x} y={c.y + 4 * unit} textAnchor="middle" fontSize={11 * unit} fontFamily="Arial" fill="#FFFFFF">
            {Math.round(el.rotation)}°
          </text>
        </g>
      )}
    </>
  );
}
