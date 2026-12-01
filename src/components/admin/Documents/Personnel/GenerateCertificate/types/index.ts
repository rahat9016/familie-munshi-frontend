import { CertificateFormType } from "../Schema";

export interface CertificateFormProps {
  onSubmit: (data: CertificateFormType) => void;
  onReset: () => void;
  isPending?: boolean;
}

export interface CertificatePreviewProps {
  values: Partial<CertificateFormType>;
  certificateNo: string;
}

/** What gets drawn — every field resolved to a display string. */
export interface CertificateContent {
  personName: string;
  certificateType: string;
  title: string;
  description: string;
  issueDate: string;
  issuedBy: string;
  designation: string;
  organization: string;
  certificateNo: string;
}
