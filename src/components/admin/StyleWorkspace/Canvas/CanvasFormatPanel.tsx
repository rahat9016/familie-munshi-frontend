"use client";

import { cn } from "@/src/lib/utils";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalSpaceAround,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalSpaceAround,
  ArrowDownToLine,
  ArrowUpToLine,
  Bold,
  ChevronDown,
  ChevronUp,
  Copy,
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  ImageUp,
  Italic,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  Minus,
  RotateCcw,
  RotateCw,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
  Undo2,
} from "lucide-react";
import { CanvasDash, CanvasParagraph } from "@/src/types/styleWorkspace";
import { ReactNode, useRef, useState } from "react";
import ColorPalette from "./ColorPalette";
import { AlignMode, ArrangeMode, CanvasFormatPanelProps } from "./types";
import { FONT_FAMILIES, FONT_SIZES, STROKE_WIDTHS } from "./utils/canvasDoc";
import { FONT_WEIGHTS, PARAGRAPHS, safeLink, weightOf } from "./utils/textLayout";

const Group = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="border-b border-light-dark py-3">
    <h4 className="mb-2 text-xs font-bold text-secondary">{title}</h4>
    {children}
  </div>
);

const Icon = ({
  title,
  onClick,
  active,
  disabled,
  children,
}: {
  title: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    disabled={disabled}
    onClick={onClick}
    className={cn(
      "inline-flex size-7 items-center justify-center rounded text-secondary disabled:opacity-30",
      active ? "bg-sky-100 text-sky-700" : "hover:bg-light"
    )}
  >
    {children}
  </button>
);

const CROP_RATIOS = [
  { label: "1 : 1", value: 1 },
  { label: "4 : 3", value: 4 / 3 },
  { label: "3 : 4", value: 3 / 4 },
  { label: "16 : 9", value: 16 / 9 },
];

const DASHES: { value: CanvasDash; label: string }[] = [
  { value: "solid", label: "Solid ────" },
  { value: "dashed", label: "Dashed ─ ─ ─" },
  { value: "dotted", label: "Dotted ·····" },
  { value: "dashdot", label: "Dash-dot ─ · ─" },
];

/** Number box that applies on Enter / blur. Mount with a key of its value. */
const SizeInput = ({ label, value, onCommit }: { label: string; value: number; onCommit: (v: number) => void }) => {
  const [draft, setDraft] = useState(String(Math.round(value)));
  return (
    <label className="flex items-center gap-1">
      {label}
      <input
        type="number"
        min={6}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        onBlur={() => {
          const v = Number(draft);
          if (v >= 6 && v !== Math.round(value)) onCommit(v);
        }}
        className="h-7 w-16 rounded border border-light-dark px-1"
      />
    </label>
  );
};

const LinkInput = ({ value, onCommit }: { value: string; onCommit: (v: string) => void }) => {
  const [draft, setDraft] = useState(value);
  return (
    <input
      value={draft}
      placeholder="https://…"
      aria-label="Link"
      onChange={(e) => setDraft(e.target.value)}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      onBlur={() => {
        const url = safeLink(draft);
        setDraft(url);
        if (url !== value) onCommit(url);
      }}
      className="h-7 w-full min-w-0 rounded border border-light-dark px-1"
    />
  );
};

const SELECT = "h-7 rounded border border-light-dark bg-white px-1 text-xs";

/** Right panel shown while elements are selected . */
export default function CanvasFormatPanel({
  selected,
  onChange,
  onAlign,
  onArrange,
  onCrop,
  onCropRatio,
  onFit,
  onReplaceImage,
  onResetImage,
}: CanvasFormatPanelProps) {
  const first = selected[0];
  const hasText = selected.some((e) => e.kind === "text" || e.kind === "callout");
  const align = (mode: AlignMode) => () => onAlign(mode);
  const arrange = (mode: ArrangeMode) => () => onArrange(mode);
  const many = selected.length >= 3;
  const fileRef = useRef<HTMLInputElement>(null);
  const isImage = selected.length === 1 && first.kind === "image";
  const dash = first.dash ?? "solid";

  return (
    <div className="px-3 text-xs">
      <p className="pt-3 text-[11px] text-secondary-gary">
        {selected.length} selected · Shift/Ctrl+click or drag a box to add more
      </p>
      {isImage && (
        <Group title="Image options">
          <div className="flex gap-1">
            <button type="button" onClick={onCrop} className={cn(SELECT, "inline-flex items-center gap-1 px-2 hover:border-sky-500")}>
              <Crop className="size-3.5" /> Crop
            </button>
            <select
              aria-label="Crop options"
              value=""
              onChange={(e) => onCropRatio(e.target.value === "none" ? null : Number(e.target.value))}
              className={cn(SELECT, "min-w-0 flex-1")}
            >
              <option value="" disabled>
                Crop to shape…
              </option>
              {CROP_RATIOS.map((r) => (
                <option key={r.label} value={r.value}>{r.label}</option>
              ))}
              <option value="none">Remove crop</option>
            </select>
          </div>
          <label className="mt-2 flex items-center gap-2">
            Fit
            <select
              value={first.fit ?? "contain"}
              onChange={(e) => onFit(e.target.value as "contain" | "cover" | "fill")}
              className={SELECT}
            >
              <option value="contain">Keep proportions</option>
              <option value="cover">Fill the box</option>
              <option value="fill">Stretch</option>
            </select>
          </label>
          <div className="mt-2 flex gap-2">
            <SizeInput key={`w-${first.id}-${first.w}`} label="W" value={first.w} onCommit={(w) => onChange({ w, h: (first.h * w) / first.w })} />
            <SizeInput key={`h-${first.id}-${first.h}`} label="H" value={first.h} onCommit={(h) => onChange({ h, w: (first.w * h) / first.h })} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            <button type="button" onClick={() => fileRef.current?.click()} className={cn(SELECT, "inline-flex items-center gap-1 px-2 hover:border-sky-500")}>
              <ImageUp className="size-3.5" /> Replace image
            </button>
            <button type="button" onClick={onResetImage} className={cn(SELECT, "inline-flex items-center gap-1 px-2 hover:border-sky-500")}>
              <Undo2 className="size-3.5" /> Reset Image
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              onReplaceImage(e.target.files);
              e.target.value = "";
            }}
          />
          <p className="mt-2 text-[11px] text-secondary-gary">Double-click the image to crop it.</p>
        </Group>
      )}

      <Group title="Align & Distribute">
        <div className="flex flex-wrap gap-0.5">
          <Icon title="Align left" onClick={align("left")}><AlignStartVertical className="size-4" /></Icon>
          <Icon title="Align center" onClick={align("center")}><AlignCenterVertical className="size-4" /></Icon>
          <Icon title="Align right" onClick={align("right")}><AlignEndVertical className="size-4" /></Icon>
          <Icon title="Align top" onClick={align("top")}><AlignStartHorizontal className="size-4" /></Icon>
          <Icon title="Align middle" onClick={align("middle")}><AlignCenterHorizontal className="size-4" /></Icon>
          <Icon title="Align bottom" onClick={align("bottom")}><AlignEndHorizontal className="size-4" /></Icon>
          <Icon title="Distribute horizontally" disabled={!many} onClick={align("distributeH")}><AlignHorizontalSpaceAround className="size-4" /></Icon>
          <Icon title="Distribute vertically" disabled={!many} onClick={align("distributeV")}><AlignVerticalSpaceAround className="size-4" /></Icon>
        </div>
        <p className="mt-1 text-[11px] text-secondary-gary">
          {selected.length > 1 ? "Aligns to the selection." : "Aligns to the page."}
        </p>
      </Group>

      <Group title="Transform & Arrange">
        <div className="flex flex-wrap gap-0.5">
          <Icon title="Bring to front" onClick={arrange("front")}><ArrowUpToLine className="size-4" /></Icon>
          <Icon title="Bring forward" onClick={arrange("forward")}><ChevronUp className="size-4" /></Icon>
          <Icon title="Send backward" onClick={arrange("backward")}><ChevronDown className="size-4" /></Icon>
          <Icon title="Send to back" onClick={arrange("back")}><ArrowDownToLine className="size-4" /></Icon>
          <Icon title="Rotate left 15°" onClick={arrange("rotateLeft")}><RotateCcw className="size-4" /></Icon>
          <Icon title="Rotate right 15°" onClick={arrange("rotateRight")}><RotateCw className="size-4" /></Icon>
          <Icon title="Flip horizontal" active={!!first.flipH} onClick={arrange("flipH")}><FlipHorizontal2 className="size-4" /></Icon>
          <Icon title="Flip vertical" active={!!first.flipV} onClick={arrange("flipV")}><FlipVertical2 className="size-4" /></Icon>
          <Icon title="Duplicate" onClick={arrange("duplicate")}><Copy className="size-4" /></Icon>
        </div>
      </Group>

      <Group title="Borders & Fills">
        <div className="grid grid-cols-[5.5rem_1fr] items-center gap-y-2">
          <span>Fill color</span>
          <span><ColorPalette label="Fill color" value={first.fill} onPick={(fill) => onChange({ fill })} allowNone /></span>
          <span>{isImage ? "Border color" : "Line color"}</span>
          <span><ColorPalette label="Line color" value={first.stroke} onPick={(stroke) => onChange({ stroke })} allowNone /></span>
          <span>Line width</span>
          <select aria-label="Line width" value={first.strokeWidth} onChange={(e) => onChange({ strokeWidth: Number(e.target.value) })} className={SELECT}>
            {STROKE_WIDTHS.map((w) => (
              <option key={w} value={w}>{w}px</option>
            ))}
          </select>
          <span>Line style</span>
          <select aria-label="Line style" value={dash} onChange={(e) => onChange({ dash: e.target.value as CanvasDash })} className={SELECT}>
            {DASHES.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
      </Group>

      {hasText && (
        <Group title="Text Format">
          <div className="grid grid-cols-[5.5rem_1fr] items-center gap-y-2">
            <span>Font Family</span>
            <select value={first.fontFamily ?? "Arial"} onChange={(e) => onChange({ fontFamily: e.target.value })} className={SELECT}>
              {FONT_FAMILIES.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            <span>Font Weight</span>
            <select
              aria-label="Font weight"
              value={weightOf(first)}
              onChange={(e) => {
                const fontWeight = Number(e.target.value);
                onChange({ fontWeight, bold: fontWeight >= 600 });
              }}
              className={SELECT}
            >
              {FONT_WEIGHTS.map((w) => (
                <option key={w.value} value={w.value}>{w.label}</option>
              ))}
            </select>
            <span>Paragraph</span>
            <select
              aria-label="Paragraph format"
              value={first.paragraph ?? "normal"}
              onChange={(e) => {
                const paragraph = e.target.value as CanvasParagraph;
                const { fontSize, fontWeight } = PARAGRAPHS[paragraph];
                onChange({ paragraph, fontSize, fontWeight, bold: fontWeight >= 600 });
              }}
              className={SELECT}
            >
              {Object.entries(PARAGRAPHS).map(([key, v]) => (
                <option key={key} value={key}>{v.label}</option>
              ))}
            </select>
            <span>Font Size</span>
            <select value={first.fontSize ?? 14} onChange={(e) => onChange({ fontSize: Number(e.target.value) })} className={SELECT}>
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}px</option>
              ))}
            </select>
            <span>Alignment</span>
            <div className="flex gap-0.5">
              <Icon title="Left" active={first.textAlign === "left"} onClick={() => onChange({ textAlign: "left" })}><TextAlignStart className="size-4" /></Icon>
              <Icon title="Center" active={first.textAlign === "center"} onClick={() => onChange({ textAlign: "center" })}><TextAlignCenter className="size-4" /></Icon>
              <Icon title="Right" active={first.textAlign === "right"} onClick={() => onChange({ textAlign: "right" })}><TextAlignEnd className="size-4" /></Icon>
            </div>
            <span>Vertical</span>
            <div className="flex gap-0.5">
              <Icon title="Top" active={(first.verticalAlign ?? "top") === "top"} onClick={() => onChange({ verticalAlign: "top" })}><ArrowUpToLine className="size-4" /></Icon>
              <Icon title="Middle" active={first.verticalAlign === "middle"} onClick={() => onChange({ verticalAlign: "middle" })}><AlignCenterHorizontal className="size-4" /></Icon>
              <Icon title="Bottom" active={first.verticalAlign === "bottom"} onClick={() => onChange({ verticalAlign: "bottom" })}><ArrowDownToLine className="size-4" /></Icon>
            </div>
            <label htmlFor="canvas-auto-size">Auto-size</label>
            <input id="canvas-auto-size" type="checkbox" checked={!!first.autoSize} onChange={(e) => onChange({ autoSize: e.target.checked })} className="size-4" />
            <span>Style</span>
            <div className="flex gap-0.5">
              <Icon title="Bold" active={weightOf(first) >= 600} onClick={() => onChange(weightOf(first) >= 600 ? { bold: false, fontWeight: 400 } : { bold: true, fontWeight: 700 })}><Bold className="size-4" /></Icon>
              <Icon title="Italic" active={!!first.italic} onClick={() => onChange({ italic: !first.italic })}><Italic className="size-4" /></Icon>
              <Icon title="Underline" active={!!first.underline} onClick={() => onChange({ underline: !first.underline })}><Underline className="size-4" /></Icon>
              <Icon title="Strikethrough" active={!!first.strike} onClick={() => onChange({ strike: !first.strike })}><Strikethrough className="size-4" /></Icon>
            </div>
            <span>Color</span>
            <span><ColorPalette label="Text color" value={first.color ?? "#1F2A44"} onPick={(color) => onChange({ color })} /></span>
            <span>List Type</span>
            <div className="flex gap-0.5">
              <Icon title="No list" active={!first.listType || first.listType === "none"} onClick={() => onChange({ listType: "none" })}><Minus className="size-4" /></Icon>
              <Icon title="Bullet list" active={first.listType === "bullet"} onClick={() => onChange({ listType: "bullet" })}><List className="size-4" /></Icon>
              <Icon title="Numbered list" active={first.listType === "ordered"} onClick={() => onChange({ listType: "ordered" })}><ListOrdered className="size-4" /></Icon>
            </div>
            <span>Indentation</span>
            <div className="flex gap-0.5">
              <Icon title="Decrease indent" disabled={!first.indent} onClick={() => onChange({ indent: Math.max(0, (first.indent ?? 0) - 1) })}><ListIndentDecrease className="size-4" /></Icon>
              <Icon title="Increase indent" onClick={() => onChange({ indent: Math.min(8, (first.indent ?? 0) + 1) })}><ListIndentIncrease className="size-4" /></Icon>
            </div>
            <span>Link</span>
            <LinkInput key={`${first.id}-${first.link ?? ""}`} value={first.link ?? ""} onCommit={(link) => onChange({ link: link || undefined })} />
          </div>
          <p className="mt-2 text-[11px] text-secondary-gary">Double-click a text box to edit its text.</p>
        </Group>
      )}
    </div>
  );
}
