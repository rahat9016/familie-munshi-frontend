"use client";

import { useUrlParam } from "@/src/hooks/useUrlParam";
import { DataTable } from "@/src/components/ui/data-table";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISupplierQuote } from "@/src/types/styleWorkspace";
import { patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Calculator } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import CostScenario from "./CostScenario/CostScenario";
import QuoteFormModal from "./QuoteFormModal";
import { QuoteFormType, quoteSchema } from "./Schema";
import { useStylePictures } from "../../hooks/useStylePictures";
import { GetQuoteColumns } from "./TableColumns/QuoteColumns";
import { QuoteFormState } from "./types";
import { toFormValues, toNewQuote, toQuotePatch } from "./utils/costingUtils";

/** Sourcing → Costing: supplier quotes and their cost scenarios. */
export default function CostingPage({ articleId }: { articleId: string }) {
  const { quotes, supplierRequests } = useWorkspace(articleId);
  const [formState, setFormState] = useState<QuoteFormState>({ open: false });
  const { main } = useStylePictures(articleId);
  const [scenarioId, setScenarioId] = useUrlParam("scenario");
  const [deleting, setDeleting] = useState<ISupplierQuote>();

  const methods = useForm<QuoteFormType>({ resolver: yupResolver(quoteSchema), defaultValues: toFormValues() });

  const patch = (id: string, p: Partial<ISupplierQuote>) =>
    updateWorkspace(articleId, (ws) => ({ quotes: patchById(ws.quotes, id, p) }));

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

  const scenario = quotes.find((q) => q.id === scenarioId);
  if (scenario) {
    return <CostScenario quote={scenario} onChange={(p) => patch(scenario.id, p)} onBack={() => setScenarioId(undefined)} />;
  }

  const columns = GetQuoteColumns({
    image: main,
    onScenario: (q) => setScenarioId(q.id),
    onEdit: openForm,
    onApprove: (q) => {
      patch(q.id, { state: "APPROVED" });
      toast.success("Quote approved");
    },
    onDelete: setDeleting,
  });

  return (
    <div>
      <DataTable
        columns={columns}
        data={quotes}
        totalItems={quotes.length}
        itemsPerPage={Math.max(quotes.length, 10)}
        currentPage={1}
        icon={<Calculator />}
        title="Supplier Quotes"
        isShowStatus={false}
        dense
        IsCreate
        createTitle="New Supplier Quote"
        setIsModalOpen={() => openForm()}
      />
      <FormProvider {...methods}>
        <QuoteFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          srOptions={supplierRequests.map((s) => s.name)}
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
