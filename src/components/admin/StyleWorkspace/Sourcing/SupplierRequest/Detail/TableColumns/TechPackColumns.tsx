import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import Thumb from "@/src/components/admin/SizeChart/shared/Thumb";
import { ICellComment } from "@/src/types/common/cellComment";
import { IDataSheetRef, IGeneratedPdf } from "@/src/types/styleWorkspace";
import { FileText } from "lucide-react";
import { sheetPrintLabel } from "../../utils/supplierRequestFormData";

/** The one row of the Tech Pack grid (the request's style). */
export interface TechPackRow {
  id: string;
  cellComments?: Record<string, ICellComment>;
}

type Column = CommentGridColumn<TechPackRow>;

export interface TechPackRowActions {
  articleId: string;
  image?: string;
  specialComment: string;
  category: string;
  division: string;
  /** Time Schedule picked on the Properties page ("" = none). */
  timeSchedule: string;
  packageName: string;
  sheets: IDataSheetRef[];
  pdf: IGeneratedPdf | null;
  onSpecialComment: (value: string) => void;
  /** Undefined when the schedule no longer exists. */
  onOpenSchedule?: () => void;
  onOpenPackage: () => void;
  onOpenPdf: () => void;
}

const plain = (key: string, header: string, value: string, minWidth = "min-w-24"): Column => ({
  key,
  header,
  minWidth,
  filterValue: () => value,
  render: () => <span className="text-xs text-secondary">{value}</span>,
});

/** Setup → Tech Pack (review 28.12.2026). */
export const GetTechPackColumns = (a: TechPackRowActions): Column[] => [
  {
    key: "style",
    header: "Style",
    minWidth: "min-w-20",
    filterValue: () => a.articleId,
    render: () => <span className="text-xs text-primary">{a.articleId}</span>,
  },
  {
    key: "image",
    header: "Image",
    minWidth: "min-w-20",
    render: () => <Thumb src={a.image} alt={`Style ${a.articleId}`} className="size-12" />,
  },
  {
    key: "specialComment",
    header: "Special Comment",
    minWidth: "min-w-56",
    filterValue: () => a.specialComment,
    render: () => (
      <InlineTextCell
        multiline
        value={a.specialComment}
        placeholder="Type a comment…"
        maxLength={1000}
        className="text-xs"
        ariaLabel="Special comment"
        onCommit={a.onSpecialComment}
      />
    ),
  },
  plain("category", "Category", a.category),
  plain("division", "Division", a.division),
  {
    key: "timeSchedule",
    header: "Time Schedule",
    minWidth: "min-w-40",
    filterValue: () => a.timeSchedule,
    render: () =>
      a.timeSchedule && a.onOpenSchedule ? (
        <button type="button" onClick={a.onOpenSchedule} title="Open the time schedule (read-only)" className="text-left text-xs text-primary hover:underline">
          {a.timeSchedule}
        </button>
      ) : (
        <span className="text-xs text-secondary">{a.timeSchedule || "—"}</span>
      ),
  },
  {
    key: "dataPackage",
    header: "Data Package",
    minWidth: "min-w-52",
    filterValue: () => a.packageName,
    render: () => (
      <button type="button" onClick={a.onOpenPackage} className="text-left text-xs text-primary hover:underline">
        {a.packageName}
      </button>
    ),
  },
  {
    key: "dataSheets",
    header: "Data Sheets",
    minWidth: "min-w-[30rem]",
    filterValue: () => a.sheets.map((d) => d.name),
    render: () => (
      <table className="w-full text-xs">
        <tbody>
          {a.sheets.map((d) => (
            <tr key={d.id} className="border-b border-light-dark/40 last:border-0">
              <td className="py-1 pr-2 text-primary">{d.name}</td>
              <td className="py-1 pr-2 text-secondary">{d.type}</td>
              <td className="py-1 text-secondary-gary">{sheetPrintLabel(d)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    ),
  },
  {
    key: "pdf",
    header: "PDF",
    align: "center",
    minWidth: "min-w-16",
    filterValue: () => (a.pdf ? "PDF" : ""),
    render: () =>
      a.pdf ? (
        <button type="button" title={`Open ${a.pdf.name}`} aria-label="Open tech pack PDF" onClick={a.onOpenPdf} className="text-rose-600 hover:text-rose-700">
          <FileText className="size-5" />
        </button>
      ) : (
        <span className="text-xs text-secondary-gary">—</span>
      ),
  },
];
