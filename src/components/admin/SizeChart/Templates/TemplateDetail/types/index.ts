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
}

export interface PomRowsTableProps {
  template: ISizeChartTemplate;
  range?: ISizeRange;
  onRowsChange: (rows: IMeasurementRow[]) => void;
  onAddFromPom: () => void;
  /** "chart" = approved size charts, "template" = every template. */
  onAddFromChart: (source: ChartSource) => void;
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
