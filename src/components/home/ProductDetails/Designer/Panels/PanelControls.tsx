"use client";

import { AlignCenterHorizontal, ArrowDownToLine, ArrowUpToLine, CopyPlus, Redo2, Undo2, X } from "lucide-react";
import { ReactNode } from "react";
import { ProductDesigner } from "../hooks/useProductDesigner";
import { DesignElement } from "../types";
import { COLORS } from "../utils/designElements";

/** Edit Upload / Edit Text / … panel beside the picture. */
export function PanelShell({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  return (
    <div data-design-panel={title} className="mt-4 rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="relative border-b border-gray-200 px-4 py-2.5 text-center text-sm font-semibold text-secondary">
        {title}
        <button type="button" onClick={onClose} aria-label="Close panel" className="absolute right-3 top-2 text-gray-500 hover:text-secondary">
          <X size={18} />
        </button>
      </div>
      <div className="divide-y divide-gray-100 px-4">{children}</div>
      {footer && <div className="border-t border-gray-200 px-4 py-3">{footer}</div>}
    </div>
  );
}

export function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 py-2">
      <div className="text-xs text-gray-600">
        {label}
        {hint && <p className="text-[10px] text-gray-400">{hint}</p>}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-primary" : "bg-gray-300"}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${on ? "left-4.5" : "left-0.5"}`} />
    </button>
  );
}

export function NumberBox({ value, onChange, step = 0.1, unit, label }: { value: number; onChange: (v: number) => void; step?: number; unit?: string; label: string }) {
  return (
    <label className="flex h-8 items-center gap-1 rounded-md border border-gray-300 px-2 text-xs">
      <input
        type="number"
        aria-label={label}
        value={Number.isFinite(value) ? value : 0}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-14 bg-transparent text-right outline-none"
      />
      {unit && <span className="text-gray-400">{unit}</span>}
    </label>
  );
}

export function ColorPick({ value, onChange, label }: { value: string; onChange: (c: string) => void; label: string }) {
  return (
    <div className="flex items-center gap-1">
      {COLORS.slice(0, 6).map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`${label} ${c}`}
          onClick={() => onChange(c)}
          style={{ background: c }}
          className={`size-5 rounded-full border ${value.toLowerCase() === c.toLowerCase() ? "ring-2 ring-primary ring-offset-1" : "border-gray-300"}`}
        />
      ))}
      <input type="color" aria-label={label} value={value || "#111111"} onChange={(e) => onChange(e.target.value)} className="size-6 cursor-pointer rounded border-0 bg-transparent p-0" />
    </div>
  );
}

export function RotationRow({ el, designer }: { el: DesignElement; designer: ProductDesigner }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="text-xs text-gray-600">Rotation</span>
      <input
        type="range"
        min={-180}
        max={180}
        value={el.rotation}
        aria-label="Rotation"
        onPointerDown={() => designer.patch(el.id, { rotation: el.rotation })}
        onChange={(e) => designer.patch(el.id, { rotation: Number(e.target.value) }, true)}
        className="flex-1 accent-primary"
      />
      <NumberBox label="Rotation degrees" value={el.rotation} step={1} onChange={(v) => designer.patch(el.id, { rotation: Math.max(-180, Math.min(180, v)) })} />
    </div>
  );
}

export const ToolButton = ({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: ReactNode }) => (
  <div className="flex flex-col items-center gap-0.5">
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex h-8 min-w-8 items-center justify-center gap-1 rounded-full border px-2 text-secondary hover:bg-gray-50 ${active ? "border-primary bg-primary/10 text-primary" : "border-gray-300"}`}
    >
      {children}
    </button>
  </div>
);

/** Center, Layering and Duplicate — same in every edit panel. */
export function CommonTools({ el, designer }: { el: DesignElement; designer: ProductDesigner }) {
  return (
    <>
      <div className="flex flex-col items-center gap-0.5">
        <ToolButton label="Center" onClick={() => designer.patch(el.id, { x: 0.5 })}>
          <AlignCenterHorizontal size={15} />
        </ToolButton>
        <span className="text-[10px] text-gray-500">Center</span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <div className="flex gap-1">
          <ToolButton label="Bring forward" onClick={() => designer.layer(el.id, 1)}>
            <ArrowUpToLine size={15} />
          </ToolButton>
          <ToolButton label="Send backward" onClick={() => designer.layer(el.id, -1)}>
            <ArrowDownToLine size={15} />
          </ToolButton>
        </div>
        <span className="text-[10px] text-gray-500">Layering</span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <ToolButton label="Duplicate" onClick={() => designer.duplicate(el.id)}>
          <CopyPlus size={15} />
        </ToolButton>
        <span className="text-[10px] text-gray-500">Duplicate</span>
      </div>
    </>
  );
}

export function UndoRedo({ designer }: { designer: ProductDesigner }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-lg border border-primary/40 bg-primary/5 px-2 py-1">
      <button type="button" onClick={designer.undo} disabled={!designer.canUndo} className="flex flex-col items-center text-[10px] text-secondary disabled:opacity-35">
        <Undo2 size={15} /> Undo
      </button>
      <button type="button" onClick={designer.redo} disabled={!designer.canRedo} className="flex flex-col items-center text-[10px] text-secondary disabled:opacity-35">
        <Redo2 size={15} /> Redo
      </button>
    </div>
  );
}

/** Reset To Original + Save Design (+ Change Product). */
export function PanelFooter({ designer, onChangeProduct, canReset = true }: { designer: ProductDesigner; onChangeProduct?: () => void; canReset?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex w-full items-center justify-between gap-3">
        <button type="button" disabled={!canReset} onClick={designer.resetSelected} className="text-xs font-semibold text-secondary hover:text-primary disabled:opacity-40">
          Reset To Original
        </button>
        <button type="button" onClick={() => void designer.save()} className="h-9 flex-1 rounded-full border-2 border-secondary text-xs font-semibold text-secondary hover:bg-secondary hover:text-white">
          Save Design
        </button>
      </div>
      {onChangeProduct && (
        <button type="button" onClick={onChangeProduct} className="border-2 border-secondary px-3 py-1 text-xs font-semibold text-secondary hover:bg-light">
          Change Product
        </button>
      )}
    </div>
  );
}
