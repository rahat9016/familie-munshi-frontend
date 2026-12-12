import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { ICellComment } from "@/src/types/common/cellComment";
import { ICareLabel } from "@/src/types/careLabel";
import { MinusCircle } from "lucide-react";

export type CareRow = ICareLabel & { cellComments?: Record<string, ICellComment> };
type Column = CommentGridColumn<CareRow>;

const text = (key: "careType" | "name" | "purpose" | "code" | "german" | "english", header: string, minWidth: string, accent = false): Column => ({
  key,
  header,
  minWidth,
  filterValue: (l) => String(l[key] ?? ""),
  render: (l) => <span className={accent ? "text-xs text-primary" : "text-xs text-secondary"}>{l[key]}</span>,
});

/** Care Labels table on the BOM's Care & Composition tab. */
export const GetCareLabelColumns = ({ locked, onRemove }: { locked: boolean; onRemove: (l: CareRow) => void }): Column[] => [
  {
    key: "image",
    header: "Image",
    align: "center",
    minWidth: "min-w-20",
    render: (l) => (l.purpose === "Icon" ? <CareSymbol careType={l.careType} symbol={l.symbol} className="mx-auto size-9" /> : null),
  },
  text("careType", "Care Type", "min-w-28"),
  text("name", "Care Label", "min-w-44", true),
  { key: "type", header: "Type", minWidth: "min-w-24", filterValue: () => "Care Label", render: () => <span className="text-xs text-secondary">Care Label</span> },
  text("purpose", "Purpose", "min-w-20"),
  text("code", "Code", "min-w-20"),
  {
    key: "active",
    header: "Active",
    align: "center",
    minWidth: "min-w-20",
    filterValue: (l) => (l.active ? "Yes" : "No"),
    render: (l) => <input type="checkbox" checked={l.active} readOnly aria-label="Active" />,
  },
  text("german", "German", "min-w-48"),
  text("english", "English", "min-w-48"),
  {
    key: "actions",
    header: "Actions",
    align: "center",
    commentable: false,
    render: (l) =>
      locked ? null : (
        <button type="button" title="Remove" aria-label={`Remove ${l.name}`} onClick={() => onRemove(l)} className="text-secondary-gary hover:text-rose-500">
          <MinusCircle className="size-4" />
        </button>
      ),
  },
];
