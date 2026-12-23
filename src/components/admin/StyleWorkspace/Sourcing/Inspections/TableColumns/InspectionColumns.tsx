import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import { IInspection } from "@/src/types/styleWorkspace";
import { Pencil, Trash2 } from "lucide-react";
import SelectCell from "../../../shared/SelectCell";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import InspectionImagesCell from "../InspectionImagesCell";
import PassedColorwaysCell from "../PassedColorwaysCell";
import SearchCheckSelect, { joinPicked, splitPicked } from "../../../shared/SearchCheckSelect";
import { TEST_RESULTS } from "../utils/inspectionFormData";
import { passedColorwaysOf } from "../utils/inspectionRules";

type Column<T extends IInspection = IInspection> = CommentGridColumn<T>;

type TextKey = "inspectedBy" | "productType" | "branch" | "colorway" | "sizes" | "batch";
type TestKey = "washTest" | "opticalTest" | "msmtTest";

export interface InspectionRowActions<T extends IInspection = IInspection> {
  isSelected: (inspection: T) => boolean;
  onToggleSelect: (inspection: T) => void;
  onPatch: (inspection: T, patch: Partial<IInspection>) => void;
  /** Colorways offered in Passed Colorways (FGI). */
  passedOptionsOf: (inspection: T) => string[];
  /** Supplier names to search and tick in the Supplier Name cell. */
  supplierOptions: string[];
  onEdit?: (inspection: T) => void;
  onDelete?: (inspection: T) => void;
}

const text = (key: TextKey, header: string, minWidth: string, accent = false): Column => ({
  key,
  header,
  minWidth,
  filterValue: (r) => r[key],
  render: (r) => (
    <span className={cn("text-xs break-words", accent ? "text-primary" : "text-secondary")}>{r[key]}</span>
  ),
});

export const GetInspectionColumns = <T extends IInspection>({
  isSelected,
  onToggleSelect,
  onPatch,
  passedOptionsOf,
  supplierOptions,
  onEdit,
  onDelete,
}: InspectionRowActions<T>): Column<T>[] => {
  const test = (key: TestKey, header: string): Column<T> => ({
    key,
    header,
    minWidth: "min-w-36",
    filterValue: (r) => r[key],
    render: (r) => (
      <SelectCell pill label={header} value={r[key]} options={TEST_RESULTS} onChange={(v) => onPatch(r, { [key]: v })} />
    ),
  });

  return [
    {
      key: "date",
      header: "Inspection Date",
      minWidth: "min-w-36",
      filterValue: (r) => dateTime(r.date),
      render: (r) => <span className="text-xs text-secondary">{dateTime(r.date)}</span>,
    },
    text("inspectedBy", "Inspected By", "min-w-36", true),
    {
      key: "articlePoColor",
      header: "Article-PO-Color",
      minWidth: "min-w-52",
      filterValue: (r) => r.articlePoColor,
      render: (r) => (
        <label className="flex cursor-pointer items-start gap-2 text-xs text-primary">
          <input
            type="checkbox"
            checked={isSelected(r)}
            onChange={() => onToggleSelect(r)}
            aria-label={`Show quality checkpoints of ${r.articlePoColor}`}
            className="mt-0.5 size-3.5 accent-primary"
          />
          <span className="break-all">{r.articlePoColor}</span>
        </label>
      ),
    },
    text("productType", "Product Type", "min-w-32"),
    text("branch", "Branch", "min-w-28"),
    {
      key: "supplier",
      header: "Supplier Name",
      minWidth: "min-w-44",
      filterValue: (r) => splitPicked(r.supplier),
      render: (r) => (
        <SearchCheckSelect
          label={`Supplier · ${r.articlePoColor}`}
          value={splitPicked(r.supplier)}
          options={supplierOptions}
          onChange={(v) => onPatch(r, { supplier: joinPicked(v) })}
        />
      ),
    },
    text("colorway", "Colorway", "min-w-24", true),
    text("sizes", "Sizes", "min-w-36"),
    {
      key: "state",
      header: "State",
      minWidth: "min-w-28",
      filterValue: (r) => r.state,
      render: (r) => <StatusPill value={r.state} />,
    },
    text("batch", "Inspection Batches", "min-w-32", true),
    {
      key: "passedColorways",
      header: "Passed Colorways (FGI)",
      minWidth: "min-w-36",
      filterValue: (r) => passedColorwaysOf(r).join(", "),
      render: (r) => (
        <PassedColorwaysCell
          value={passedColorwaysOf(r)}
          options={passedOptionsOf(r)}
          label={`Passed colorways · ${r.articlePoColor}`}
          onChange={(passedColorways) => onPatch(r, { passedColorways })}
        />
      ),
    },
    test("washTest", "Wash Test Result"),
    test("opticalTest", "Optical Test Result"),
    test("msmtTest", "MSMT Test Result"),
    {
      key: "images",
      header: "Image",
      minWidth: "min-w-44",
      filterValue: (r) => (r.images ?? []).map((i) => i.name).join(", "),
      render: (r) => (
        <InspectionImagesCell
          images={r.images ?? []}
          label={`Pictures · ${r.articlePoColor}`}
          onChange={(images) => onPatch(r, { images })}
        />
      ),
    },
    {
      key: "comment",
      header: "Comment",
      minWidth: "min-w-64",
      filterValue: (r) => r.comment ?? "",
      render: (r) => (
        <InlineTextCell
          multiline
          value={r.comment ?? ""}
          placeholder="Add comment…"
          maxLength={2000}
          className="text-xs"
          ariaLabel="Comment"
          onCommit={(comment) => onPatch(r, { comment })}
        />
      ),
    },
    {
      key: "actions",
      header: "Action",
      align: "right",
      commentable: false,
      render: (r) => (
        <RowActionsMenu
          label={`Actions for ${r.articlePoColor}`}
          actions={[
            { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(r), hidden: !onEdit },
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
