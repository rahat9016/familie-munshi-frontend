import { CanvasShapeKind } from "@/src/types/styleWorkspace";

const polygon = (sides: number, w: number, h: number, inner?: number) => {
  const pts: string[] = [];
  const count = inner ? sides * 2 : sides;
  for (let i = 0; i < count; i++) {
    const r = inner && i % 2 === 1 ? inner : 1;
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / count;
    pts.push(`${(w / 2) * (1 + r * Math.cos(a))},${(h / 2) * (1 + r * Math.sin(a))}`);
  }
  return `M${pts.join(" L")} Z`;
};

/** SVG path for a shape inside a w × h box (origin top-left). */
export const shapePath = (kind: CanvasShapeKind, w: number, h: number): string => {
  switch (kind) {
    case "rect":
      return `M0 0 H${w} V${h} H0 Z`;
    case "roundRect": {
      const r = Math.min(w, h) * 0.18;
      return `M${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h - r} Q${w} ${h} ${w - r} ${h} H${r} Q0 ${h} 0 ${h - r} V${r} Q0 0 ${r} 0 Z`;
    }
    case "ellipse":
      return `M0 ${h / 2} A${w / 2} ${h / 2} 0 1 0 ${w} ${h / 2} A${w / 2} ${h / 2} 0 1 0 0 ${h / 2} Z`;
    case "triangle":
      return `M${w / 2} 0 L${w} ${h} L0 ${h} Z`;
    case "pentagon":
      return polygon(5, w, h);
    case "star":
      return polygon(5, w, h, 0.45);
    case "callout":
      return `M0 0 H${w} V${h * 0.75} H${w * 0.38} L${w * 0.16} ${h} L${w * 0.22} ${h * 0.75} H0 Z`;
    case "blockArrow":
      return `M0 ${h * 0.3} H${w * 0.62} V0 L${w} ${h / 2} L${w * 0.62} ${h} V${h * 0.7} H0 Z`;
    case "check":
      return `M0 ${h * 0.55} L${w * 0.38} ${h} L${w} 0`;
    case "cross":
      return `M0 0 L${w} ${h} M${w} 0 L0 ${h}`;
  }
};

/** Shapes drawn as open strokes (no fill). */
export const OPEN_SHAPES: CanvasShapeKind[] = ["check", "cross"];

export const SHAPE_KINDS: { kind: CanvasShapeKind; label: string }[] = [
  { kind: "rect", label: "Rectangle" },
  { kind: "roundRect", label: "Rounded rectangle" },
  { kind: "ellipse", label: "Ellipse" },
  { kind: "triangle", label: "Triangle" },
  { kind: "pentagon", label: "Pentagon" },
  { kind: "blockArrow", label: "Block arrow" },
  { kind: "callout", label: "Callout" },
  { kind: "check", label: "Check mark" },
  { kind: "cross", label: "Cross" },
  { kind: "star", label: "Star" },
];
