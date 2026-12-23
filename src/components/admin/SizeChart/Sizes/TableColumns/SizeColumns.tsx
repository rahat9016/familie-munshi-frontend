import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import {
  ISize,
  SIZE_TYPE_KEYS,
  SIZE_TYPE_LABELS,
  SizeTypeKey,
} from "@/src/types/sizeChart";
import { Pencil, Trash2 } from "lucide-react";
import { DIMENSION_BADGE } from "../utils/sizeFormData";

export interface SizeRowActions {
  onEdit?: (item: ISize) => void;
  onDelete?: (item: ISize) => void;
  /** Price Tag tick — omitted = read-only checkbox. */
  onTogglePriceTag?: (item: ISize, checked: boolean) => void;
}

/** One regional size column under the "Size Type" group header. */
const sizeTypeColumn = (key: SizeTypeKey): CommentGridColumn<ISize> => ({
  key: `sizeType:${key}`,
  header: SIZE_TYPE_LABELS[key],
  group: "Size Type",
  align: "center",
  filterValue: (row) => row.sizeTypes[key] ?? "",
  render: (row) => (
    <span className="text-sm text-secondary">{row.sizeTypes[key] || ""}</span>
  ),
});

export const GetSizeColumns = ({
  onEdit,
  onDelete,
  onTogglePriceTag,
}: SizeRowActions = {}): CommentGridColumn<ISize>[] => [
  {
    key: "name",
    header: "Size",
    filterValue: (row) => row.name,
    render: (row) => (
      <span className="text-sm font-semibold text-secondary">{row.name}</span>
    ),
  },
  ...SIZE_TYPE_KEYS.map(sizeTypeColumn),
  {
    key: "dimensionType",
    header: "Dimension Type",
    align: "center",
    filterValue: (row) => row.dimensionType,
    render: (row) => (
      <span
        className={`inline-flex h-8 min-w-24 items-center justify-center rounded-full px-4 text-sm font-medium ${
          DIMENSION_BADGE[row.dimensionType]
        }`}
      >
        {row.dimensionType}
      </span>
    ),
  },
  {
    key: "priceTag",
    header: "Price Tag",
    align: "center",
    filterValue: (row) => (row.priceTag ? "Yes" : "No"),
    render: (row) => (
      <Checkbox
        checked={row.priceTag}
        disabled={!onTogglePriceTag}
        onCheckedChange={(checked) => onTogglePriceTag?.(row, checked === true)}
        aria-label={`Show size ${row.name} on price tags`}
        title="Tick to send this size to the website price tag"
        className="mx-auto size-5 cursor-pointer"
      />
    ),
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (row) => (
      <RowActionsMenu
        label={`Actions for size ${row.name}`}
        actions={[
          {
            key: "edit",
            label: "Edit",
            icon: Pencil,
            onSelect: () => onEdit?.(row),
            hidden: !onEdit,
          },
          {
            key: "delete",
            label: "Delete",
            icon: Trash2,
            variant: "danger",
            onSelect: () => onDelete?.(row),
            hidden: !onDelete,
          },
        ]}
      />
    ),
  },
];
