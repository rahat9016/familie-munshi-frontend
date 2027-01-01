"use client";

import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Button } from "@/src/components/ui/button";
import { BadgeCheck, FileText, Loader2, Mail, Send, Trash2 } from "lucide-react";
import SectionCard from "../../shared/SectionCard";
import { mailtoFor } from "../../utils/pdfUtils";
import { dateTime } from "../../utils/workspaceUtils";
import { GetContractPdfColumns } from "./TableColumns/ContractPdfColumns";
import { ContractPdfPanelProps } from "./types";

/**
 * PDF side panel: Generate → the new contract below with ⋮ Issued / Approved
 * / Delete; issued and approved ones go to the History box.
 */
export default function ContractPdfPanel({
  draft,
  history,
  busy,
  mailSubject,
  onGenerate,
  onView,
  onDraftAction,
  onHistoryAction,
  onMove,
  onEditComment,
  onResetComment,
}: ContractPdfPanelProps) {
  const columns = GetContractPdfColumns({ onView, onAction: onHistoryAction });

  return (
    <SectionCard title="PDF" className="h-fit" bodyClassName="space-y-3 p-4">
      <Button type="button" disabled={busy} onClick={onGenerate} className="h-11 w-full bg-primary text-white hover:bg-primary/90 cursor-pointer">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
        Generate
      </Button>

      {draft ? (
        <div data-testid="contract-draft" className="space-y-2 rounded-md border border-light-dark p-3 text-xs">
          <div className="flex items-start gap-2">
            <button
              type="button"
              onClick={() => onView(draft)}
              className="min-w-0 flex-1 cursor-pointer text-left text-sm font-semibold text-emerald-700 underline [overflow-wrap:anywhere] hover:text-emerald-800"
            >
              {draft.pdf.name.replace(/\.pdf$/i, "")}
            </button>
            <RowActionsMenu
              label={`Actions for ${draft.pdf.name}`}
              actions={[
                { key: "issued", label: "Issued", icon: Send, onSelect: () => onDraftAction("ISSUED") },
                { key: "approved", label: "Approved", icon: BadgeCheck, onSelect: () => onDraftAction("APPROVED") },
                { key: "delete", label: "Delete", icon: Trash2, onSelect: () => onDraftAction("DELETE"), variant: "danger" },
              ]}
            />
          </div>
          <p className="text-secondary-gary">
            {dateTime(draft.pdf.createdAt)} · {draft.poType}
          </p>
          <a
            href={mailtoFor(mailSubject, "Dear Supplier,\n\nplease find the sales contract attached.\n\nBest regards\nFamilie Munshi")}
            className="inline-flex items-center gap-1 font-medium text-secondary hover:text-primary"
          >
            <Mail className="size-3.5" /> pls share it by official Email
          </a>
        </div>
      ) : (
        <p className="text-xs text-secondary-gary">No new PDF. Generate one, then mark it Issued or Approved.</p>
      )}

      <div data-testid="contract-history" className="space-y-2 border-t border-light-dark pt-3">
        <p className="text-center text-base font-bold tracking-wide text-secondary">HISTORY</p>
        <CommentGrid
          columns={columns}
          rows={history}
          emptyMessage="No issued or approved contracts yet"
          onMove={onMove}
          onEditComment={(row, column) => onEditComment(row, column.key, column.header)}
          onResetComment={(row, column) => onResetComment(row, column.key)}
        />
      </div>
    </SectionCard>
  );
}
