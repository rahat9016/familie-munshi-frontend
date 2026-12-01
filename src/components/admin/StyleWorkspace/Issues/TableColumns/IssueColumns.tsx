import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ColumnDef } from "@/src/components/ui/data-table";
import { CLAIM_CLASSIFICATIONS, CLAIM_DECISIONS, CLAIM_STATUSES, IIssue } from "@/src/types/styleWorkspace";
import { Copy, Pencil, Trash2 } from "lucide-react";

export interface IssueRowActions {
  articleId: string;
  actualTa: string[];
  poNumbers: string[];
  onPatch: (item: IIssue, patch: Partial<IIssue>) => void;
  onEdit?: (item: IIssue) => void;
  onDuplicate?: (item: IIssue) => void;
  onDelete?: (item: IIssue) => void;
}

const t = (v: unknown) => <span className="text-xs text-secondary">{String(v ?? "")}</span>;
const lines = (v: string[]) => <span className="block min-w-24 text-xs text-secondary">{v.join(" / ")}</span>;

const Select = ({ value, options, onChange, label }: { value: string; options: readonly string[]; onChange: (v: string) => void; label: string }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className="h-8 w-44 rounded border border-light-dark bg-white px-1 text-xs"
  >
    <option value="">—</option>
    {options.map((o) => <option key={o} value={o}>{o}</option>)}
  </select>
);

export const GetIssueColumns = ({ articleId, actualTa, poNumbers, onPatch, onEdit, onDuplicate, onDelete }: IssueRowActions): ColumnDef<IIssue>[] => [
  { header: "Actual TA", accessorKey: "createdAt", cell: () => lines(actualTa) },
  { header: "Claim SubType", accessorKey: "claimSubType", cell: t },
  { header: "Style", accessorKey: "id", cell: () => <span className="text-xs text-primary">{articleId}</span> },
  {
    header: "PO",
    accessorKey: "pos",
    cell: (_v, r) => (
      <select
        aria-label="PO"
        multiple
        value={r.pos}
        onChange={(e) => onPatch(r, { pos: Array.from(e.target.selectedOptions).map((o) => o.value) })}
        className="h-16 w-28 rounded border border-light-dark bg-white text-xs text-primary"
      >
        {poNumbers.map((p) => <option key={p}>{p}</option>)}
      </select>
    ),
  },
  { header: "Sizes", accessorKey: "sizes", cell: (v) => lines(v as string[]) },
  { header: "Product Colors", accessorKey: "productColors", cell: (v) => lines(v as string[]) },
  { header: "Issue", accessorKey: "issue", wrap: true, cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  {
    header: "Description",
    accessorKey: "description",
    noPadding: true,
    cell: (_v, r) => <InlineTextCell value={r.description} placeholder="Describe the problem…" maxLength={500} className="min-w-52 text-xs" onCommit={(description) => onPatch(r, { description })} />,
  },
  { header: "Claim Status", accessorKey: "claimStatus", cell: (_v, r) => <Select label="Claim status" value={r.claimStatus} options={CLAIM_STATUSES} onChange={(claimStatus) => onPatch(r, { claimStatus })} /> },
  { header: "Claim Decision", accessorKey: "claimDecision", cell: (_v, r) => <Select label="Claim decision" value={r.claimDecision} options={CLAIM_DECISIONS} onChange={(claimDecision) => onPatch(r, { claimDecision })} /> },
  { header: "Claim Classification", accessorKey: "claimClassification", cell: (_v, r) => <Select label="Claim classification" value={r.claimClassification} options={CLAIM_CLASSIFICATIONS} onChange={(claimClassification) => onPatch(r, { claimClassification })} /> },
  {
    header: "Comment",
    accessorKey: "comment",
    noPadding: true,
    cell: (_v, r) => <InlineTextCell value={r.comment} placeholder="Add comment…" maxLength={500} className="min-w-52 text-xs" onCommit={(comment) => onPatch(r, { comment })} />,
  },
  { header: "Claimed by", accessorKey: "claimedBy", cell: t },
  { header: "Owner", accessorKey: "owner", cell: t },
  { header: "Branch", accessorKey: "branch", cell: t },
  { header: "Supplier", accessorKey: "supplier", cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Division", accessorKey: "division", cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Season", accessorKey: "season", cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Category", accessorKey: "category", cell: t },
  {
    header: "Actions",
    accessorKey: "owner",
    align: "right",
    cell: (_v, r) => (
      <RowActionsMenu
        label={`Actions for ${r.issue}`}
        actions={[
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
          { key: "dup", label: "Duplicate", icon: Copy, onSelect: () => onDuplicate?.(r), hidden: !onDuplicate },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
        ]}
      />
    ),
  },
];
