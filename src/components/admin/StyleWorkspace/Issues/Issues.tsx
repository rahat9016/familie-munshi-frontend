"use client";

import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import { DataTable } from "@/src/components/ui/data-table";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { IIssue } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { AlertTriangle } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { shortDate } from "../utils/workspaceUtils";
import IssueFormModal from "./IssueFormModal";
import { IssueFormType, issueSchema } from "./Schema";
import { GetIssueColumns } from "./TableColumns/IssueColumns";
import { IssueFormState } from "./types";
import { toFormValues, toIssuePatch, toNewIssues } from "./utils/issueFormData";

/** Style → Issues: customer claims and how they are handled (PDF p.31–32). */
export default function IssuesPage({ articleId }: { articleId: string }) {
  const { issues, pos } = useWorkspace(articleId);
  const [formState, setFormState] = useState<IssueFormState>({ open: false });
  const [deleting, setDeleting] = useState<IIssue>();
  const [search, setSearch] = useState("");
  const methods = useForm<IssueFormType>({ resolver: yupResolver(issueSchema), defaultValues: toFormValues() });

  const patch = (item: IIssue, p: Partial<IIssue>) =>
    updateWorkspace(articleId, (ws) => ({ issues: patchById(ws.issues, item.id, p) }));

  const openForm = (item?: IIssue) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: IssueFormType, andNew: boolean) => {
    if (formState.item) {
      patch(formState.item, toIssuePatch(d));
      toast.success("Issue updated");
      setFormState({ open: false });
      return;
    }
    const created = toNewIssues(d);
    updateWorkspace(articleId, (ws) => ({ issues: [...created, ...ws.issues] }));
    toast.success(`${created.length} issue(s) created`);
    notify({
      title: "New customer claim",
      message: `${created[0].issue} was reported on style ${articleId}.`,
      kind: "warning",
      source: "Issues",
      href: `${window.location.pathname}?tab=Issues`,
    });
    if (andNew) methods.reset(toFormValues());
    else setFormState({ open: false });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((i) => !q || `${i.issue} ${i.description} ${i.claimSubType} ${i.claimStatus} ${i.comment}`.toLowerCase().includes(q));
  }, [issues, search]);
  const pagination = useClientPagination(filtered);

  // Actual TA is set per PO on Sourcing → Orders.
  const actualTa = pos.filter((p) => p.actualTa).map((p) => shortDate(p.actualTa));

  const columns = GetIssueColumns({
    articleId,
    actualTa,
    poNumbers: pos.map((p) => p.po),
    onPatch: patch,
    onEdit: openForm,
    onDuplicate: (i) => updateWorkspace(articleId, (ws) => ({ issues: [{ ...i, id: newLocalId("iss"), createdAt: nowIso() }, ...ws.issues] })),
    onDelete: setDeleting,
  });

  return (
    <div>
      <DataTable
        columns={columns}
        data={pagination.pagedItems}
        totalItems={pagination.totalItems}
        currentPage={pagination.currentPage}
        itemsPerPage={pagination.itemsPerPage}
        onPageChange={pagination.setCurrentPage}
        setItemsPerPage={pagination.setItemsPerPage}
        icon={<AlertTriangle />}
        title="Issues"
        showSearch
        searchValue={search}
        onSearchChange={(e) => {
          setSearch(e.target.value);
          pagination.resetPage();
        }}
        searchPlaceholder="Search issue, status, comment…"
        isShowStatus={false}
        dense
        IsCreate
        createTitle="New Issue"
        setIsModalOpen={() => openForm()}
      />
      <FormProvider {...methods}>
        <IssueFormModal isOpen={formState.open} isEdit={!!formState.item} onSubmit={onSubmit} onCancel={() => setFormState({ open: false })} />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) updateWorkspace(articleId, (ws) => ({ issues: ws.issues.filter((i) => i.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title="Delete issue?"
        description="The claim and its comments will be removed."
      />
    </div>
  );
}
