"use client";

import { optionsOfType, usePlaybookStore } from "@/src/components/admin/DevelopmentPlaybook/hooks/usePlaybookStore";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { useUrlParam } from "@/src/hooks/useUrlParam";
import { ICellComment } from "@/src/types/common/cellComment";
import { ISupplierQuote } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import { useStylePictures } from "../../hooks/useStylePictures";
import { moveIds, withComment } from "../../Specification/Bom/utils/bomUtils";
import { useActiveColorways } from "../../Specification/Bom/hooks/useActiveColorways";
import CostScenario from "./CostScenario/CostScenario";
import QuoteFormModal from "./QuoteFormModal";
import { QuoteFormType, quoteSchema } from "./Schema";
import { GetQuoteColumns } from "./TableColumns/QuoteColumns";
import { CommentTarget, QuoteFormState } from "./types";
import {
  bomMaterials,
  costingBom,
  isQuoteLocked,
  toFormValues,
  toNewQuote,
  toQuotePatch,
  TRANSPORT_MODE_TYPE,
  TRANSPORT_MODES,
} from "./utils/costingUtils";

const NO_COLORWAYS: string[] = [];

/** Sourcing → Costing: supplier quotes and their cost scenarios (review 28.12.2026). */
export default function CostingPage({ articleId }: { articleId: string }) {
  const { quotes, supplierRequests, boms } = useWorkspace(articleId);
  const suppliers = useSupplierList();
  const { options } = usePlaybookStore();
  const bom = costingBom(boms);
  const colorways = useActiveColorways(articleId, bom?.colorways ?? NO_COLORWAYS);
  const [formState, setFormState] = useState<QuoteFormState>({ open: false });
  const { main } = useStylePictures(articleId);
  const [scenarioId, setScenarioId] = useUrlParam("scenario");
  const [deleting, setDeleting] = useState<ISupplierQuote>();
  const [commenting, setCommenting] = useState<CommentTarget>();

  const methods = useForm<QuoteFormType>({ resolver: yupResolver(quoteSchema), defaultValues: toFormValues() });

  const patch = (id: string, p: Partial<ISupplierQuote>) =>
    updateWorkspace(articleId, (ws) => ({ quotes: patchById(ws.quotes, id, p) }));
  const setComment = (q: ISupplierQuote, key: string, c: ICellComment | null) =>
    patch(q.id, { cellComments: withComment(q.cellComments, key, c) });

  const openForm = (item?: ISupplierQuote) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: QuoteFormType) => {
    if (formState.item) {
      patch(formState.item.id, toQuotePatch(d));
      toast.success("Supplier quote updated");
    } else {
      updateWorkspace(articleId, (ws) => ({ quotes: [...ws.quotes, toNewQuote(d, ws.quotes[0])] }));
      toast.success("Supplier quote created");
    }
    setFormState({ open: false });
  };

  const srOptions = supplierRequests.map((s) => s.name);
  const playbookModes = optionsOfType(options, TRANSPORT_MODE_TYPE).map((o) => o.name);
  // Purchase Price sums the BOM-filled material lines, like the cost scenario.
  const rows = quotes.map((q) => ({ ...q, materials: bomMaterials(q, bom, colorways[0] ?? "") }));

  const allColumns = GetQuoteColumns({
    image: main,
    srOptions,
    onScenario: (q) => setScenarioId(q.id),
    onPatch: (q, p) => patch(q.id, p),
    onEdit: openForm,
    onDelete: setDeleting,
  });
  // "Action" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("supplier-quotes", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) => allColumns.filter((c) => c.key === key));
  const scenario = quotes.find((q) => q.id === scenarioId);
  if (scenario) {
    return (
      <CostScenario
        articleId={articleId}
        quote={scenario}
        readOnly={isQuoteLocked(scenario)}
        onChange={(p) => patch(scenario.id, p)}
        onBack={() => setScenarioId(undefined)}
      />
    );
  }

  const commented = quotes.find((q) => q.id === commenting?.id);

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <RearrangeMenu
          order={layout.order}
          labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
          onChange={layout.setOrder}
          onReset={layout.reset}
        />
        <Button onClick={() => openForm()} className="h-10 gap-1.5 bg-primary text-white hover:bg-primary/90">
          <Plus className="size-4" /> New Supplier Quote
        </Button>
      </div>
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <CommentGrid
          columns={columns}
          rows={rows}
          showCount
          emptyMessage="No supplier quotes yet"
          onMove={(ids, targetId, after) => updateWorkspace(articleId, (ws) => ({ quotes: moveIds(ws.quotes, ids, targetId, after) }))}
          onColumnMove={layout.move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => {
            setComment(row, column.key, null);
            toast.info(`Comment removed from ${column.header}`);
          }}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commented, commenting.key, commentText(c.html) || c.color ? c : null);
            toast.success("Comment saved");
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <QuoteFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          srOptions={srOptions}
          supplierOptions={[...new Set(suppliers.map((s) => s.name).filter(Boolean))]}
          transportOptions={playbookModes.length ? playbookModes : TRANSPORT_MODES}
          colorOptions={colorways}
          onSubmit={onSubmit}
          onCancel={() => setFormState({ open: false })}
        />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) updateWorkspace(articleId, (ws) => ({ quotes: ws.quotes.filter((q) => q.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title="Delete supplier quote?"
        description="The quote and its cost scenario will be removed."
      />
    </div>
  );
}
