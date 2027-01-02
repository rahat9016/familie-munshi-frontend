import {
  IMeasurementRow,
  IPom,
  ISizeChartTemplate,
  ISizeRange,
  ITemplateDocument,
  ITemplateInfo,
} from "@/src/types/sizeChart";

export type TemplateDetailTab = "chart" | "documents";

export interface TemplatePatchProps {
  template: ISizeChartTemplate;
  onPatch: (patch: Partial<ISizeChartTemplate>) => void;
}

export interface TemplateInfoPanelProps extends TemplatePatchProps {
  range?: ISizeRange;
  onInfoChange: (field: keyof ITemplateInfo, value: string) => void;
  /** Set on a style's size chart: shows the style's status; locked = read-only. */
  styleChart?: {
    status: string;
    locked: boolean;
    /** Time Schedule saved on the style's Properties page ("" = none yet). */
    timeSchedule: string;
    onOpenSchedule: () => void;
  };
}

export interface PomRowsTableProps {
  template: ISizeChartTemplate;
  range?: ISizeRange;
  onRowsChange: (rows: IMeasurementRow[]) => void;
  onAddFromPom: () => void;
  /**
   * "chart" = approved size charts, "template" = every template. On a style's
   * size chart, "template" = the template picked on its Properties page.
   */
  onAddFromChart: (source: ChartSource) => void;
  /**
   * Set on a style's size chart: header filters, POM search in new rows and
   * grading from the first value. `locked` = approved / freezed, read-only.
   */
  styleChart?: { poms: IPom[]; locked: boolean };
  /**
   * POMs library: a new row's POM cell searches it and a POM code opens its
   * image. Defaults to `styleChart.poms`.
   */
  poms?: IPom[];
}

export interface PomSearchCellProps {
  value: string;
  poms: IPom[];
  /** Fills the row with the library POM (code + description). */
  onPick: (pom: IPom) => void;
  /** Keeps a typed code that isn't in the library. */
  onCustom: (code: string) => void;
}

export type ChartSource = "chart" | "template";

export interface AddFromPomModalProps {
  isOpen: boolean;
  poms: IPom[];
  /** POM ids already in the chart — shown as added. */
  usedPomIds: string[];
  onAdd: (poms: IPom[]) => void;
  onClose: () => void;
}

export interface AddFromChartModalProps {
  /** Which list is open; undefined = closed. */
  source?: ChartSource;
  templates: ISizeChartTemplate[];
  /** Adds only the rows ticked inside the picked chart / template. */
  onAdd: (source: ISizeChartTemplate, rows: IMeasurementRow[]) => void;
  onClose: () => void;
}

export interface TemplateDocumentsProps {
  documents: ITemplateDocument[];
  onChange: (documents: ITemplateDocument[]) => void;
}

export interface SizeChartExportButtonsProps {
  template: ISizeChartTemplate;
  range?: ISizeRange;
}
