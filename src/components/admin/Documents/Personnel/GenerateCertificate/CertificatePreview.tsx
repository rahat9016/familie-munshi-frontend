"use client";

import { useEffect, useRef } from "react";
import { CertificatePreviewProps } from "./types";
import { toCertificateContent } from "./utils/certificateFormData";
import { drawCertificate } from "./utils/drawCertificate";

/** Live, to-scale preview — the same drawing is exported to PDF. */
export default function CertificatePreview({ values, certificateNo }: CertificatePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const content = toCertificateContent(values, certificateNo);
  const key = JSON.stringify(content);

  useEffect(() => {
    if (canvasRef.current) drawCertificate(canvasRef.current, content);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Certificate preview for ${content.personName}`}
      className="h-auto w-full rounded-md border border-light-dark shadow-sm"
    />
  );
}
