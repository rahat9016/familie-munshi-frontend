import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import {
  ISample,
  IStyleReview,
  SAMPLE_APPROVAL_STATUSES,
  SAMPLE_REQUEST_STATUSES,
  SampleApprovalStatus,
  SampleRequestStatus,
  SR_TEMPLATES,
} from "@/src/types/styleWorkspace";
import { MessageSquarePlus, Pencil, Trash2 } from "lucide-react";
import MultiSelectCell from "../../shared/MultiSelectCell";
import SelectCell from "../../shared/SelectCell";
import { shortDate, splitList } from "../../utils/workspaceUtils";

type Column = CommentGridColumn<ISample>;

type TextKey =
  | "name"
  | "type"
  | "supplierPo"
  | "responsibleUsers";

type ListKey = "supplierRequest" | "colorway" | "size";

type DateKey =
  | "planHandoverDate"
  | "receivedDate"
  | "reviewDate"
  | "actualHandoverDate";

export interface SampleRowActions {
  /** Choices of the style itself. */
  colorwayOptions: string[];
  sizeOptions: string[];
  reviewsOf: (sample: ISample) => IStyleReview[];
  onOpenReview: (review: IStyleReview) => void;
  onAddReview?: (sample: ISample) => void;
  onEdit?: (sample: ISample) => void;
  onDelete?: (sample: ISample) => void;
  onPatch: (sample: ISample, patch: Partial<ISample>) => void;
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

export const GetSampleColumns = ({
  colorwayOptions,
  sizeOptions,
  reviewsOf,
  onOpenReview,
  onAddReview,
  onEdit,
  onDelete,
  onPatch,
}: SampleRowActions): Column[] => {
  const date = (key: DateKey, header: string): Column => ({
    key,
    header,
    minWidth: "min-w-36",
    filterValue: (r) => shortDate(r[key]),
    render: (r) => (
      <input
        type="date"
        aria-label={header}
        value={r[key] ?? ""}
        onChange={(e) => onPatch(r, { [key]: e.target.value })}
        className="h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary outline-none hover:border-light-dark focus:border-primary focus:bg-white"
      />
    ),
  });

  const list = (
    key: ListKey,
    header: string,
    minWidth: string,
    options: readonly string[],
    accent = false
  ): Column => ({
    key,
    header,
    minWidth,
    filterValue: (r) => splitList(r[key]),
    render: (r) => (
      <MultiSelectCell
        label={header}
        value={r[key]}
        options={options}
        accent={accent}
        onChange={(value) => onPatch(r, { [key]: value })}
      />
    ),
  });

  const longText = (
    key: "specialInstructions" | "delayReason",
    header: string,
    placeholder: string
  ): Column => ({
    key,
    header,
    minWidth: "min-w-52",
    filterValue: (r) => r[key] ?? "",
    render: (r) => (
      <InlineTextCell
        multiline
        value={r[key] ?? ""}
        placeholder={placeholder}
        maxLength={500}
        className="text-xs"
        ariaLabel={header}
        onCommit={(value) => onPatch(r, { [key]: value })}
      />
    ),
  });

  return [
    text("name", "Sample", "min-w-48", true),
    text("type", "Type", "min-w-36"),
    {
      key: "requestStatus",
      header: "Sample Request Status",
      minWidth: "min-w-40",
      filterValue: (r) => r.requestStatus,
      render: (r) => (
        <SelectCell
          pill
          clearable={false}
          label="Sample request status"
          value={r.requestStatus}
          options={SAMPLE_REQUEST_STATUSES}
          onChange={(v) =>
            onPatch(r, { requestStatus: v as SampleRequestStatus })
          }
        />
      ),
    },
    list("supplierRequest", "Supplier Request", "min-w-40", SR_TEMPLATES, true),
    list("colorway", "Colorway", "min-w-28", colorwayOptions, true),
    list("size", "Size", "min-w-24", sizeOptions),
    {
      key: "quantity",
      header: "Requested Qty",
      align: "right",
      minWidth: "min-w-28",
      filterValue: (r) => String(r.quantity),
      render: (r) => <span className="text-xs text-secondary">{r.quantity}</span>,
    },
    longText("specialInstructions", "Special Instructions", "Type instructions…"),
    text("supplierPo", "Supplier PO", "min-w-32"),
    date("planHandoverDate", "Plan Handover Date"),
    {
      key: "approvalStatus",
      header: "Sample Approval Status",
      minWidth: "min-w-44",
      filterValue: (r) => r.approvalStatus,
      render: (r) => (
        <SelectCell
          pill
          label="Sample approval status"
          value={r.approvalStatus}
          options={SAMPLE_APPROVAL_STATUSES.filter(Boolean)}
          onChange={(v) =>
            onPatch(r, { approvalStatus: v as SampleApprovalStatus })
          }
        />
      ),
    },
    date("receivedDate", "Received Date"),
    date("reviewDate", "Review Date"),
    text("responsibleUsers", "Responsible Users", "min-w-36"),
    {
      key: "dataSheets",
      header: "Data Sheets",
      minWidth: "min-w-48",
      filterValue: (r) => reviewsOf(r).map((v) => v.name),
      render: (r) => (
        <div className="flex flex-col items-start gap-1">
          {reviewsOf(r).map((v) => (
            <button
              key={v.id}
              type="button"
              title="Open canvas"
              onClick={() => onOpenReview(v)}
              className={cn(
                "rounded px-1.5 py-0.5 text-left text-xs font-medium text-secondary",
                v.state === "Approved"
                  ? "bg-emerald-200 hover:bg-emerald-300"
                  : "bg-yellow-200 hover:bg-yellow-300"
              )}
            >
              {v.name}
            </button>
          ))}
        </div>
      ),
    },
    {
      key: "dataSheetType",
      header: "Data Sheet Type",
      minWidth: "min-w-32",
      filterValue: (r) => (reviewsOf(r).length ? "Style Review" : ""),
      render: (r) => (
        <span className="text-xs text-secondary">
          {reviewsOf(r).length > 0 && "Style Review"}
        </span>
      ),
    },
    date("actualHandoverDate", "Actual Handover Date"),
    longText("delayReason", "Delay Reason", "Add reason…"),
    {
      key: "actions",
      header: "Actions",
      align: "right",
      commentable: false,
      render: (r) => (
        <RowActionsMenu
          label={`Actions for ${r.name}`}
          actions={[
            {
              key: "edit",
              label: "Edit",
              icon: Pencil,
              onSelect: () => onEdit?.(r),
              hidden: !onEdit,
            },
            {
              key: "review",
              label: "Add Data Sheet comment",
              icon: MessageSquarePlus,
              onSelect: () => onAddReview?.(r),
              hidden: !onAddReview,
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
