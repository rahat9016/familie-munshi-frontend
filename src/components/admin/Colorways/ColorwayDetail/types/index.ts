import { ColorwayFlag, ColorwayTextField } from "@/src/types/colorway";
import { DetailRow } from "@/src/components/admin/shared/DetailFields";

export interface ColorwayDetailProps {
  /** Colorway UUID from the route. */
  colorwayId: string;
}

export type ColorwayDetailRow = DetailRow<ColorwayTextField, ColorwayFlag>;
