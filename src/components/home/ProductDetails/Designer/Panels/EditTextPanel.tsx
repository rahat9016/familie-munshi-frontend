"use client";

import { AlignCenter, AlignLeft, AlignRight, Minus, Plus } from "lucide-react";
import { ProductDesigner } from "../hooks/useProductDesigner";
import { DesignText, TextAlign, TextShape } from "../types";
import { FONTS, fromInches, toInches } from "../utils/designElements";
import { ColorPick, CommonTools, NumberBox, PanelFooter, PanelShell, RotationRow, Row, ToolButton, UndoRedo } from "./PanelControls";

const SHAPES: { value: TextShape; label: string }[] = [
  { value: "straight", label: "Straight" },
  { value: "arch", label: "Arch" },
  { value: "bridge", label: "Bridge" },
];
const ALIGN: { value: TextAlign; icon: typeof AlignLeft }[] = [
  { value: "left", icon: AlignLeft },
  { value: "center", icon: AlignCenter },
  { value: "right", icon: AlignRight },
];
const SELECT = "h-8 rounded-md border border-gray-300 bg-white px-2 text-xs text-secondary outline-none";

/** Edit Text: words, font, colour, outline, shape, size (client p.10). */
export default function EditTextPanel({ el, designer, onChangeProduct }: { el: DesignText; designer: ProductDesigner; onChangeProduct: () => void }) {
  const set = (change: Partial<DesignText>, merge = false) => designer.patch(el.id, change, merge);
  const inches = toInches(el.size);
  return (
    <PanelShell title="Edit Text" onClose={() => designer.setPanel(null)} footer={<PanelFooter designer={designer} onChangeProduct={onChangeProduct} />}>
      <div className="py-3">
        <textarea
          aria-label="Text"
          value={el.text}
          rows={el.text.includes("\n") ? 2 : 1}
          onFocus={() => set({ text: el.text })}
          onChange={(e) => set({ text: e.target.value }, true)}
          className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-center text-sm text-secondary outline-none focus:border-primary"
        />
      </div>
      <Row label="Change Font">
        <select aria-label="Font" value={el.font} onChange={(e) => set({ font: e.target.value })} className={SELECT} style={{ fontFamily: el.font }}>
          {FONTS.map((f) => (
            <option key={f} value={f} style={{ fontFamily: f }}>
              {f}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Edit Color">
        <ColorPick label="Text colour" value={el.color} onChange={(color) => set({ color })} />
      </Row>
      <RotationRow el={el} designer={designer} />
      <Row label="Outline">
        <select
          aria-label="Outline"
          value={el.outline ? "on" : ""}
          onChange={(e) => set(e.target.value ? { outline: "#FFFFFF", outlineWidth: 0.003 } : { outline: "", outlineWidth: 0 })}
          className={SELECT}
        >
          <option value="">No outline</option>
          <option value="on">Outline</option>
        </select>
        {el.outline && (
          <>
            <ColorPick label="Outline colour" value={el.outline} onChange={(outline) => set({ outline })} />
            <NumberBox label="Outline width" value={Math.round(el.outlineWidth * 1000)} step={1} onChange={(v) => set({ outlineWidth: Math.max(1, Math.min(20, v)) / 1000 })} />
          </>
        )}
      </Row>
      <Row label="Text Shape">
        <select aria-label="Text shape" value={el.shape} onChange={(e) => set({ shape: e.target.value as TextShape })} className={SELECT}>
          {SHAPES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Text Size">
        <button type="button" aria-label="Smaller text" onClick={() => set({ size: fromInches(Math.max(0.2, inches - 0.25)) })} className="text-gray-500 hover:text-secondary">
          <Minus size={16} />
        </button>
        <NumberBox label="Text size in inches" unit="in" value={inches} onChange={(v) => v > 0 && set({ size: fromInches(v) })} />
        <button type="button" aria-label="Bigger text" onClick={() => set({ size: fromInches(inches + 0.25) })} className="text-gray-500 hover:text-secondary">
          <Plus size={16} />
        </button>
      </Row>
      <div className="flex items-start justify-between gap-2 py-3">
        <div className="flex flex-wrap items-start gap-3">
          <CommonTools el={el} designer={designer} />
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex gap-1">
              {ALIGN.map(({ value, icon: Icon }) => (
                <ToolButton key={value} label={`Align ${value}`} active={el.align === value} onClick={() => set({ align: value })}>
                  <Icon size={15} />
                </ToolButton>
              ))}
            </div>
            <span className="text-[10px] text-gray-500">Text Alignment</span>
          </div>
        </div>
        <UndoRedo designer={designer} />
      </div>
    </PanelShell>
  );
}
