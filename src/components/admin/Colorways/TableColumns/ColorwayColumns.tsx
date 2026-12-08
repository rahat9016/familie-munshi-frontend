import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColumnDef } from "@/src/components/ui/data-table";
import { cn } from "@/src/lib/utils";
import {
  ColorwayFlag,
  getColorwayCover,
  getColorwayDisplayCode,
  IColorway,
} from "@/src/types/colorway";
import { Eye, Pencil, Trash2, ZoomIn } from "lucide-react";
import Link from "next/link";
import { colorwayRoute } from "../utils/colorwayFormData";

/** Omitted callback = action hidden (permission driven). */
export interface ColorwayRowActions {
  onView?: (item: IColorway) => void;
  onEdit?: (item: IColorway) => void;
  onDelete?: (item: IColorway) => void;
  /** Image cell click → full-size preview. */
  onPreview?: (item: IColorway) => void;
}

function TextCell({
  value,
  className,
}: {
  value?: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn("block whitespace-pre-line wrap-break-word text-sm", className)}
    >
      {value || "—"}
    </span>
  );
}

/** Fills the whole cell (no padding); the spacer sets the column width. */
function ImageCell({
  row,
  onPreview,
}: {
  row: IColorway;
  onPreview?: ColorwayRowActions["onPreview"];
}) {
  const cover = getColorwayCover(row);
  const spacer = <span aria-hidden className="block w-24" />;

  // No image → hex swatch, nothing to preview.
  if (!cover)
    return (
      <>
        {spacer}
        <span
          className="absolute inset-0"
          style={{ backgroundColor: row.hexCode || "#ffffff" }}
          title={row.hexCode ?? "No image"}
        />
      </>
    );

  const image = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cover}
      alt={row.marketingName}
      className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
    />
  );

  return (
    <>
      {spacer}
      {onPreview ? (
        <button
          type="button"
          onClick={() => onPreview(row)}
          title="Click to preview"
          aria-label={`Preview images of ${getColorwayDisplayCode(row)}`}
          className="group absolute inset-0 cursor-zoom-in overflow-hidden"
        >
          {image}
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/30 group-hover:opacity-100">
            <ZoomIn className="size-5 text-white" />
          </span>
          {row.images.length > 1 && (
            <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1.5 text-[10px] font-semibold text-white">
              {row.images.length}
            </span>
          )}
        </button>
      ) : (
        <span className="absolute inset-0 overflow-hidden">{image}</span>
      )}
    </>
  );
}

function FlagCell({ row, field }: { row: IColorway; field: ColorwayFlag }) {
  return (
    <Checkbox
      checked={row[field]}
      disabled
      aria-readonly
      className="mx-auto disabled:cursor-default disabled:opacity-100"
    />
  );
}

export const GetColorwayColumns = ({
  onView,
  onEdit,
  onDelete,
  onPreview,
}: ColorwayRowActions = {}): ColumnDef<IColorway>[] => [
  {
    header: "Code",
    accessorKey: "code",
    wrap: true,
    cell: (_value, row) => (
      <Link
        href={colorwayRoute(row.id)}
        className="block max-w-40 font-medium text-primary underline-offset-2 wrap-break-word hover:underline"
        title={`Open colorway details (${row.code})`}
      >
        {getColorwayDisplayCode(row)}
      </Link>
    ),
  },
  {
    header: (
      <>
        Color Marketing
        <br />
        Name
      </>
    ),
    accessorKey: "marketingName",
    wrap: true,
    cell: (_value, row) => (
      <TextCell value={row.marketingName} className="max-w-48" />
    ),
  },
  {
    header: "Colorway",
    accessorKey: "name",
    wrap: true,
    cell: (_value, row) => (
      <TextCell
        value={row.name}
        className="max-w-48 text-primary font-medium"
      />
    ),
  },
  {
    header: (
      <>
        Color
        <br />
        Specification
      </>
    ),
    accessorKey: "colorSpecification",
    wrap: true,
    cell: (_value, row) => (
      <TextCell value={row.colorSpecification} className="max-w-48" />
    ),
  },
  {
    header: "Description",
    accessorKey: "description",
    wrap: true,
    cell: (_value, row) => (
      <TextCell value={row.description} className="min-w-48 max-w-80" />
    ),
  },
  {
    header: (
      <>
        Color
        <br />
        Standard
      </>
    ),
    accessorKey: "colorStandard",
    wrap: true,
    cell: (_value, row) => (
      <TextCell value={row.colorStandard} className="max-w-32" />
    ),
  },
  {
    header: (
      <>
        Color
        <br />
        Reference
      </>
    ),
    accessorKey: "colorReference",
    wrap: true,
    cell: (_value, row) => (
      <TextCell value={row.colorReference} className="max-w-40" />
    ),
  },
  {
    header: "Image",
    accessorKey: "images",
    align: "center",
    noPadding: true,
    cell: (_value, row) => <ImageCell row={row} onPreview={onPreview} />,
  },
  {
    header: "Active",
    accessorKey: "active",
    align: "center",
    cell: (_value, row) => <FlagCell row={row} field="active" />,
  },
  {
    header: (
      <>
        In
        <br />
        Theme
      </>
    ),
    accessorKey: "inTheme",
    align: "center",
    cell: (_value, row) => <FlagCell row={row} field="inTheme" />,
  },
  {
    header: "Action",
    accessorKey: "id",
    align: "right",
    cell: (_value, row) => (
      <RowActionsMenu
        label={`Actions for ${getColorwayDisplayCode(row)}`}
        actions={[
          {
            key: "view",
            label: "View",
            icon: Eye,
            onSelect: () => onView?.(row),
            hidden: !onView,
          },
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
