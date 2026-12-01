import { CarePurpose, IGeneralInfo } from "@/src/types/careLabel";
import { GeneralInfoFormType } from "../Schema";

export const DEFAULT_INFO_TYPES = ["Origin", "Address", "Warning", "Sustainability", "Other"];

export const toFormValues = (): GeneralInfoFormType => ({ name: "", purpose: "Text", infoType: "" });

export const toGeneralInfo = (d: GeneralInfoFormType): Omit<IGeneralInfo, "id" | "code"> => ({
  name: d.name.trim(),
  purpose: d.purpose as CarePurpose,
  infoType: d.infoType.trim(),
});
