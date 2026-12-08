import { siteConfig } from "@/src/config/siteConfig";
import { IPersonnelDocument, PersonnelDocumentType } from "@/src/types/document";
import { format, isValid, parseISO } from "date-fns";
import { CertificateFormType } from "../Schema";
import { CertificateContent } from "../types";

export const CERTIFICATE_TYPES = [
  "Training Certificate",
  "Certificate of Completion",
  "Certificate of Achievement",
  "Certificate of Appreciation",
] as const satisfies readonly PersonnelDocumentType[];
export type CertificateType = (typeof CERTIFICATE_TYPES)[number];

export const CERTIFICATE_TYPE_OPTIONS = CERTIFICATE_TYPES.map((t) => ({
  label: t,
  value: t,
}));

/** Subtitle under "CERTIFICATE" and the sentence before the title. */
export const CERTIFICATE_WORDING: Record<
  CertificateType,
  { subtitle: string; lead: string }
> = {
  "Training Certificate": {
    subtitle: "of Training",
    lead: "has successfully completed the training",
  },
  "Certificate of Completion": {
    subtitle: "of Completion",
    lead: "has successfully completed",
  },
  "Certificate of Achievement": {
    subtitle: "of Achievement",
    lead: "is recognised for outstanding achievement in",
  },
  "Certificate of Appreciation": {
    subtitle: "of Appreciation",
    lead: "is presented this certificate in appreciation of",
  },
};

export const toFormValues = (): CertificateFormType => ({
  personName: "",
  certificateType: "Training Certificate",
  title: "",
  description: "",
  issueDate: format(new Date(), "yyyy-MM-dd"),
  issuedBy: "",
  designation: "",
  signature: "",
  organization: siteConfig.name,
});

/** FM-2026-0001 — next number after the highest one already issued. */
export const nextCertificateNo = (docs: IPersonnelDocument[], year: number) => {
  const prefix = `FM-${year}-`;
  const max = docs
    .map((d) => d.certificateNo)
    .filter((n): n is string => !!n?.startsWith(prefix))
    .reduce((m, n) => Math.max(m, Number(n.slice(prefix.length)) || 0), 0);
  return `${prefix}${String(max + 1).padStart(4, "0")}`;
};

const displayDate = (value?: string) => {
  const d = value ? parseISO(value) : null;
  return d && isValid(d) ? format(d, "d MMMM yyyy") : "";
};

export const toCertificateContent = (
  values: Partial<CertificateFormType>,
  certificateNo: string
): CertificateContent => ({
  personName: values.personName?.trim() || "Person's Name",
  certificateType: values.certificateType || "Training Certificate",
  title: values.title?.trim() || "Training / Course",
  description: values.description?.trim() ?? "",
  issueDate: displayDate(values.issueDate),
  issuedBy: values.issuedBy?.trim() ?? "",
  designation: values.designation?.trim() ?? "",
  organization: values.organization?.trim() || siteConfig.name,
  certificateNo,
});

export const certificateFileName = (data: CertificateFormType) =>
  `${data.certificateType} - ${data.personName.trim()}.pdf`.replace(/[\\/:*?"<>|]/g, "");
