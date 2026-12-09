import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import {
  CLAIM_CLASSIFICATIONS,
  CLAIM_DECISIONS,
  CLAIM_DESIGNATIONS,
  CLAIM_STATUSES,
  IIssue,
  ISupplierPo,
} from "@/src/types/styleWorkspace";
import { Copy, Pencil, Trash2 } from "lucide-react";
import SelectCell from "../../shared/SelectCell";
import { shortDate } from "../../utils/workspaceUtils";
import { actualTaDates } from "../utils/issueFormData";
import { ActualTaCell, PoCell } from "./IssueCells";

type Column = CommentGridColumn<IIssue>;

/** String fields of an issue that a cell can show or edit. */
type TextKey = {
  [K in keyof IIssue]-?: IIssue[K] extends string ? K : never;
}[keyof IIssue];

export interface IssueRowActions {
  articleId: string;
  pos: ISupplierPo[];
  onPatch: (item: IIssue, patch: Partial<IIssue>) => void;
  onPosChange: (item: IIssue, pos: string[]) => void;
  onPoDate: (poId: string, date: string) => void;
  onEdit?: (item: IIssue) => void;
  onDuplicate?: (item: IIssue) => void;
  onDelete?: (item: IIssue) => void;
}

const text = (
  key: TextKey,
  header: string,
  minWidth: string,
  accent = false
): Column => ({
  key,
  header,
  minWidth,
  filterValue: (r) => r[key],
  render: (r) => (
    <span className={cn("text-xs", accent ? "text-primary" : "text-secondary")}>
      {r[key]}
    </span>
  ),
});

const list = (key: "sizes" | "productColors", header: string): Column => ({
  key,
  header,
  minWidth: "min-w-32",
  filterValue: (r) => r[key],
  render: (r) => (
    <span className="text-xs text-secondary">{r[key].join(", ")}</span>
  ),
});

/** Issue columns (PDF "Review of Issues" 09.12.26). */
export const GetIssueColumns = ({
  articleId,
  pos,
  onPatch,
  onPosChange,
  onPoDate,
  onEdit,
  onDuplicate,
  onDelete,
}: IssueRowActions): Column[] => {
  const longText = (
    key: "description" | "comment",
    header: string,
    placeholder: string
  ): Column => ({
    key,
    header,
    minWidth: "min-w-72",
    filterValue: (r) => r[key],
    render: (r) => (
      <InlineTextCell
        multiline
        value={r[key]}
        placeholder={placeholder}
        maxLength={5000}
        ariaLabel={header}
        className="text-xs"
        onCommit={(v) => onPatch(r, { [key]: v })}
      />
    ),
  });

  const select = (
    key: TextKey,
    header: string,
    options: readonly string[],
    minWidth: string
  ): Column => ({
    key,
    header,
    minWidth,
    filterValue: (r) => r[key],
    render: (r) => (
      <SelectCell
        label={header}
        value={r[key]}
        options={options}
        onChange={(v) => onPatch(r, { [key]: v })}
      />
    ),
  });

  return [
    {
      key: "actualTa",
      header: "Actual TA",
      minWidth: "min-w-40",
      filterValue: (r) => actualTaDates(r, pos).map(shortDate),
      render: (r) => (
        <ActualTaCell
          issue={r}
          pos={pos}
          onIssueDate={(actualTa) => onPatch(r, { actualTa })}
          onPoDate={onPoDate}
        />
      ),
    },
    text("claimSubType", "Claim SubType", "min-w-32"),
    {
      key: "style",
      header: "Style",
      minWidth: "min-w-28",
      filterValue: () => articleId,
      render: () => <span className="text-xs text-primary">{articleId}</span>,
    },
    {
      key: "pos",
      header: "PO",
      minWidth: "min-w-36",
      filterValue: (r) => r.pos,
      render: (r) => (
        <PoCell
          selected={r.pos}
          options={pos.map((p) => p.po)}
          onChange={(next) => onPosChange(r, next)}
        />
      ),
    },
    list("sizes", "Sizes"),
    list("productColors", "Product Colors"),
    text("issue", "Issue", "min-w-44", true),
    longText("description", "Description", "Describe the problem…"),
    select("claimStatus", "Claim Status", CLAIM_STATUSES, "min-w-40"),
    select("claimDecision", "Claim Decision", CLAIM_DECISIONS, "min-w-44"),
    select(
      "claimClassification",
      "Claim Classification",
      CLAIM_CLASSIFICATIONS,
      "min-w-56"
    ),
    longText("comment", "Comment", "Add comment…"),
    select("claimedBy", "Claimed by", CLAIM_DESIGNATIONS, "min-w-40"),
    text("owner", "Owner", "min-w-40"),
    text("branch", "Branch", "min-w-32"),
    text("supplier", "Supplier", "min-w-40", true),
    text("division", "Division", "min-w-28", true),
    text("season", "Season", "min-w-44", true),
    text("category", "Category", "min-w-28"),
    {
      key: "actions",
      header: "Actions",
      align: "right",
      commentable: false,
      render: (r) => (
        <RowActionsMenu
          label={`Actions for ${r.issue}`}
          actions={[
            {
              key: "edit",
              label: "Edit",
              icon: Pencil,
              onSelect: () => onEdit?.(r),
              hidden: !onEdit,
            },
            {
              key: "duplicate",
              label: "Duplicate",
              icon: Copy,
              onSelect: () => onDuplicate?.(r),
              hidden: !onDuplicate,
            },
            {
              key: "delete",
              label: "Delete",
              icon: Trash2,
              variant: "danger",
              onSelect: () => onDelete?.(r),
              hidden: !onDelete,
            },
          ]}
        />
      ),
    },
  ];
};
