"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { BOM_SECTIONS, BomSection, IMaterialCost, IOperationCost } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ArrowLeft, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import { shortDate } from "../../../utils/workspaceUtils";
import { CostScenarioProps } from "../types";
import { costTotals, materialLineTotal, pricePerUnit, qtyUsage } from "../utils/costingUtils";

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

const TH = "border-b border-light-dark px-2 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-1 py-1 text-xs text-secondary";

/** Cost Scenario: summary + editable operation and material costs (PDF p.21–22). */
export default function CostScenario({ quote, onChange, onBack }: CostScenarioProps) {
  const totals = costTotals(quote);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const setOp = (id: string, p: Partial<IOperationCost>) =>
    onChange({ operations: quote.operations.map((o) => (o.id === id ? { ...o, ...p } : o)) });
  const setMat = (id: string, p: Partial<IMaterialCost>) =>
    onChange({ materials: quote.materials.map((m) => (m.id === id ? { ...m, ...p } : m)) });

  const addMaterial = (section: BomSection) =>
    onChange({
      materials: [
        ...quote.materials,
        { id: newLocalId("m"), section, keyMaterial: "", product: "", description: "", color: "", unitCost: 0, exchangeRate: 1, qty: 1, wastage: 3 },
      ],
    });

  // Standard costing sections, plus any other section that has lines.
  const DEFAULT: BomSection[] = ["Fabric", "Lining", "Interlining", "Trim", "Labelling", "Finishing", "Artwork", "Packing"];
  const sections = BOM_SECTIONS.filter((s) => DEFAULT.includes(s) || quote.materials.some((m) => m.section === s));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to supplier quotes" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <p className="text-xs uppercase tracking-wide text-secondary-gary">Cost Scenario</p>
          <h2 className="text-lg font-semibold text-secondary">{quote.name}</h2>
        </div>
      </div>

      <SectionCard title="Summary" bodyClassName="p-4">
        <InfoGrid
          rows={[
            { label: "Quote Status", value: quote.quoteStatus },
            { label: "Fabric Prod. Dyeing", value: "50" },
            { label: "Operation Total", value: totals.operationTotal.toFixed(2) },
            { label: "Colors", value: quote.colors },
            { label: "Garment Prod.", value: "45" },
            { label: "Material Total", value: totals.materialTotal.toFixed(2) },
            { label: "Branch", value: <span className="text-primary">{quote.branch}</span> },
            { label: "Country of Origin", value: quote.countryOfOrigin },
            { label: "Calculated Purchase Price", value: totals.calculated.toFixed(2) },
            { label: "Supplier", value: quote.supplier },
            { label: "Shipping Port", value: quote.shippingPort },
            { label: "Offered Price", value: quote.offeredPrice.toFixed(2) },
            { label: "Factory", value: quote.factory },
            { label: "Transit Times", value: String(quote.transitDays) },
            {
              label: "Use Offered Price",
              value: (
                <Checkbox
                  checked={quote.useOfferedPrice}
                  onCheckedChange={(c) => onChange({ useOfferedPrice: c === true })}
                  aria-label="Use offered price"
                />
              ),
            },
            { label: "Minimum Qty per Color", value: String(quote.minQtyPerColor) },
            { label: "Planned Handover Date", value: shortDate(quote.plannedHandoverDate) },
            { label: "Purchase Price", value: <b className="text-secondary">{totals.purchasePrice.toFixed(2)}</b> },
            { label: "Minimum Qty per Order", value: String(quote.minQtyPerOrder) },
            { label: "Calc. Block Date Greige", value: shortDate(quote.calcBlockDateGreige) },
            { label: "Operation Total %", value: totals.operationPct },
            { label: "Fabric Transit", value: "0" },
            { label: "Calc. Block Date Color", value: shortDate(quote.calcBlockDateColor) },
            { label: "Material Total %", value: totals.materialPct },
            { label: "Purchase Currency", value: quote.purchaseCurrency },
            {
              label: "Price Comment",
              value: (
                <InlineTextCell value={quote.priceComment} placeholder="Add comment" maxLength={200} onCommit={(priceComment) => onChange({ priceComment })} />
              ),
            },
            { label: "BOM", value: <span className="text-primary">2061396 - Imported BOM</span> },
          ]}
        />
      </SectionCard>

      <SectionCard
        title="Operation Costs"
        actions={
          <button
            type="button"
            onClick={() => onChange({ operations: [...quote.operations, { id: newLocalId("op"), name: "", description: "", cost: 0 }] })}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-light-dark px-2 text-xs font-semibold text-secondary hover:border-primary hover:text-primary"
          >
            <Plus className="size-3.5" /> Add cost
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse">
            <thead className="bg-[#E3E8F2]">
              <tr>
                <th className={TH}>Miscellaneous</th>
                <th className={TH}>Description</th>
                <th className={`${TH} text-right`}>Miscellaneous Cost</th>
                <th className={`${TH} text-right`}>Operation Total</th>
                <th className={TH} />
              </tr>
            </thead>
            <tbody>
              <tr className="bg-light/70 font-semibold">
                <td className={TD} colSpan={3}>Report</td>
                <td className={`${TD} text-right font-bold`}>{totals.operationTotal.toFixed(3)}</td>
                <td className={TD} />
              </tr>
              {quote.operations.map((o) => (
                <tr key={o.id}>
                  <td className={TD}><InlineTextCell value={o.name} placeholder="Cost name" onCommit={(name) => setOp(o.id, { name })} /></td>
                  <td className={TD}><InlineTextCell value={o.description} placeholder="—" maxLength={120} onCommit={(description) => setOp(o.id, { description })} /></td>
                  <td className={TD}><InlineTextCell numeric align="center" value={String(o.cost)} onCommit={(v) => setOp(o.id, { cost: num(v) })} /></td>
                  <td className={`${TD} text-right font-semibold`}>{o.cost.toFixed(3)}</td>
                  <td className={`${TD} w-8`}>
                    <button type="button" aria-label="Remove cost" onClick={() => onChange({ operations: quote.operations.filter((x) => x.id !== o.id) })} className="text-secondary-gary hover:text-rose-500">
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard title="Material Costs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[70rem] border-collapse">
            <thead className="bg-[#E3E8F2]">
              <tr>
                {["BOM Section", "Key Material Title", "Product", "Cost Material Description", "Color", "Unit Cost", "Exchange Rate", "Price per Unit", "Qty", "Wastage %", "Qty Usage", "Material Total", ""].map((h) => (
                  <th key={h} className={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-light/70">
                <td className={`${TD} font-semibold`} colSpan={11}>Report</td>
                <td className={`${TD} text-right font-bold`}>{totals.materialTotal.toFixed(3)}</td>
                <td className={TD} />
              </tr>
              {sections.map((section) => {
                const rows = quote.materials.filter((m) => m.section === section);
                const open = !collapsed.has(section);
                const subtotal = rows.reduce((s, m) => s + materialLineTotal(m), 0);
                return [
                  <tr key={section} className="bg-sky-50/60">
                    <td className={TD} colSpan={11}>
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsed((c) => {
                            const n = new Set(c);
                            if (n.has(section)) n.delete(section);
                            else n.add(section);
                            return n;
                          })
                        }
                        className="flex items-center gap-1 font-semibold"
                      >
                        {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                        {section} ({rows.length})
                      </button>
                    </td>
                    <td className={`${TD} text-right font-bold`}>{subtotal.toFixed(3)}</td>
                    <td className={TD}>
                      <button type="button" aria-label={`Add ${section} line`} onClick={() => addMaterial(section)} className="text-secondary-gary hover:text-primary">
                        <Plus className="size-3.5" />
                      </button>
                    </td>
                  </tr>,
                  ...(open
                    ? rows.map((m) => (
                        <tr key={m.id}>
                          <td className={`${TD} px-2 text-primary`}>{m.section}</td>
                          <td className={TD}><InlineTextCell value={m.keyMaterial} onCommit={(keyMaterial) => setMat(m.id, { keyMaterial })} /></td>
                          <td className={TD}><InlineTextCell value={m.product} className="text-primary" onCommit={(product) => setMat(m.id, { product })} /></td>
                          <td className={TD}><InlineTextCell value={m.description} maxLength={160} onCommit={(description) => setMat(m.id, { description })} /></td>
                          <td className={TD}><InlineTextCell value={m.color} onCommit={(color) => setMat(m.id, { color })} /></td>
                          <td className={TD}><InlineTextCell numeric align="center" value={String(m.unitCost)} onCommit={(v) => setMat(m.id, { unitCost: num(v) })} /></td>
                          <td className={TD}><InlineTextCell numeric align="center" value={String(m.exchangeRate)} onCommit={(v) => setMat(m.id, { exchangeRate: num(v) })} /></td>
                          <td className={`${TD} text-right`}>{pricePerUnit(m)}</td>
                          <td className={TD}><InlineTextCell numeric align="center" value={String(m.qty)} onCommit={(v) => setMat(m.id, { qty: num(v) })} /></td>
                          <td className={TD}><InlineTextCell numeric align="center" value={String(m.wastage)} onCommit={(v) => setMat(m.id, { wastage: num(v) })} /></td>
                          <td className={`${TD} text-right`}>{qtyUsage(m).toFixed(3)}</td>
                          <td className={`${TD} text-right font-semibold`}>{materialLineTotal(m).toFixed(3)}</td>
                          <td className={TD}>
                            <button type="button" aria-label="Remove line" onClick={() => onChange({ materials: quote.materials.filter((x) => x.id !== m.id) })} className="text-secondary-gary hover:text-rose-500">
                              <Trash2 className="size-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    : []),
                ];
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
