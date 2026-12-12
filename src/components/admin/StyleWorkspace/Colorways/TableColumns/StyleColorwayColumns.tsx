import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { ColorwayFlag, ColorwayTextField } from "@/src/lib/redux/features/colorway/colorwaySlice";
import { cn } from "@/src/lib/utils";
import { X } from "lucide-react";
import Link from "next/link";
import { shortDate } from "../../utils/workspaceUtils";
import ColorwayImageCell from "../ColorwayImageCell";
import { IStyleColorwayRow, yesNo } from "../utils/colorwayRows";

type Column = CommentGridColumn<IStyleColorwayRow>;

export interface StyleColorwayActions {
  detailHref: (code: string) => string;
  onText: (code: string, field: ColorwayTextField, value: string) => void;
  onFlag: (code: string, field: ColorwayFlag, value: boolean) => void;
  onRemove: (row: IStyleColorwayRow) => void;
}

export const GetStyleColorwayColumns = ({
  detailHref,
  onText,
  onFlag,
  onRemove,
}: StyleColorwayActions): Column[] => {
  const text = (
    key: "name" | "colorway" | "standard" | "pantone",
    header: string,
    minWidth: string,
    accent = false
  ): Column => ({
    key,
    header,
    minWidth,
    filterValue: (r) => r[key],
    render: (r) => (
      <span className={cn("text-xs", accent ? "font-medium text-primary" : "text-secondary")}>
        {r[key]}
      </span>
    ),
  });

  // Free text; long text wraps and the row grows.
  const longText = (key: "spec" | "description", header: string, placeholder: string): Column => ({
    key,
    header,
    minWidth: "min-w-56",
    filterValue: key === "spec" ? (r) => r.spec : undefined,
    render: (r) => (
      <InlineTextCell
        multiline
        value={r[key]}
        placeholder={placeholder}
        maxLength={1000}
        className="text-xs"
        ariaLabel={`${header} of ${r.name}`}
        onCommit={(v) => onText(r.code, key, v)}
      />
    ),
  });

  const flag = (key: ColorwayFlag, header: string): Column => ({
    key,
    header,
    align: "center",
    minWidth: "min-w-20",
    filterValue: (r) => yesNo(r[key]),
    render: (r) => (
      <Checkbox
        checked={r[key]}
        aria-label={`${header} for ${r.name}`}
        onCheckedChange={(c) => onFlag(r.code, key, c === true)}
        className="mx-auto"
      />
    ),
  });

  const date = (key: "startDate" | "endDate" | "clearanceDate", header: string): Column => ({
    key,
    header,
    minWidth: "min-w-36",
    filterValue: (r) => shortDate(r[key]),
    render: (r) => (
      <input
        type="date"
        aria-label={`${header} for ${r.name}`}
        value={r[key] ?? ""}
        onChange={(e) => onText(r.code, key, e.target.value)}
        className="h-8 w-full min-w-0 rounded-md border border-transparent bg-transparent px-1 text-xs text-secondary outline-none hover:border-light-dark focus:border-primary focus:bg-white"
      />
    ),
  });

  return [
    {
      key: "code",
      header: "Code",
      minWidth: "min-w-32",
      filterValue: (r) => r.code,
      render: (r) => (
        <Link href={detailHref(r.code)} className="text-xs font-semibold text-primary hover:underline">
          {r.code}
        </Link>
      ),
    },
    text("name", "Color Marketing Name", "min-w-40"),
    text("colorway", "Colorway", "min-w-24", true),
    longText("spec", "Color Specification", "Add specification…"),
    longText("description", "Description", "Add description…"),
    text("standard", "Color Standard", "min-w-28"),
    text("pantone", "Color Reference", "min-w-44"),
    {
      key: "image",
      header: "Image",
      align: "center",
      minWidth: "min-w-32",
      render: (r) => <ColorwayImageCell colorway={r} />,
    },
    flag("active", "Active"),
    flag("inTheme", "In Theme"),
    flag("sustLabelOff", "Sust Label Off"),
    flag("planSms", "Plan SMS"),
    flag("plan3dSms", "Plan 3D SMS"),
    flag("actualSms", "Actual SMS"),
    date("startDate", "Color Start Date"),
    date("endDate", "Color End Date"),
    date("clearanceDate", "Stock Clearance Date"),
    {
      key: "actions",
      header: "Actions",
      align: "center",
      commentable: false,
      render: (r) => (
        <button
          type="button"
          onClick={() => onRemove(r)}
          title="Remove from this style"
          aria-label={`Remove ${r.name} from this style`}
          className="inline-flex size-7 items-center justify-center rounded text-secondary-gary hover:bg-rose-50 hover:text-rose-600"
        >
          <X className="size-4" />
        </button>
      ),
    },
  ];
};
