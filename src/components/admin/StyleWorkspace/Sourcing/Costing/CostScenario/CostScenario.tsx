"use client";

import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { BOM_SECTIONS, BomSection, IMaterialCost, IOperationCost } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { Button } from "@/src/components/ui/button";
import { ArrowLeft, FileText, Lock, Plus, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useWorkspace } from "../../../hooks/useWorkspaceStore";
import SectionCard from "../../../shared/SectionCard";
import { useActiveColorways } from "../../../Specification/Bom/hooks/useActiveColorways";
import { moveIds, withComment } from "../../../Specification/Bom/utils/bomUtils";
import { GetMaterialCostColumns } from "../TableColumns/MaterialCostColumns";
import { GetOperationCostColumns } from "../TableColumns/OperationCostColumns";
import { CostScenarioProps } from "../types";
import { bomMaterials, costingBom, costTotals, factoryCurrency, materialLineTotal } from "../utils/costingUtils";
import CostGrid from "./CostGrid";
import CostScenarioPdfView from "./CostScenarioPdfView";
import CostSummary from "./CostSummary";
import { buildCostScenarioPdf } from "../utils/costScenarioPdf";

const NO_COLORWAYS: string[] = [];
// Without a BOM: the standard costing sections, plus any other that has lines.
const DEFAULT_SECTIONS: BomSection[] = ["Fabric", "Lining", "Interlining", "Trim", "Labelling", "Finishing", "Artwork", "Packing"];

/** Saved column order; "actions" stays last. */
function useOrderedColumns<T>(table: string, all: CommentGridColumn<T>[]) {
  const movable = all.filter((c) => c.key !== "actions");
  const layout = useColumnOrder(table, movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => all.filter((c) => c.key === k));
  const labels = Object.fromEntries(movable.map((c) => [c.key, c.header || c.key]));
  return { columns, labels, layout };
}

const ADD_BTN =
  "inline-flex h-8 items-center gap-1 rounded-md border border-light-dark px-2 text-xs font-semibold text-secondary hover:border-primary hover:text-primary";

/** Cost Scenario: summary + operation and material costs (review 28.12.2026). */
export default function CostScenario({ articleId, quote, readOnly, onChange, onBack }: CostScenarioProps) {
  const router = useRouter();
  const { boms } = useWorkspace(articleId);
  const suppliers = useSupplierList();
  const { materials: library } = useMaterials();
  const bom = costingBom(boms);
  const colorways = useActiveColorways(articleId, bom?.colorways ?? NO_COLORWAYS);
  const firstColorway = colorways[0] ?? "";

  const materials = bomMaterials(quote, bom, firstColorway);
  const effective = { ...quote, materials };
  const totals = costTotals(effective);

  const setOp = (o: IOperationCost, p: Partial<IOperationCost>) =>
    onChange({ operations: quote.operations.map((x) => (x.id === o.id ? { ...x, ...p } : x)) });
  // BOM lines are saved the first time something of theirs changes.
  const setMat = (m: IMaterialCost, p: Partial<IMaterialCost>) =>
    onChange({
      materials: quote.materials.some((x) => x.id === m.id)
        ? quote.materials.map((x) => (x.id === m.id ? { ...x, ...m, ...p } : x))
        : [...quote.materials, { ...m, ...p }],
    });
  const addMaterial = (section: BomSection) =>
    onChange({
      materials: [
        ...quote.materials,
        { id: newLocalId("m"), manual: true, section, keyMaterial: "", product: "", materialSource: "", description: "", color: "", unitCost: 0, exchangeRate: 1, qty: 1, wastage: 3 },
      ],
    });

  const sections = bom
    ? bom.sections
    : BOM_SECTIONS.filter((s) => DEFAULT_SECTIONS.includes(s) || materials.some((m) => m.section === s));

  const materialOf = (code?: string) =>
    code ? library.find((m) => m.code.toLowerCase() === code.trim().toLowerCase()) : undefined;

  const currency = factoryCurrency(quote, suppliers);
  const fileName = `Cost Scenario - ${quote.name} - ${articleId}.pdf`.replace(/[\\/:*?"<>|]/g, "-");
  const [pdfUrl, setPdfUrl] = useState<string>();
  const [busy, setBusy] = useState(false);
  // Free the PDF blob when it is replaced or the page closes.
  useEffect(() => () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  const makePdf = async () => {
    const pdf = await buildCostScenarioPdf({ articleId, quote: effective, sections, currency, bomName: bom?.name, firstColorway });
    return URL.createObjectURL(pdf.output("blob"));
  };
  /** Print without leaving the page: the PDF in a hidden frame. */
  const printUrl = (url: string) => {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    frame.src = url;
    frame.onload = () => {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
      setTimeout(() => frame.remove(), 60_000);
    };
    document.body.appendChild(frame);
  };
  const run = async (print: boolean) => {
    setBusy(true);
    try {
      const url = await makePdf();
      if (print) {
        printUrl(url);
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else setPdfUrl(url);
    } catch {
      toast.error("Couldn't create the PDF");
    } finally {
      setBusy(false);
    }
  };

  const ops = useOrderedColumns(
    "cost-scenario-operations",
    GetOperationCostColumns({
      readOnly,
      onPatch: setOp,
      onRemove: (o) => onChange({ operations: quote.operations.filter((x) => x.id !== o.id) }),
    })
  );
  const mats = useOrderedColumns(
    "cost-scenario-materials",
    GetMaterialCostColumns({
      materialOf,
      firstColorway,
      readOnly,
      onPatch: setMat,
      onRemove: (m) => onChange({ materials: quote.materials.filter((x) => x.id !== m.id) }),
    })
  );

  /** BOM → its TDS; the BOM page's back arrow returns here. */
  const openBom = () => {
    if (!bom) return;
    const here = `${window.location.pathname}${window.location.search}`;
    const next = new URLSearchParams(window.location.search);
    next.delete("scenario");
    next.set("tab", "BOM");
    next.set("bom", bom.id);
    next.delete("view");
    next.set("back", here);
    router.push(`${window.location.pathname}?${next.toString()}`, { scroll: false });
  };

  if (pdfUrl)
    return (
      <CostScenarioPdfView
        url={pdfUrl}
        title={quote.name}
        fileName={fileName}
        onPrint={() => printUrl(pdfUrl)}
        onBack={() => setPdfUrl(undefined)}
      />
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to supplier quotes"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1">
          <p className="text-xs uppercase tracking-wide text-secondary-gary">Cost Scenario</p>
          <h2 className="text-lg font-semibold text-secondary">{quote.name}</h2>
        </div>
        {readOnly && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <Lock className="size-3.5" /> Approved — read-only. Set the quote back to Draft to edit.
          </span>
        )}
        {/* Far right of the Cost Scenario bar (review 29.12.2026). */}
        <div className="flex shrink-0 items-center gap-2">
        <Button type="button" variant="outline" disabled={busy} onClick={() => void run(false)} className="h-10 gap-1.5" title="Open the cost scenario as a PDF">
          <FileText className="size-4" /> PDF
        </Button>
        <Button type="button" variant="outline" disabled={busy} onClick={() => void run(true)} className="h-10 gap-1.5" title="Print the cost scenario">
          <Printer className="size-4" /> Print
        </Button>
        </div>
      </div>

      <CostSummary
        quote={quote}
        totals={totals}
        readOnly={readOnly}
        factories={[...new Set(suppliers.map((s) => s.name).filter(Boolean))]}
        currency={currency}
        bomName={bom?.name}
        onOpenBom={openBom}
        onChange={onChange}
      />

      <SectionCard
        title={`Operation Costs · Total ${totals.operationTotal.toFixed(3)}`}
        actions={
          <div className="flex items-center gap-2">
            <RearrangeMenu order={ops.layout.order} labels={ops.labels} onChange={ops.layout.setOrder} onReset={ops.layout.reset} />
            {!readOnly && (
              <button
                type="button"
                onClick={() => onChange({ operations: [...quote.operations, { id: newLocalId("op"), name: "", description: "", cost: 0 }] })}
                className={ADD_BTN}
              >
                <Plus className="size-3.5" /> Add cost
              </button>
            )}
          </div>
        }
      >
        <CostGrid
          columns={ops.columns}
          rows={quote.operations}
          emptyMessage="No operation costs yet"
          readOnly={readOnly}
          centerHeaders
          rowLabel={(o) => o.name || "Operation cost"}
          onMove={(ids, targetId, after) => onChange({ operations: moveIds(quote.operations, ids, targetId, after) })}
          onColumnMove={ops.layout.move}
          onComment={(o, key, c) => setOp(o, { cellComments: withComment(o.cellComments, key, c) })}
        />
      </SectionCard>

      <SectionCard
        title={`Material Costs · Total ${totals.materialTotal.toFixed(3)}`}
        actions={<RearrangeMenu order={mats.layout.order} labels={mats.labels} onChange={mats.layout.setOrder} onReset={mats.layout.reset} />}
      >
        <CostGrid
          columns={mats.columns}
          rows={materials}
          emptyMessage={bom ? `${bom.name} has no TDS sections.` : "No material costs yet"}
          readOnly={readOnly}
          centerHeaders
          groups={sections.map((section) => {
            const subtotal = materials.filter((m) => m.section === section).reduce((s, m) => s + materialLineTotal(m), 0);
            return {
              key: section,
              label: `${section} · ${subtotal.toFixed(3)}`,
              actions: readOnly ? undefined : (
                <button type="button" aria-label={`Add ${section} line`} onClick={() => addMaterial(section)} className="text-secondary-gary hover:text-primary">
                  <Plus className="size-3.5" />
                </button>
              ),
            };
          })}
          groupOf={(m) => m.section}
          rowLabel={(m) => m.keyMaterial || m.section}
          onMove={(ids, targetId, after) => onChange({ materials: moveIds(materials, ids, targetId, after) })}
          onColumnMove={mats.layout.move}
          onComment={(m, key, c) => setMat(m, { cellComments: withComment(m.cellComments, key, c) })}
        />
      </SectionCard>
    </div>
  );
}
