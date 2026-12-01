"use client";

import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import { cn } from "@/src/lib/utils";
import { BomSection, IBomPlacement, IStyleBom, KEY_MATERIAL_TITLES } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ChevronDown, ChevronRight, Copy, GripVertical, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "react-toastify";
import { emptyPlacement, fromMaterial, REQUIRED_FIELDS } from "../utils/bomUtils";

type Field = keyof IBomPlacement;

const COLUMNS: { key: Field; label: string; w: string; list?: string }[] = [
  { key: "materialClass", label: "Material Class", w: "w-28" },
  { key: "keyMaterial", label: "Key Material Title", w: "w-36", list: "key-material-titles" },
  { key: "materialCode", label: "Material Code", w: "w-32", list: "material-codes" },
  { key: "materialSource", label: "Material Source", w: "w-40" },
  { key: "supplierRefCode", label: "Supplier Ref Code", w: "w-28" },
  { key: "description", label: "Material Description", w: "w-60" },
  { key: "compositionText", label: "Composition Text", w: "w-36" },
  { key: "weight", label: "Weight", w: "w-16" },
  { key: "weightUnit", label: "Weight Unit", w: "w-20" },
  { key: "qty", label: "Qty", w: "w-14" },
  { key: "commonSize", label: "Common Size", w: "w-20" },
  { key: "sizeUnit", label: "Size Unit of Measure", w: "w-20" },
  { key: "usage", label: "Usage", w: "w-40" },
];

const TH = "border-b border-r border-light-dark px-2 py-2 text-left text-[11px] font-semibold text-secondary whitespace-nowrap";

/** TDS placements: sections, colorway columns, inline edit, drag reorder (PDF p.35–36). */
export default function TdsTable({ bom, locked, onChange }: { bom: IStyleBom; locked: boolean; onChange: (p: Partial<IStyleBom>) => void }) {
  const { materials } = useMaterials();
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [dragId, setDragId] = useState<string>();

  const setRows = (placements: IBomPlacement[]) => onChange({ placements });
  const patchRow = (id: string, p: Partial<IBomPlacement>) => setRows(bom.placements.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const commitCell = (row: IBomPlacement, key: Field, value: string) => {
    if (key === "materialCode" && value && value !== row.materialCode) {
      const filled = fromMaterial(value, materials);
      if (filled) {
        patchRow(row.id, filled);
        toast.success(`Filled from material ${filled.materialCode}`);
        return;
      }
    }
    patchRow(row.id, { [key]: value });
  };

  const moveTo = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const list = [...bom.placements];
    const from = list.findIndex((p) => p.id === dragId);
    const to = list.findIndex((p) => p.id === targetId);
    if (list[from].section !== list[to].section) return;
    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);
    setRows(list);
  };

  const toggle = (s: BomSection) =>
    setCollapsed((c) => {
      const n = new Set(c);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n;
    });

  const colCount = COLUMNS.length + bom.colorways.length + 4;

  return (
    <div className="overflow-x-auto">
      <datalist id="key-material-titles">{KEY_MATERIAL_TITLES.map((k) => <option key={k} value={k} />)}</datalist>
      <datalist id="material-codes">
        {materials.map((m) => <option key={m.id} value={m.code}>{m.material}</option>)}
      </datalist>
      <table className="min-w-full border-collapse text-xs">
        <thead className="bg-[#E3E8F2]">
          <tr>
            <th className={`${TH} w-6`} />
            {COLUMNS.map((c) => <th key={c.key} className={TH}>{c.label}</th>)}
            {bom.colorways.map((c) => <th key={c} className={`${TH} bg-sky-50`}>{c}</th>)}
            <th className={TH}>Only for Product Colors</th>
            <th className={TH}>Tracking Change</th>
            <th className={TH}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bom.sections.length === 0 && (
            <tr><td colSpan={colCount} className="p-10 text-center text-sm text-secondary-gary">No BOM sections. Use “+ Create” to add sections.</td></tr>
          )}
          {bom.sections.map((section) => {
            const rows = bom.placements.filter((p) => p.section === section);
            const open = !collapsed.has(section);
            return [
              <tr key={section} className="bg-light/70">
                <td colSpan={colCount - 1} className="px-2 py-1.5">
                  <button type="button" onClick={() => toggle(section)} className="flex items-center gap-1 font-semibold text-secondary">
                    {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />} {section} ({rows.length})
                  </button>
                </td>
                <td className="px-2 text-right">
                  {!locked && (
                    <button
                      type="button"
                      title="Remove section"
                      onClick={() => onChange({ sections: bom.sections.filter((s) => s !== section), placements: bom.placements.filter((p) => p.section !== section) })}
                      className="text-rose-500"
                    >
                      <X className="size-4" />
                    </button>
                  )}
                </td>
              </tr>,
              ...(open
                ? rows.map((row) => (
                    <tr
                      key={row.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => moveTo(row.id)}
                      className={cn("border-b border-light-dark/60", dragId === row.id && "opacity-50")}
                    >
                      <td className="px-1">
                        {!locked && (
                          <span draggable onDragStart={() => setDragId(row.id)} onDragEnd={() => setDragId(undefined)} title="Drag to reorder" className="cursor-grab text-secondary-gary">
                            <GripVertical className="size-4" />
                          </span>
                        )}
                      </td>
                      {COLUMNS.map((c) => {
                        const value = String(row[c.key] ?? "");
                        const missing = REQUIRED_FIELDS.includes(c.key) && !value;
                        return (
                          <td key={c.key} className={cn("border-r border-light-dark/60 p-0.5", missing && "bg-red-500/80")}>
                            <input
                              key={value}
                              defaultValue={value}
                              list={c.list}
                              disabled={locked}
                              aria-label={`${c.label} (${section})`}
                              onBlur={(e) => e.target.value !== value && commitCell(row, c.key, e.target.value.trim())}
                              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                              className={cn(
                                "h-7 rounded border border-transparent bg-transparent px-1 text-xs outline-none focus:border-primary focus:bg-white",
                                c.w,
                                c.key === "materialCode" || c.key === "materialSource" ? "text-primary" : "text-secondary",
                                missing && "placeholder:text-white"
                              )}
                              placeholder={missing ? "required" : ""}
                            />
                          </td>
                        );
                      })}
                      {bom.colorways.map((cw) => (
                        <td key={cw} className="border-r border-light-dark/60 bg-sky-50/40 p-0.5">
                          <input
                            key={row.colors[cw] ?? ""}
                            defaultValue={row.colors[cw] ?? ""}
                            disabled={locked}
                            aria-label={`Color for ${cw}`}
                            onBlur={(e) => patchRow(row.id, { colors: { ...row.colors, [cw]: e.target.value.trim() } })}
                            className="h-7 w-24 rounded border border-transparent bg-transparent px-1 text-xs text-primary outline-none focus:border-primary focus:bg-white"
                          />
                        </td>
                      ))}
                      <td className="border-r border-light-dark/60 p-0.5">
                        <input
                          key={row.onlyForProductColors}
                          defaultValue={row.onlyForProductColors}
                          disabled={locked}
                          aria-label="Only for product colors"
                          onBlur={(e) => patchRow(row.id, { onlyForProductColors: e.target.value.trim() })}
                          className="h-7 w-24 rounded border border-transparent bg-transparent px-1 text-xs outline-none focus:border-primary focus:bg-white"
                        />
                      </td>
                      <td className="border-r border-light-dark/60 text-center">
                        <input type="checkbox" checked={row.trackingChange} disabled={locked} onChange={(e) => patchRow(row.id, { trackingChange: e.target.checked })} aria-label="Tracking change" />
                      </td>
                      <td className="px-2">
                        {!locked && (
                          <div className="flex gap-1">
                            <button type="button" title="Copy row" onClick={() => setRows([...bom.placements, { ...row, id: newLocalId("pl") }])} className="text-secondary-gary hover:text-primary"><Copy className="size-3.5" /></button>
                            <button type="button" title="Delete row" onClick={() => setRows(bom.placements.filter((p) => p.id !== row.id))} className="text-rose-500"><X className="size-4" /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                : []),
              !locked && open ? (
                <tr key={`${section}-add`}>
                  <td colSpan={colCount} className="px-2 py-1">
                    <button type="button" onClick={() => setRows([...bom.placements, emptyPlacement(section)])} className="inline-flex items-center gap-1 rounded border border-light-dark px-2 py-0.5 text-xs text-secondary hover:border-primary hover:text-primary">
                      <Plus className="size-3" /> row
                    </button>
                  </td>
                </tr>
              ) : null,
            ];
          })}
        </tbody>
      </table>
    </div>
  );
}
