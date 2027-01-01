import { IGeneratedPdf } from "@/src/types/styleWorkspace";
import { deleteImage, getImage, putImage } from "@/src/utils/imageStore";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import type { jsPDF } from "jspdf";
import { toast } from "react-toastify";

const key = (id: string) => `ws-pdf:${id}`;

export const createPdf = async (orientation: "portrait" | "landscape" = "portrait") => {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  return { pdf: new jsPDF({ unit: "mm", format: "a4", orientation }), autoTable };
};

export const ORANGE: [number, number, number] = [240, 122, 28];
export const NAVY: [number, number, number] = [31, 42, 68];

/** Header band + footer page numbers on every page. */
export const decorate = (pdf: jsPDF, title: string, subtitle: string) => {
  const pages = pdf.getNumberOfPages();
  const w = pdf.internal.pageSize.getWidth();
  const h = pdf.internal.pageSize.getHeight();
  for (let i = 1; i <= pages; i++) {
    pdf.setPage(i);
    pdf.setFillColor(...ORANGE);
    pdf.rect(0, 0, w, 4, "F");
    pdf.setFontSize(8);
    pdf.setTextColor(120);
    pdf.text(`FAMILIE MUNSHI · ${title}`, 12, h - 8);
    pdf.text(subtitle, w / 2, h - 8, { align: "center" });
    pdf.text(`Page ${i} of ${pages}`, w - 12, h - 8, { align: "right" });
  }
};

/** Store the PDF body in IndexedDB and return its metadata. */
export const storePdf = async (pdf: jsPDF, name: string): Promise<IGeneratedPdf> => {
  // Viewers show the title instead of the blob URL's random id.
  pdf.setProperties({ title: name.replace(/\.pdf$/i, "") });
  const dataUrl = pdf.output("datauristring");
  const meta: IGeneratedPdf = {
    id: newLocalId("pdf"),
    name,
    size: Math.round((dataUrl.length - dataUrl.indexOf(",") - 1) * 0.75),
    createdAt: nowIso(),
  };
  await putImage(key(meta.id), dataUrl);
  return meta;
};

export const downloadPdf = async (meta: IGeneratedPdf) => {
  const dataUrl = await getImage(key(meta.id));
  if (!dataUrl) {
    toast.info("PDF is no longer stored in this browser — generate it again.");
    return;
  }
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = meta.name;
  a.click();
};

/** Blob URL of a stored PDF for an in-page viewer (revoke it when done); null = no longer stored. */
export const loadPdfUrl = async (meta: IGeneratedPdf): Promise<string | null> => {
  const dataUrl = await getImage(key(meta.id));
  if (!dataUrl) return null;
  return URL.createObjectURL(await (await fetch(dataUrl)).blob());
};

/** Remove a stored PDF body (its metadata is the caller's). */
export const deletePdf = (meta: IGeneratedPdf) => deleteImage(key(meta.id));

export const mailtoFor = (subject: string, body: string) =>
  `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
