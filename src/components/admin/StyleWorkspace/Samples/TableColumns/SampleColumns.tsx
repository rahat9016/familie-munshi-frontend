import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import { ISample, IStyleReview } from "@/src/types/styleWorkspace";
import { MessageSquarePlus, Pencil, Trash2 } from "lucide-react";
import StatusPill from "../../shared/StatusPill";
import { shortDate } from "../../utils/workspaceUtils";

export interface SampleRowActions {
  reviewsOf: (sample: ISample) => IStyleReview[];
  onOpenReview: (review: IStyleReview) => void;
  onAddReview?: (sample: ISample) => void;
  onEdit?: (sample: ISample) => void;
  onDelete?: (sample: ISample) => void;
  onPatch: (sample: ISample, patch: Partial<ISample>) => void;
}

const text = (v: unknown) => <span className="text-xs text-secondary">{(v as string) || ""}</span>;

const IconBtn = ({
  title,
  onClick,
  children,
  tone = "default",
}: {
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  tone?: "default" | "danger" | "accent";
}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    onClick={onClick}
    className={
      tone === "danger"
        ? "inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-rose-50 hover:text-rose-500"
        : tone === "accent"
          ? "inline-flex size-7 items-center justify-center rounded bg-yellow-300 text-secondary hover:bg-yellow-400"
          : "inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-light hover:text-primary"
    }
  >
    {children}
  </button>
);

export const GetSampleColumns = ({
  reviewsOf,
  onOpenReview,
  onAddReview,
  onEdit,
  onDelete,
  onPatch,
}: SampleRowActions): ColumnDef<ISample>[] => [
  {
    header: "Sample",
    accessorKey: "name",
    wrap: true,
    cell: (v) => <span className="block min-w-40 text-xs font-medium text-primary">{v as string}</span>,
  },
  {
    header: "Sample Interface Trigger",
    accessorKey: "interfaceTrigger",
    align: "center",
    cell: (_v, row) => (
      <Checkbox
        checked={row.interfaceTrigger}
        onCheckedChange={(c) => onPatch(row, { interfaceTrigger: c === true })}
        aria-label="Sample interface trigger"
      />
    ),
  },
  { header: "Supplier ID", accessorKey: "supplierId", cell: text },
  { header: "Type", accessorKey: "type", wrap: true, cell: text },
  {
    header: "Sample Request Status",
    accessorKey: "requestStatus",
    cell: (v) => <StatusPill value={v as string} />,
  },
  { header: "Supplier Request", accessorKey: "supplierRequest", wrap: true, cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Colorway", accessorKey: "colorway", cell: (v) => <span className="text-xs text-primary">{v as string}</span> },
  { header: "Size", accessorKey: "size", cell: text },
  { header: "Requested Qty", accessorKey: "quantity", align: "right", cell: text },
  {
    header: "Special Instructions",
    accessorKey: "specialInstructions",
    noPadding: true,
    cell: (_v, row) => (
      <InlineTextCell
        value={row.specialInstructions}
        placeholder="Type instructions…"
        maxLength={300}
        className="min-w-48 text-xs"
        ariaLabel={`Special instructions for ${row.name}`}
        onCommit={(specialInstructions) => onPatch(row, { specialInstructions })}
      />
    ),
  },
  { header: "Supplier PO", accessorKey: "supplierPo", cell: text },
  { header: "Plan Handover Date", accessorKey: "planHandoverDate", cell: (v) => text(shortDate(v as string)) },
  { header: "Sample Approval Status", accessorKey: "approvalStatus", cell: (v) => <StatusPill value={v as string} /> },
  { header: "Received Date", accessorKey: "receivedDate", cell: (v) => text(shortDate(v as string)) },
  { header: "Review Date", accessorKey: "reviewDate", cell: (v) => text(shortDate(v as string)) },
  { header: "Responsible Users", accessorKey: "responsibleUsers", cell: text },
  {
    header: "Data Sheets",
    accessorKey: "id",
    wrap: true,
    cell: (_v, row) => (
      <div className="flex min-w-36 flex-col items-start gap-1">
        {reviewsOf(row).map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onOpenReview(r)}
            className="rounded bg-yellow-200 px-1.5 py-0.5 text-left text-xs font-medium text-secondary hover:bg-yellow-300"
          >
            {r.name}
          </button>
        ))}
      </div>
    ),
  },
  {
    header: "Actions",
    accessorKey: "createdAt",
    align: "right",
    cell: (_v, row) => (
      <div className="flex justify-end gap-1">
        {onEdit && (
          <IconBtn title="Edit sample" onClick={() => onEdit(row)}>
            <Pencil className="size-3.5" />
          </IconBtn>
        )}
        {onAddReview && (
          <IconBtn title="Add Data Sheet comment" tone="accent" onClick={() => onAddReview(row)}>
            <MessageSquarePlus className="size-3.5" />
          </IconBtn>
        )}
        {onDelete && (
          <IconBtn title="Delete sample" tone="danger" onClick={() => onDelete(row)}>
            <Trash2 className="size-3.5" />
          </IconBtn>
        )}
      </div>
    ),
  },
];
