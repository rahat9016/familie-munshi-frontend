"use client";

import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { ICellComment } from "@/src/types/common/cellComment";
import { IIssue } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import IssueFormModal from "./IssueFormModal";
import { IssueFormType, issueSchema } from "./Schema";
import { GetIssueColumns } from "./TableColumns/IssueColumns";
import { IssueFormState } from "./types";
import { toFormValues, toIssuePatch, toNewIssues } from "./utils/issueFormData";

/** Style → Issues: customer claims and how they are handled (review 09.12.26). */
export default function IssuesPage({ articleId }: { articleId: string }) {
  const { issues, pos } = useWorkspace(articleId);
  const [formState, setFormState] = useState<IssueFormState>({ open: false });
  const [deleting, setDeleting] = useState<IIssue>();
  const [search, setSearch] = useState("");
  const [commenting, setCommenting] = useState<{
    id: string;
    key: string;
    header: string;
  }>();
  const methods = useForm<IssueFormType>({
    resolver: yupResolver(issueSchema),
    defaultValues: toFormValues(),
  });

  const patch = (item: IIssue, p: Partial<IIssue>) =>
    updateWorkspace(articleId, (ws) => ({
      issues: patchById(ws.issues, item.id, p),
    }));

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
    updateWorkspace(articleId, (ws) => ({
      issues: [...created, ...ws.issues],
    }));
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
    return issues.filter(
      (i) =>
        !q ||
        `${i.issue} ${i.description} ${i.claimSubType} ${i.claimStatus} ${i.comment}`
          .toLowerCase()
          .includes(q)
    );
  }, [issues, search]);

  const poDate = (poId: string, actualTa: string) =>
    updateWorkspace(articleId, (ws) => ({
      pos: patchById(ws.pos, poId, { actualTa }),
    }));

  // A date picked before any PO was selected carries over to the new POs.
  const changePos = (item: IIssue, next: string[]) =>
    updateWorkspace(articleId, (ws) => ({
      issues: patchById(ws.issues, item.id, { pos: next }),
      pos: item.actualTa
        ? ws.pos.map((p) =>
            next.includes(p.po) && !item.pos.includes(p.po) && !p.actualTa
              ? { ...p, actualTa: item.actualTa ?? "" }
              : p
          )
        : ws.pos,
    }));

  const move = (ids: string[], targetId: string, after: boolean) =>
    updateWorkspace(articleId, (ws) => {
      const moving = ws.issues.filter((i) => ids.includes(i.id));
      const rest = ws.issues.filter((i) => !ids.includes(i.id));
      const at = rest.findIndex((i) => i.id === targetId) + (after ? 1 : 0);
      return { issues: [...rest.slice(0, at), ...moving, ...rest.slice(at)] };
    });

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => ({
      issues: ws.issues.map((i) => {
        if (i.id !== id) return i;
        const cellComments = { ...i.cellComments };
        if (comment) cellComments[key] = comment;
        else delete cellComments[key];
        return { ...i, cellComments };
      }),
    }));

  const columns = GetIssueColumns({
    articleId,
    pos,
    onPatch: patch,
    onPosChange: changePos,
    onPoDate: poDate,
    onEdit: openForm,
    onDuplicate: (i) =>
      updateWorkspace(articleId, (ws) => ({
        issues: [
          { ...i, id: newLocalId("iss"), createdAt: nowIso() },
          ...ws.issues,
        ],
      })),
    onDelete: setDeleting,
  });

  const commented = issues.find((i) => i.id === commenting?.id);

  return (
    <div>
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <h2 className="text-base font-semibold text-secondary">Issues</h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex h-11 w-72 max-w-full items-center gap-2 rounded-md border border-light-dark px-3">
              <Search className="size-4 text-secondary-gary" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search issue, status, comment…"
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
            <Button
              onClick={() => openForm()}
              className="h-11 gap-1.5 bg-primary text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> New Issue
            </Button>
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={filtered}
          emptyMessage="No issues found"
          onMove={search.trim() ? undefined : move}
          onEditComment={(row, column) =>
            setCommenting({
              id: row.id,
              key: column.key,
              header: column.header,
            })
          }
          onResetComment={(row, column) => setComment(row.id, column.key, null)}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.issue}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(
              commenting.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <IssueFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={() => setFormState({ open: false })}
        />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting)
            updateWorkspace(articleId, (ws) => ({
              issues: ws.issues.filter((i) => i.id !== deleting.id),
            }));
          setDeleting(undefined);
        }}
        title="Delete issue?"
        description="The claim and its comments will be removed."
      />
    </div>
  );
}
