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
  Italic,
  RotateCcw,
  RotateCw,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignStart,
  Underline,
} from "lucide-react";
import { ReactNode } from "react";
import { AlignMode, ArrangeMode, CanvasFormatPanelProps } from "./types";
import { FONT_FAMILIES, FONT_SIZES, STROKE_WIDTHS, SWATCHES } from "./utils/canvasDoc";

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

const Swatches = ({
  value,
  onPick,
  allowNone,
}: {
  value: string;
  onPick: (c: string) => void;
  allowNone?: boolean;
}) => (
  <div className="flex flex-wrap items-center gap-1">
    {allowNone && (
      <button
        type="button"
        title="None"
        onClick={() => onPick("none")}
        className={cn(
          "size-5 rounded border bg-[linear-gradient(45deg,transparent_45%,#E11D48_45%,#E11D48_55%,transparent_55%)]",
          value === "none" ? "ring-2 ring-sky-500" : "border-light-dark"
        )}
      />
    )}
    {SWATCHES.map((c) => (
      <button
        key={c}
        type="button"
        title={c}
        onClick={() => onPick(c)}
        style={{ background: c }}
        className={cn("size-5 rounded border border-light-dark", value === c && "ring-2 ring-sky-500")}
      />
    ))}
    <input
      type="color"
      aria-label="Custom color"
      value={value.startsWith("#") ? value : "#000000"}
      onChange={(e) => onPick(e.target.value)}
      className="h-5 w-7 cursor-pointer rounded border border-light-dark"
    />
  </div>
);

const SELECT = "h-7 rounded border border-light-dark bg-white px-1 text-xs";

/** Right panel shown while elements are selected (PDF p.20, lower screen). */
export default function CanvasFormatPanel({ selected, onChange, onAlign, onArrange }: CanvasFormatPanelProps) {
  const first = selected[0];
  const hasText = selected.some((e) => e.kind === "text" || e.kind === "callout");
  const align = (mode: AlignMode) => () => onAlign(mode);
  const arrange = (mode: ArrangeMode) => () => onArrange(mode);
  const many = selected.length >= 3;

  return (
    <div className="px-3 text-xs">
      <p className="pt-3 text-[11px] text-secondary-gary">
        {selected.length} selected · Shift+click to add more
      </p>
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
          <Icon title="Duplicate" onClick={arrange("duplicate")}><Copy className="size-4" /></Icon>
        </div>
      </Group>

      <Group title="Borders & Fills">
        <p className="mb-1 text-[11px] text-secondary-gary">Border</p>
        <Swatches value={first.stroke} onPick={(stroke) => onChange({ stroke })} allowNone />
        <label className="mt-2 flex items-center gap-2">
          Width
          <select value={first.strokeWidth} onChange={(e) => onChange({ strokeWidth: Number(e.target.value) })} className={SELECT}>
            {STROKE_WIDTHS.map((w) => (
              <option key={w} value={w}>{w}px</option>
            ))}
          </select>
        </label>
        <p className="mb-1 mt-2 text-[11px] text-secondary-gary">Fill</p>
        <Swatches value={first.fill} onPick={(fill) => onChange({ fill })} allowNone />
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
            <span>Style</span>
            <div className="flex gap-0.5">
              <Icon title="Bold" active={!!first.bold} onClick={() => onChange({ bold: !first.bold })}><Bold className="size-4" /></Icon>
              <Icon title="Italic" active={!!first.italic} onClick={() => onChange({ italic: !first.italic })}><Italic className="size-4" /></Icon>
              <Icon title="Underline" active={!!first.underline} onClick={() => onChange({ underline: !first.underline })}><Underline className="size-4" /></Icon>
              <Icon title="Strikethrough" active={!!first.strike} onClick={() => onChange({ strike: !first.strike })}><Strikethrough className="size-4" /></Icon>
            </div>
            <span>Color</span>
            <Swatches value={first.color ?? "#1F2A44"} onPick={(color) => onChange({ color })} />
          </div>
          <p className="mt-2 text-[11px] text-secondary-gary">Double-click a text box to edit its text.</p>
        </Group>
      )}
    </div>
  );
}
