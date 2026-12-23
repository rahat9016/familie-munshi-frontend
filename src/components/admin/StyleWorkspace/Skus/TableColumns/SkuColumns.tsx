import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { cn } from "@/src/lib/utils";
import { IStyleSku } from "@/src/types/styleWorkspace";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { dateTime } from "../../utils/workspaceUtils";

type Column = CommentGridColumn<IStyleSku>;

export interface SkuRowActions {
  /** Is this colorway active on the style's Colorways tab? */
  isColorwayActive: (colorway: string) => boolean;
  colorwayHref: (colorway: string) => string | undefined;
  /** Pieces of this colorway + size in every branch's Boxes. */
  storeQty: (sku: IStyleSku) => number;
  /** Own Total Order Qty plus what the style's Supplier POs order of this SKU. */
  orderQty: (sku: IStyleSku) => number;
  onToggleActive: (sku: IStyleSku) => void;
  onEdit?: (sku: IStyleSku) => void;
  onDelete?: (sku: IStyleSku) => void;
}

const yesNo = (value: boolean) => (value ? "Yes" : "No");

const text = (
  key: string,
  header: string,
  minWidth: string,
  value: (sku: IStyleSku) => string,
  options: { accent?: boolean; align?: Column["align"] } = {}
): Column => ({
  key,
  header,
  minWidth,
  align: options.align,
  filterValue: value,
  render: (r) => (
    <span className={cn("text-xs", options.accent ? "text-primary" : "text-secondary")}>
      {value(r)}
    </span>
  ),
});

export const GetSkuColumns = ({
  isColorwayActive,
  colorwayHref,
  storeQty,
  orderQty,
  onToggleActive,
  onEdit,
  onDelete,
}: SkuRowActions): Column[] => [
  {
    key: "active",
    header: "Active",
    minWidth: "min-w-20",
    align: "center",
    filterValue: (r) => yesNo(r.active),
    render: (r) => (
      <Checkbox
        checked={r.active}
        onCheckedChange={() => onToggleActive(r)}
        aria-label={`${r.styleSku} active`}
        className="cursor-pointer"
      />
    ),
  },
  text("styleSku", "Style SKU", "min-w-40", (r) => r.styleSku, { accent: true }),
  {
    key: "colorway",
    header: "Colorway",
    minWidth: "min-w-28",
    filterValue: (r) => r.colorway,
    render: (r) => {
      const href = colorwayHref(r.colorway);
      return href ? (
        <Link href={href} className="text-xs text-primary hover:underline">
          {r.colorway}
        </Link>
      ) : (
        <span className="text-xs text-secondary">{r.colorway}</span>
      );
    },
  },
  {
    key: "colorwayActive",
    header: "Active",
    minWidth: "min-w-20",
    align: "center",
    filterValue: (r) => yesNo(isColorwayActive(r.colorway)),
    render: (r) => (
      <span title="Colorway status, set on the Colorways tab">
        <Checkbox
          checked={isColorwayActive(r.colorway)}
          disabled
          aria-label={`Colorway ${r.colorway} active`}
        />
      </span>
    ),
  },
  text("size", "Size", "min-w-20", (r) => r.size),
  // Sourcing → Orders: every Supplier PO's quantity adds up here (client review 20.12.2026).
  text("totalOrderQty", "Total Order Qty", "min-w-28", (r) => String(orderQty(r)), { align: "right" }),
  text("variantSample", "Variant # Sample", "min-w-32", (r) => r.variantSample),
  text("variantProduction", "Variant # Production", "min-w-32", (r) => r.variantProduction),
  // Branch → Boxes stock: down on delivery, up when a return goes back in a Box (client review 20.12.2026).
  text("totalStoreQty", "Total Store Qty", "min-w-28", (r) => String(storeQty(r)), { align: "right" }),
  text("createdAt", "Created", "min-w-36", (r) => dateTime(r.createdAt), { align: "right" }),
  text("createdBy", "Created By", "min-w-32", (r) => r.createdBy, { accent: true }),
  text("modifiedAt", "Modified", "min-w-36", (r) => dateTime(r.modifiedAt), { align: "right" }),
  text("modifiedBy", "Modified By", "min-w-32", (r) => r.modifiedBy, { accent: true }),
  {
    key: "actions",
    header: "Actions",
    align: "right",
    commentable: false,
    render: (r) => (
      <RowActionsMenu
        label={`Actions for ${r.styleSku}`}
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
