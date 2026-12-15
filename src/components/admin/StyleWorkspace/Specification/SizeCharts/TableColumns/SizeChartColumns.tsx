import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { rangeSizes } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { Checkbox } from "@/src/components/ui/checkbox";
import { cn } from "@/src/lib/utils";
import { ISizeRange } from "@/src/types/sizeChart";
import { IStyleSizeChart } from "@/src/types/styleWorkspace";
import { CheckCircle2, Copy, Pencil, X } from "lucide-react";
import { ReactNode } from "react";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";

type Column = CommentGridColumn<IStyleSizeChart>;

export interface SizeChartRowActions {
  ranges: ISizeRange[];
  promoteStatus: string;
  onOpen: (chart: IStyleSizeChart) => void;
  onInspection: (chart: IStyleSizeChart, value: boolean) => void;
  onApprove: (chart: IStyleSizeChart) => void;
  onCopy: (chart: IStyleSizeChart) => void;
  onDelete: (chart: IStyleSizeChart) => void;
}

const SUB_RANGES = "Sub Size Ranges";

const text = (
  key: string,
  header: string,
  minWidth: string,
  value: (c: IStyleSizeChart) => string,
  extra: Partial<Column> = {}
): Column => ({
  key,
  header,
  minWidth,
  filterValue: value,
  render: (c) => <span className="text-xs text-secondary">{value(c)}</span>,
  ...extra,
});

const IconButton = ({
  title,
  label,
  className,
  onClick,
  children,
}: {
  title: string;
  label: string;
  className: string;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    title={title}
    aria-label={label}
    onClick={onClick}
    className={cn("inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-light", className)}
  >
    {children}
  </button>
);

export const GetSizeChartColumns = ({
  ranges,
  promoteStatus,
  onOpen,
  onInspection,
  onApprove,
  onCopy,
  onDelete,
}: SizeChartRowActions): Column[] => {
  const rangeOf = (c: IStyleSizeChart) => ranges.find((r) => r.id === c.sizeRangeId);
  return [
    {
      key: "number",
      header: "Size Chart",
      minWidth: "min-w-32",
      filterValue: (c) => c.number,
      render: (c) => (
        <button
          type="button"
          title="Open size chart"
          onClick={() => onOpen(c)}
          className="text-left text-xs font-semibold text-primary hover:underline"
        >
          {c.number}
        </button>
      ),
    },
    text("description", "Description", "min-w-44", (c) => c.info.description),
    {
      key: "inspectionRelevant",
      header: "Inspection Relevant",
      align: "center",
      minWidth: "min-w-28",
      filterValue: (c) => (c.inspectionRelevant ? "Yes" : "No"),
      render: (c) => (
        <Checkbox
          checked={c.inspectionRelevant}
          disabled={c.state !== "DRAFT"}
          aria-label={`Inspection relevant for ${c.number}`}
          onCheckedChange={(v) => onInspection(c, v === true)}
          className="mx-auto"
        />
      ),
    },
    text("comments", "Comments", "min-w-56", (c) => c.info.comments),
    text("selectedSizes", "Selected Sizes", "min-w-36", () => "", {
      filterValue: (c) => rangeSizes(rangeOf(c)),
      render: (c) => <span className="text-xs text-secondary">{rangeSizes(rangeOf(c)).join(", ")}</span>,
    }),
    text("sizeRange", "Size Range", "min-w-32", (c) => rangeOf(c)?.name ?? "", { group: SUB_RANGES }),
    text("baseSize", "Base Size", "min-w-24", (c) => rangeOf(c)?.defaultSize ?? "", { group: SUB_RANGES }),
    text("promoteStatus", "Promote Status", "min-w-32", () => promoteStatus),
    {
      key: "state",
      header: "State",
      minWidth: "min-w-28",
      filterValue: (c) => c.state,
      render: (c) => <StatusPill value={c.state} />,
    },
    text("revision", "Current Revision", "min-w-24", (c) => String(c.revision), { align: "center" }),
    text("revisionComment", "Revision Comment", "min-w-36", (c) => c.info.revisionComment),
    text("modifiedAt", "Modified", "min-w-36", (c) => dateTime(c.modifiedAt)),
    text("modifiedBy", "Modified By", "min-w-32", (c) => c.modifiedBy),
    text("stateModifiedAt", "State Modified Date", "min-w-36", (c) => dateTime(c.stateModifiedAt)),
    {
      key: "actions",
      header: "Actions",
      align: "right",
      minWidth: "min-w-36",
      commentable: false,
      render: (c) => (
        <div className="flex justify-end gap-0.5">
          {c.state !== "APPROVED" && (
            <IconButton title="Approve" label={`Approve ${c.number}`} className="hover:text-emerald-600" onClick={() => onApprove(c)}>
              <CheckCircle2 className="size-4" />
            </IconButton>
          )}
          <IconButton title="Open" label={`Open ${c.number}`} className="hover:text-primary" onClick={() => onOpen(c)}>
            <Pencil className="size-3.5" />
          </IconButton>
          <IconButton title="Copy" label={`Copy ${c.number}`} className="hover:text-primary" onClick={() => onCopy(c)}>
            <Copy className="size-3.5" />
          </IconButton>
          <IconButton title="Delete" label={`Delete ${c.number}`} className="text-rose-500 hover:text-rose-600" onClick={() => onDelete(c)}>
            <X className="size-4" />
          </IconButton>
        </div>
      ),
    },
  ];
};
