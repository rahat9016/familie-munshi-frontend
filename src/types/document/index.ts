/**
 * Document library (Product Development → Document).
 * Spec: "Development Playbook.pdf" (updated 11.09.2026), pages 4–5.
 * No backend yet — file bodies live in IndexedDB, metadata in the store.
 */

import { ICellComment } from "../common/cellComment";

export const COMPANY_DOCUMENT_TYPES = [
  "General Training",
  "Training for Supplier",
  "Training for Branch",
  "General",
  "Company Certificate",
] as const;
export type CompanyDocumentType = (typeof COMPANY_DOCUMENT_TYPES)[number];

export const PERSONNEL_DOCUMENT_TYPES = [
  "Training Certificate",
  "Certificate of Completion",
  "Certificate of Achievement",
  "Certificate of Appreciation",
  "Personal Document",
] as const;
export type PersonnelDocumentType = (typeof PERSONNEL_DOCUMENT_TYPES)[number];

/** Uploaded file metadata; the body is stored under `fileKey`. */
export interface IStoredFile {
  name: string;
  /** Upper-case extension, e.g. "PDF", "MP4". */
  type: string;
  size: number;
}

interface IDocumentBase {
  id: string;
  /** Display name, e.g. "3D Sample process.pdf". */
  name: string;
  description: string;
  file?: IStoredFile;
  /** Small inline thumbnail (data URL). */
  image?: string;
  createdAt: string;
  /** Last edit (form save or inline change). */
  modifiedAt?: string;
  /** Review comments: column key → comment. */
  cellComments?: Record<string, ICellComment>;
}

export interface ICompanyDocument extends IDocumentBase {
  documentType: CompanyDocumentType;
}

export interface IPersonnelDocument extends IDocumentBase {
  documentType: PersonnelDocumentType;
  personName: string;
  /** Set when the document was made with "Generate Certificate". */
  certificateNo?: string;
}
