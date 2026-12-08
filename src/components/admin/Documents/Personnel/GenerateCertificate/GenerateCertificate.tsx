"use client";

import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import { yupResolver } from "@hookform/resolvers/yup";
import Link from "next/link";
import { useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "react-toastify";
import {
  documentActions,
  newDocumentId,
  useDocumentStore,
} from "../../hooks/useDocumentStore";
import { PERSONNEL_ROUTE, saveDataUrlBody } from "../../utils/documentUtils";
import CertificatePreview from "./CertificatePreview";
import CertificateForm from "./Form/CertificateForm";
import { CertificateFormType, certificateSchema } from "./Schema";
import {
  CertificateType,
  certificateFileName,
  nextCertificateNo,
  toCertificateContent,
  toFormValues,
} from "./utils/certificateFormData";
import {
  CERTIFICATE_HEIGHT,
  CERTIFICATE_WIDTH,
  certificateThumbnail,
  drawCertificate,
  loadCertificateAssets,
} from "./utils/drawCertificate";

/**
 * Document → Personnel → Generate Certificate: fill the form, check the
 * live preview, then download it as an A4 PDF that is also saved to the
 * person's Portal.
 */
export default function GenerateCertificatePage() {
  const { personnel } = useDocumentStore();
  const [isPending, setIsPending] = useState(false);

  const methods = useForm<CertificateFormType>({
    resolver: yupResolver(certificateSchema),
    defaultValues: toFormValues(),
  });
  const values = useWatch({ control: methods.control });

  const year = Number(values.issueDate?.slice(0, 4)) || new Date().getFullYear();
  const certificateNo = nextCertificateNo(personnel, year);

  const onSubmit = async (data: CertificateFormType) => {
    setIsPending(true);
    try {
      const canvas = document.createElement("canvas");
      const assets = await loadCertificateAssets(data.signature);
      drawCertificate(canvas, toCertificateContent(data, certificateNo), assets);

      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = (pageW * CERTIFICATE_HEIGHT) / CERTIFICATE_WIDTH;
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, pageW, pageH);
      pdf.setProperties({ title: `${data.certificateType} — ${data.personName}` });

      const fileName = certificateFileName(data);
      const pdfDataUrl = pdf.output("datauristring");
      const id = newDocumentId("pd");
      await saveDataUrlBody(id, pdfDataUrl);

      documentActions.addPersonnel({
        id,
        name: fileName,
        personName: data.personName.trim(),
        documentType: data.certificateType as CertificateType,
        description: [data.title.trim(), data.description.trim()].filter(Boolean).join(" — "),
        file: {
          name: fileName,
          type: "PDF",
          size: Math.round((pdfDataUrl.length - pdfDataUrl.indexOf(",") - 1) * 0.75),
        },
        image: certificateThumbnail(canvas),
        certificateNo,
      });

      pdf.save(fileName);
      toast.success(
        <span>
          Certificate {certificateNo} saved.{" "}
          <Link href={PERSONNEL_ROUTE} className="underline">
            Open Portal
          </Link>
        </span>
      );
      notify({
        title: "Certificate generated",
        message: `${certificateNo} · ${data.certificateType} for ${data.personName.trim()}`,
        kind: "success",
        source: "Document",
        href: PERSONNEL_ROUTE,
      });
      methods.reset({
        ...data,
        personName: "",
        description: "",
      });
    } catch {
      toast.error("Could not generate the certificate.");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <section className="rounded-lg border border-light-dark bg-white p-5">
        <h2 className="text-base font-semibold text-secondary">Certificate Details</h2>
        <p className="mb-4 text-xs text-secondary-gary">
          The PDF is downloaded and saved to the person in Portal.
        </p>
        <FormProvider {...methods}>
          <CertificateForm
            onSubmit={onSubmit}
            onReset={() => methods.reset(toFormValues())}
            isPending={isPending}
          />
        </FormProvider>
      </section>

      <section className="rounded-lg border border-light-dark bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-secondary">Preview</h2>
          <span className="rounded-full bg-light px-3 py-1 text-xs font-medium text-secondary">
            No. {certificateNo} · A4 landscape
          </span>
        </div>
        <CertificatePreview values={values} certificateNo={certificateNo} />
      </section>
    </div>
  );
}
