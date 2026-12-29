import { ITimeSchedule, MilestoneDates } from "@/src/types/playbook";
import { IMeasurementRow, ISizeChartTemplate, ISizeRange } from "@/src/types/sizeChart";
import { IStyleSizeChart } from "@/src/types/styleWorkspace";
import { IStyleIndexItem } from "../../../data/mockStyleSizeCharts";

/** A size chart together with the style it belongs to. */
export interface StyleChartOption extends IStyleIndexItem {
  key: string;
  chart: IStyleSizeChart;
}

export interface NewSizeChartModalProps {
  isOpen: boolean;
  articleId: string;
  /** Code the chart will get, e.g. "212632-03". */
  nextNumber: string;
  onSave: () => void;
  onClose: () => void;
}

export interface NewFromChartModalProps {
  options: StyleChartOption[];
  ranges: ISizeRange[];
  /** The style's own size range; charts with another one can't be picked. */
  range?: ISizeRange;
  onSave: (charts: IStyleSizeChart[]) => void;
  onClose: () => void;
}

export interface NewFromTemplateModalProps {
  templates: ISizeChartTemplate[];
  ranges: ISizeRange[];
  /** Template chosen on the Properties page, if any. */
  selected?: ISizeChartTemplate;
  onSave: (template: ISizeChartTemplate) => void;
  onClose: () => void;
}

export interface SizeChartDetailProps {
  articleId: string;
  chart: IStyleSizeChart;
  promoteStatus: string;
  onChange: (patch: Partial<IStyleSizeChart>) => void;
  onState: (state: IStyleSizeChart["state"]) => void;
  onBack: () => void;
}

export interface ChartScheduleViewProps {
  articleId: string;
  chartNumber: string;
  schedule: ITimeSchedule;
  /** Dates changed for this style on its Properties page. */
  overrides: Partial<MilestoneDates>;
  onBack: () => void;
}

export interface AddFromStyleTemplateProps {
  /** Template chosen on the style's Properties page (undefined = none, or it was deleted). */
  template?: ISizeChartTemplate;
  /** Name saved on the Properties page ("" = none picked). */
  templateName: string;
  /** This chart's size range: its sizes are the value columns. */
  range?: ISizeRange;
  /** Rows already in this chart, to mark POMs that are in it. */
  chartRows: IMeasurementRow[];
  onAdd: (rows: IMeasurementRow[]) => void;
  onClose: () => void;
}

export interface AddFromStyleChartProps {
  options: StyleChartOption[];
  range?: ISizeRange;
  ranges: ISizeRange[];
  onAdd: (source: IStyleSizeChart, rows: IMeasurementRow[]) => void;
  onClose: () => void;
}
