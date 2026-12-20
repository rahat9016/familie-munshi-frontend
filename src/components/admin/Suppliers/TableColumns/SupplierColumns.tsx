import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { cn } from "@/src/lib/utils";
import { ISupplier } from "@/src/types/supplier";
import { formatDateTime } from "@/src/utils/formatDateTime";
import { Check, Eye, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { STATE_TONE, supplierRoute } from "../utils/supplierFormData";

export interface SupplierRowActions {
  onView?: (item: ISupplier) => void;
  onEdit?: (item: ISupplier) => void;
  onDelete?: (item: ISupplier) => void;
}

const dash = (v: string) => v || <span className="text-secondary-gary/50">—</span>;

const text = (key: keyof ISupplier & string, header: string, extra: Partial<CommentGridColumn<ISupplier>> = {}): CommentGridColumn<ISupplier> => ({
  key,
  header,
  render: (s) => dash(String(s[key] ?? "")),
  filterValue: (s) => String(s[key] ?? ""),
  ...extra,
});

const num = (key: keyof ISupplier & string, header: string) => text(key, header, { align: "right" });

/** Supplier list columns (PDF "Supplier" 08.12.26). */
export const GetSupplierColumns = ({ onView, onEdit, onDelete }: SupplierRowActions = {}): CommentGridColumn<ISupplier>[] => [
  text("name", "Factory", {
    minWidth: "min-w-52",
    render: (s) => (
      <Link href={supplierRoute(s.id)} className="font-medium text-primary underline-offset-2 hover:underline">
        {s.name}
      </Link>
    ),
  }),
  text("address", "Address", { minWidth: "min-w-52" }),
  {
    key: "contact",
    header: "Contact Info",
    minWidth: "min-w-48",
    filterValue: (s) => s.email,
    render: (s) =>
      s.email || s.contactNumber ? (
        <span className="space-y-0.5">
          {s.email && (
            <a href={`mailto:${s.email}`} className="block text-primary hover:underline">
              {s.email}
            </a>
          )}
          {s.contactNumber && <span className="block">{s.contactNumber}</span>}
        </span>
      ) : (
        dash("")
      ),
  },
  text("state", "State", {
    minWidth: "min-w-32",
    render: (s) => <span className={cn("rounded px-2 py-0.5 text-[11px] font-bold", STATE_TONE[s.state])}>{s.state}</span>,
  }),
  text("country", "Country of Origin", { minWidth: "min-w-40", render: (s) => <span className="text-primary">{dash(s.country)}</span> }),
  text("typeOfProduct", "Product/Material", { minWidth: "min-w-36" }),
  {
    key: "compliant",
    header: "Compliant",
    align: "center",
    filterValue: (s) => (s.compliant ? "Yes" : "No"),
    render: (s) => (s.compliant ? <Check className="mx-auto size-4 text-emerald-600" aria-label="Compliant" /> : <span className="text-secondary-gary">—</span>),
  },
  text("commission", "Commission %", { align: "right", render: (s) => `${Number(s.commission || 0).toFixed(2)}%` }),
  num("minOrderQuantity", "Min Order Quantity"),
  num("minOrderSurcharge", "Min Order Surcharge"),
  text("paymentTerms", "Payment Term", { minWidth: "min-w-28" }),
  num("volumeCapacity", "Volume Capacity"),
  text("leadTime", "Lead Time"),
  num("initialMoq", "Initial MOQ"),
  num("reorderMoq", "Re-Order MOQ"),
  text("portOfOrigin", "Port of Origin"),
  {
    key: "modified",
    header: "Modified",
    minWidth: "min-w-40",
    filterValue: (s) => formatDateTime(s.modifiedAt),
    render: (s) => <span className="text-secondary-gary">{formatDateTime(s.modifiedAt)}</span>,
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (s) => (
      <RowActionsMenu
        label={`Actions for ${s.name}`}
        actions={[
          { key: "view", label: "View", icon: Eye, onSelect: () => onView?.(s), hidden: !onView },
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(s), hidden: !onEdit },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(s), hidden: !onDelete },
        ]}
      />
    ),
  },
];
