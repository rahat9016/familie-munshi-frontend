import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { Checkbox } from "@/src/components/ui/checkbox";
import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { cn } from "@/src/lib/utils";
import {
  ColorwayFlag,
  getColorwayCover,
  getColorwayDisplayCode,
  IColorway,
} from "@/src/types/colorway";
import { Eye, Pencil, Trash2, ZoomIn } from "lucide-react";
import Link from "next/link";
import { ColorwayGridRow } from "../types";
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
      className={cn("block whitespace-pre-line text-sm [overflow-wrap:anywhere]", className)}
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
  row: ColorwayGridRow;
  onPreview?: ColorwayRowActions["onPreview"];
}) {
  const cover = getColorwayCover(row);
  const spacer = <span aria-hidden className="block h-16 w-24" />;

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

function FlagCell({ row, field }: { row: ColorwayGridRow; field: ColorwayFlag }) {
  return (
    <Checkbox
      checked={row[field]}
      disabled
      aria-readonly
      className="mx-auto disabled:cursor-default disabled:opacity-100"
    />
  );
}

const text = (key: keyof IColorway, header: string, className: string): CommentGridColumn<ColorwayGridRow> => ({
  key,
  header,
  minWidth: "min-w-32",
  filterValue: (row) => String(row[key] ?? ""),
  render: (row) => <TextCell value={row[key] as string | null} className={className} />,
});

const yesNo = (v: boolean) => (v ? "Yes" : "No");

/** Color Way grid: every text column has an "All" filter under its header. */
export const GetColorwayColumns = ({
  onView,
  onEdit,
  onDelete,
  onPreview,
}: ColorwayRowActions = {}): CommentGridColumn<ColorwayGridRow>[] => [
  {
    key: "code",
    header: "Code",
    filterValue: (row) => getColorwayDisplayCode(row),
    render: (row) => (
      <Link
        href={colorwayRoute(row.id)}
        className="block font-medium text-primary underline-offset-2 wrap-break-word hover:underline"
        title={`Open colorway details (${row.code})`}
      >
        {getColorwayDisplayCode(row)}
      </Link>
    ),
  },
  text("marketingName", "Color Marketing Name", ""),
  text("name", "Colorway", "text-primary font-medium"),
  text("colorSpecification", "Color Specification", ""),
  { ...text("description", "Description", "min-w-48"), minWidth: "min-w-56" },
  text("colorStandard", "Color Standard", ""),
  text("colorReference", "Color Reference", ""),
  {
    key: "image",
    header: "Image",
    align: "center",
    noPadding: true,
    render: (row) => <ImageCell row={row} onPreview={onPreview} />,
  },
  {
    key: "active",
    header: "Active",
    align: "center",
    filterValue: (row) => yesNo(row.active),
    render: (row) => <FlagCell row={row} field="active" />,
  },
  {
    key: "inTheme",
    header: "In Theme",
    align: "center",
    filterValue: (row) => yesNo(row.inTheme),
    render: (row) => <FlagCell row={row} field="inTheme" />,
  },
  {
    key: "actions",
    header: "Action",
    align: "right",
    commentable: false,
    render: (row) => (
      <RowActionsMenu
        label={`Actions for ${getColorwayDisplayCode(row)}`}
        actions={[
          { key: "view", label: "View", icon: Eye, onSelect: () => onView?.(row), hidden: !onView },
          { key: "edit", label: "Edit", icon: Pencil, onSelect: () => onEdit?.(row), hidden: !onEdit },
          { key: "delete", label: "Delete", icon: Trash2, variant: "danger", onSelect: () => onDelete?.(row), hidden: !onDelete },
        ]}
      />
    ),
  },
];
