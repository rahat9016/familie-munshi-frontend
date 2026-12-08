"use client";

import { useEffect, useRef, useState } from "react";
import { CertificatePreviewProps } from "./types";
import { toCertificateContent } from "./utils/certificateFormData";
import {
  CertificateAssets,
  drawCertificate,
  loadCertificateAssets,
} from "./utils/drawCertificate";

/** Live, to-scale preview — the same drawing is exported to PDF. */
export default function CertificatePreview({ values, certificateNo }: CertificatePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [assets, setAssets] = useState<CertificateAssets>({});
  const content = toCertificateContent(values, certificateNo);
  const key = JSON.stringify(content);

  useEffect(() => {
    let alive = true;
    void loadCertificateAssets(values.signature).then((next) => {
      if (alive) setAssets(next);
    });
    return () => {
      alive = false;
    };
  }, [values.signature]);

  useEffect(() => {
    if (canvasRef.current) drawCertificate(canvasRef.current, content, assets);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, assets]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Certificate preview for ${content.personName}`}
      className="h-auto w-full rounded-md border border-light-dark shadow-sm"
    />
  );
}
