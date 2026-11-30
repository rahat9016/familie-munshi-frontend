import { IColorway } from "@/src/types/colorway";

export interface ColorwayEditProps {
  /** Colorway to edit; undefined = closed. */
  colorway?: IColorway;
  onClose: () => void;
}
