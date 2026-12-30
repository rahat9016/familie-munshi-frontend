"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { ProductDesigner } from "../hooks/useProductDesigner";
import { DesignText, NamesNumbersSetup } from "../types";
import { COLORS, FONTS, fromInches, toInches } from "../utils/designElements";
import { NumberBox } from "./PanelControls";

const NAME_HEIGHTS = [1, 1.5, 2, 3, 4];
const NUMBER_HEIGHTS = [4, 6, 8, 10, 12];
const SELECT = "h-8 w-full rounded-md border border-gray-300 bg-white px-2 text-xs text-secondary outline-none disabled:opacity-40";

/** Names and Numbers Tools, left of the picture (client p.11–12). */
export default function NamesNumbersPanel({ designer }: { designer: ProductDesigner }) {
  const { names } = designer;
  const [step, setStep] = useState<1 | 2>(1);
  const setup = (change: Partial<NamesNumbersSetup>) => designer.applyNames({ ...names, ...change });
  const line = (role: "name" | "number") => designer.elements.find((e): e is DesignText => e.kind === "text" && e.role === role);

  return (
    <div data-design-panel="Names and Numbers Tools" className="absolute inset-0 z-10 overflow-y-auto rounded-xl border border-gray-200 bg-white p-3 text-xs shadow-sm">
      <div className="relative mb-3 border-b border-gray-200 pb-2 text-center font-semibold text-secondary">
        Names and Numbers Tools
        <button type="button" aria-label="Close names and numbers" onClick={() => designer.setPanel(null)} className="absolute right-0 top-0 text-gray-500 hover:text-secondary">
          <X size={16} />
        </button>
      </div>

      <div className="space-y-2.5">
        <p className="font-semibold text-gray-600">Step 1</p>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={names.names} onChange={(e) => setup({ names: e.target.checked })} className="accent-primary" /> Add Names
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={names.numbers} onChange={(e) => setup({ numbers: e.target.checked })} className="accent-primary" /> Add Numbers
        </label>
        <label className="block space-y-1">
          <span className="text-gray-500">Side</span>
          <select aria-label="Side" value={names.side} onChange={(e) => setup({ side: e.target.value as NamesNumbersSetup["side"] })} className={SELECT}>
            <option>Back</option>
            <option>Front</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1">
            <span className="text-gray-500">Name height</span>
            <select aria-label="Name height" disabled={!names.names} value={names.nameHeight} onChange={(e) => setup({ nameHeight: Number(e.target.value) })} className={SELECT}>
              {NAME_HEIGHTS.map((h) => (
                <option key={h} value={h}>{`${h} in`}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-gray-500">Number height</span>
            <select aria-label="Number height" disabled={!names.numbers} value={names.numberHeight} onChange={(e) => setup({ numberHeight: Number(e.target.value) })} className={SELECT}>
              {NUMBER_HEIGHTS.map((h) => (
                <option key={h} value={h}>{`${h} in`}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="space-y-1">
          <span className="text-gray-500">Color</span>
          <div className="flex flex-wrap gap-1">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Names colour ${c}`}
                onClick={() => setup({ color: c })}
                style={{ background: c }}
                className={`size-5 rounded-full border ${names.color === c ? "ring-2 ring-primary ring-offset-1" : "border-gray-300"}`}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          disabled={!names.names && !names.numbers}
          onClick={() => {
            setup({});
            setStep(2);
          }}
          className="mt-1 h-9 w-full rounded-full bg-secondary text-xs font-semibold text-white disabled:opacity-40"
        >
          Step 2: Enter Names/Numbers
        </button>

        {step === 2 && (
          <div className="space-y-3 border-t border-gray-200 pt-3">
            {(["name", "number"] as const).map((role) => {
              const el = line(role);
              if (!el) return null;
              return (
                <div key={role} className="space-y-1.5 rounded-lg border border-gray-200 p-2">
                  <p className="text-gray-500">{role === "name" ? "Name" : "Number"}</p>
                  <input
                    aria-label={role === "name" ? "Name text" : "Number text"}
                    value={el.text}
                    inputMode={role === "number" ? "numeric" : "text"}
                    onFocus={() => designer.patch(el.id, { text: el.text })}
                    onChange={(e) => designer.patch(el.id, { text: e.target.value }, true)}
                    className="h-8 w-full rounded-md border border-gray-300 px-2 text-sm outline-none focus:border-primary"
                  />
                  <select aria-label={`${role} font`} value={el.font} onChange={(e) => designer.patch(el.id, { font: e.target.value })} className={SELECT}>
                    {FONTS.map((f) => (
                      <option key={f}>{f}</option>
                    ))}
                  </select>
                  <div className="flex items-center justify-between gap-2">
                    <input type="color" aria-label={`${role} colour`} value={el.color} onChange={(e) => designer.patch(el.id, { color: e.target.value })} className="size-7 cursor-pointer rounded border-0 bg-transparent p-0" />
                    <NumberBox label={`${role} size in inches`} unit="in" value={toInches(el.size)} onChange={(v) => v > 0 && designer.patch(el.id, { size: fromInches(v) })} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
