import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ISample, PromoteStatus, SAMPLE_REQUEST_STATUSES, SampleRequestStatus } from "@/src/types/styleWorkspace";
import { Pencil, Trash2 } from "lucide-react";
import MultiSelectCell from "../../../../shared/MultiSelectCell";
import SelectCell from "../../../../shared/SelectCell";
import { shortDate, splitList } from "../../../../utils/workspaceUtils";

type Column = CommentGridColumn<ISample>;

export interface RequestSampleRowActions {
  articleId: string;
  /** Shown in Status: the style's Promote Status (Properties page). */
  promoteStatus: PromoteStatus;
  /** Active colorways of the style. */
  colorwayOptions: string[];
  /** Sizes of the style (Properties). */
  sizeOptions: string[];
  onPatch: (sample: ISample, patch: Partial<ISample>) => void;
  onEdit?: (sample: ISample) => void;
  onDelete?: (sample: ISample) => void;
}

/** Samples of one supplier request (review 28.12.2026). */
export const GetRequestSampleColumns = ({
  articleId,
  promoteStatus,
  colorwayOptions,
  sizeOptions,
  onPatch,
  onEdit,
  onDelete,
}: RequestSampleRowActions): Column[] => {
  const date = (key: "planHandoverDate" | "receivedDate" | "reviewDate", header: string): Column => ({
    key,
    header,
    minWidth: "min-w-36",
    filterValue: (r) => shortDate(r[key]),
    render: (r) => (
      <input
        type="date"
        aria-label={`${header} of ${r.name}`}
        value={r[key] ?? ""}
        onChange={(e) => onPatch(r, { [key]: e.target.value })}
        className="h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary outline-none hover:border-light-dark focus:border-primary focus:bg-white"
      />
    ),
  });
  const list = (key: "colorway" | "size", header: string, minWidth: string, options: string[], accent = false): Column => ({
    key,
    header,
    minWidth,
    filterValue: (r) => splitList(r[key]),
    render: (r) => (
      <MultiSelectCell label={`${header} of ${r.name}`} value={r[key]} options={options} accent={accent} onChange={(value) => onPatch(r, { [key]: value })} />
    ),
  });
  const plain = (key: "name" | "type" | "supplier", header: string, minWidth: string, accent = false): Column => ({
    key,
    header,
    minWidth,
    filterValue: (r) => r[key],
    render: (r) => <span className={accent ? "text-xs text-primary" : "text-xs text-secondary"}>{r[key]}</span>,
  });

  return [
    {
      key: "style",
      header: "Style",
      minWidth: "min-w-20",
      filterValue: () => articleId,
      render: () => <span className="text-xs text-primary">{articleId}</span>,
    },
    plain("name", "Sample", "min-w-56", true),
    date("planHandoverDate", "Plan Handover Date"),
    list("colorway", "Color", "min-w-28", colorwayOptions, true),
    list("size", "Size", "min-w-24", sizeOptions),
    {
      key: "quantity",
      header: "Requested Qty",
      align: "right",
      minWidth: "min-w-28",
      filterValue: (r) => String(r.quantity),
      render: (r) => <span className="text-xs text-secondary">{r.quantity}</span>,
    },
    {
      key: "specialInstructions",
      header: "Special Instructions",
      minWidth: "min-w-52",
      filterValue: (r) => r.specialInstructions,
      render: (r) => (
        <InlineTextCell
          multiline
          value={r.specialInstructions}
          placeholder="Type instructions…"
          maxLength={500}
          className="text-xs"
          ariaLabel={`Special instructions of ${r.name}`}
          onCommit={(value) => onPatch(r, { specialInstructions: value })}
        />
      ),
    },
    plain("type", "Type", "min-w-36"),
    {
      key: "status",
      header: "Status",
      minWidth: "min-w-40",
      filterValue: () => promoteStatus,
      render: () => <span className="text-xs text-secondary">{promoteStatus}</span>,
    },
    date("receivedDate", "Received Date"),
    date("reviewDate", "Review Date"),
    {
      key: "requestStatus",
      header: "Sample Request Status",
      minWidth: "min-w-40",
      filterValue: (r) => r.requestStatus,
      render: (r) => (
        <SelectCell
          pill
          clearable={false}
          label={`Sample request status of ${r.name}`}
          value={r.requestStatus}
          options={SAMPLE_REQUEST_STATUSES}
          onChange={(v) => onPatch(r, { requestStatus: v as SampleRequestStatus })}
        />
      ),
    },
    plain("supplier", "Supplier", "min-w-36", true),
    {
      key: "actions",
      header: "Action",
      align: "right",
      commentable: false,
      render: (r) => (
        <RowActionsMenu
          label={`Actions for ${r.name}`}
          actions={[
            { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
            { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(r), hidden: !onDelete },
          ]}
        />
      ),
    },
  ];
};
