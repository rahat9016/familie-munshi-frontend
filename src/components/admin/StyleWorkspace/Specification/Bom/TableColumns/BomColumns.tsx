import CareSymbol from "@/src/components/admin/CareLabelInfo/shared/CareSymbol";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ICareLabel } from "@/src/types/careLabel";
import { IStyleBom } from "@/src/types/styleWorkspace";
import { Copy, X } from "lucide-react";
import Thumb from "../../../../SizeChart/shared/Thumb";
import StatusPill from "../../../shared/StatusPill";

type Column = CommentGridColumn<IStyleBom>;

export interface BomRowActions {
  imageSrc: string;
  /** The style's active colorways (Style → Colorways). */
  activeColorways: string[];
  careLabels: ICareLabel[];
  onOpen: (bom: IStyleBom) => void;
  onPatch: (bom: IStyleBom, patch: Partial<IStyleBom>) => void;
  onCopy: (bom: IStyleBom) => void;
  onDelete: (bom: IStyleBom) => void;
}

const compositionOf = (b: IStyleBom) => [...new Set(b.placements.map((p) => p.keyMaterial).filter(Boolean))];

/** Style BOM list columns; the BOM opens only from its name (review 10.12.26). */
export const GetBomColumns = ({ imageSrc, activeColorways, careLabels, onOpen, onPatch, onCopy, onDelete }: BomRowActions): Column[] => {
  const flag = (key: "careChecked" | "inspectionRelevant", header: string): Column => ({
    key,
    header,
    align: "center",
    minWidth: "min-w-28",
    filterValue: (b) => (b[key] ? "Yes" : "No"),
    render: (b) => (
      <Checkbox checked={b[key]} aria-label={`${header} for ${b.name}`} onCheckedChange={(v) => onPatch(b, { [key]: v === true })} className="mx-auto" />
    ),
  });
  const text = (key: "subtype" | "phase", header: string, minWidth: string): Column => ({
    key,
    header,
    minWidth,
    filterValue: (b) => b[key],
    render: (b) => <span className="text-xs text-secondary">{b[key]}</span>,
  });

  return [
    {
      key: "name",
      header: "Style BOM",
      minWidth: "min-w-44",
      filterValue: (b) => b.name,
      render: (b) => (
        <button type="button" onClick={() => onOpen(b)} title="Open BOM" className="text-left text-xs font-semibold text-primary hover:underline">
          {b.name}
        </button>
      ),
    },
    text("subtype", "Subtype", "min-w-24"),
    {
      key: "image",
      header: "Image",
      align: "center",
      minWidth: "min-w-24",
      render: () => <Thumb src={imageSrc} alt="Style" className="mx-auto size-16" />,
    },
    {
      key: "description",
      header: "Description",
      minWidth: "min-w-48",
      noPadding: true,
      filterValue: (b) => b.description,
      // Free text; long text wraps and the row grows (review 21.12.2026).
      render: (b) => (
        <div className="px-1 py-1">
          <InlineTextCell
            multiline
            value={b.description}
            disabled={b.state !== "DRAFT"}
            placeholder=""
            maxLength={1000}
            className="text-xs"
            ariaLabel={`Description of ${b.name}`}
            onCommit={(description) => onPatch(b, { description })}
          />
        </div>
      ),
    },
    {
      key: "colorways",
      header: "Colorways",
      minWidth: "min-w-32",
      filterValue: () => activeColorways,
      render: () => <span className="text-xs text-primary">{activeColorways.join(", ") || "—"}</span>,
    },
    {
      key: "revision",
      header: "Current Revision",
      align: "center",
      minWidth: "min-w-24",
      filterValue: (b) => String(b.revision),
      render: (b) => <span className="text-xs text-secondary">{b.revision}</span>,
    },
    {
      key: "composition",
      header: "Composition",
      minWidth: "min-w-36",
      filterValue: compositionOf,
      render: (b) => <span className="text-xs text-secondary">{compositionOf(b).join(", ")}</span>,
    },
    {
      key: "careImages",
      header: "Care Labels Images",
      minWidth: "min-w-44",
      render: (b) => (
        <div className="flex flex-wrap gap-1">
          {careLabels
            .filter((l) => b.careLabelIds.includes(l.id) && l.purpose === "Icon")
            .map((l) => (
              <CareSymbol key={l.id} careType={l.careType} symbol={l.symbol} className="size-7" />
            ))}
        </div>
      ),
    },
    flag("careChecked", "Care Labels Checked"),
    flag("inspectionRelevant", "Inspection Relevant"),
    text("phase", "Phase", "min-w-24"),
    {
      key: "state",
      header: "State",
      minWidth: "min-w-24",
      filterValue: (b) => b.state,
      render: (b) => <StatusPill value={b.state} />,
    },
    {
      key: "actions",
      header: "Actions",
      align: "center",
      commentable: false,
      render: (b) => (
        <div className="flex justify-center gap-1">
          <button type="button" title="Copy BOM" aria-label={`Copy ${b.name}`} onClick={() => onCopy(b)} className="inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-light hover:text-primary">
            <Copy className="size-3.5" />
          </button>
          <button type="button" title="Delete BOM" aria-label={`Delete ${b.name}`} onClick={() => onDelete(b)} className="inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-rose-50 hover:text-rose-600">
            <X className="size-4" />
          </button>
        </div>
      ),
    },
  ];
};
