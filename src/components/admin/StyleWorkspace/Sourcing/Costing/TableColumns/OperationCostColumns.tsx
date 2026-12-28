import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { IOperationCost } from "@/src/types/styleWorkspace";
import { Trash2 } from "lucide-react";

export interface OperationCostColumnActions {
  readOnly: boolean;
  onPatch: (o: IOperationCost, patch: Partial<IOperationCost>) => void;
  onRemove: (o: IOperationCost) => void;
}

const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

export const GetOperationCostColumns = ({ readOnly, onPatch, onRemove }: OperationCostColumnActions): CommentGridColumn<IOperationCost>[] => [
  {
    key: "name",
    header: "Miscellaneous",
    minWidth: "min-w-40",
    filterValue: (o) => o.name,
    render: (o) => (
      <InlineTextCell multiline disabled={readOnly} ariaLabel="Cost name" value={o.name} placeholder="Cost name" onCommit={(name) => onPatch(o, { name })} className="text-xs" />
    ),
  },
  {
    key: "description",
    header: "Description",
    minWidth: "min-w-56",
    render: (o) => (
      <InlineTextCell
        multiline
        disabled={readOnly}
        ariaLabel={`Description of ${o.name || "cost"}`}
        value={o.description}
        placeholder="—"
        maxLength={300}
        onCommit={(description) => onPatch(o, { description })}
        className="text-xs"
      />
    ),
  },
  {
    key: "cost",
    header: "Miscellaneous Cost",
    align: "center",
    minWidth: "min-w-28",
    render: (o) => (
      <InlineTextCell
        numeric
        align="center"
        disabled={readOnly}
        ariaLabel={`Cost of ${o.name || "cost"}`}
        value={String(o.cost)}
        onCommit={(v) => onPatch(o, { cost: num(v) })}
        className="text-xs"
      />
    ),
  },
  { key: "total", header: "Operation Total", align: "center", render: (o) => <span className="text-xs font-semibold">{o.cost.toFixed(3)}</span> },
  {
    key: "actions",
    header: "",
    align: "center",
    commentable: false,
    render: (o) =>
      readOnly ? null : (
        <button type="button" aria-label="Remove cost" onClick={() => onRemove(o)} className="text-secondary-gary hover:text-rose-500">
          <Trash2 className="size-3.5" />
        </button>
      ),
  },
];
