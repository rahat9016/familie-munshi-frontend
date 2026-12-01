import {
  CompanyDocumentType,
  ICompanyDocument,
  IPersonnelDocument,
} from "@/src/types/document";
import { fileExtension } from "../../SizeChart/utils/sizeChartUtils";

const SEED_DATE = "2026-09-11T08:00:00.000Z";

/** Metadata only — sample rows have no stored file body. */
const doc = (
  id: string,
  name: string,
  documentType: CompanyDocumentType,
  description = ""
): ICompanyDocument => ({
  id,
  name,
  documentType,
  description,
  file: { name, type: fileExtension(name), size: 0 },
  createdAt: SEED_DATE,
});

export const SEED_COMPANY_DOCUMENTS: ICompanyDocument[] = [
  doc("cd-1", "2025_Q3_Labeling guideline_sustainable Hangtags.pdf", "General Training"),
  doc("cd-2", "3D Sample process.pdf", "General Training"),
  doc("cd-3", "Artworks and Print Designs.pdf", "General Training"),
  doc("cd-4", "Artworks.mp4", "Training for Supplier", "08 VIDEO"),
  doc("cd-5", "BOM mass update from Theme.pdf", "General Training"),
  doc("cd-6", "Calendar Management.pdf", "Training for Branch"),
  doc("cd-7", "Change Collection Type.pdf", "Training for Branch"),
  doc("cd-8", "Colors and SKUs.pdf", "Training for Branch"),
  doc("cd-9", "Conduct Final Goods Inspection (FGI).pdf", "General Training"),
  doc("cd-10", "Costing Manual Supplier.pdf", "Training for Supplier", "04 PDF"),
  doc("cd-11", "Create a Template Style.pdf", "Training for Branch"),
  doc("cd-12", "Download ground and style.mp4", "Training for Supplier", "05 VIDEO"),
  doc("cd-13", "Company Registration Certificate.pdf", "Company Certificate"),
  doc("cd-14", "Code of Conduct.pdf", "General"),
];

export const SEED_PERSONNEL_DOCUMENTS: IPersonnelDocument[] = [];
