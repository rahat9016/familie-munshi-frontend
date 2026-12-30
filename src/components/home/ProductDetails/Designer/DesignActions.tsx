"use client";

import { CreditCard, Save } from "lucide-react";
import { useState } from "react";

const BOX = "h-8 border-2 border-secondary px-2.5 text-xs font-semibold text-secondary hover:bg-light disabled:opacity-40";

/**
 * Under the picture once a design is saved: Change Product, Re-Design,
 * Save | Share (download) and Get Price (client p.9).
 */
export default function DesignActions({
  onChangeProduct,
  onRedesign,
  onDownload,
  onGetPrice,
}: {
  onChangeProduct: () => void;
  onRedesign: () => void;
  onDownload: () => Promise<void>;
  onGetPrice: () => Promise<void>;
}) {
  const [busy, setBusy] = useState<"download" | "price">();
  const run = (kind: "download" | "price", task: () => Promise<void>) => {
    setBusy(kind);
    void task().finally(() => setBusy(undefined));
  };
  return (
    <div data-design-actions className="mt-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex gap-1.5">
        <button type="button" className={BOX} onClick={onChangeProduct}>
          Change Product
        </button>
        <button type="button" className={BOX} onClick={onRedesign}>
          Re-Design
        </button>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!!busy}
          onClick={() => run("download", onDownload)}
          className="flex h-9 items-center gap-1.5 rounded-full border border-secondary px-4 text-xs font-semibold text-secondary hover:bg-light disabled:opacity-50"
        >
          <Save size={14} /> {busy === "download" ? "Saving…" : "Save | Share"}
        </button>
        <button
          type="button"
          disabled={!!busy}
          onClick={() => run("price", onGetPrice)}
          className="flex h-9 items-center gap-1.5 rounded-full bg-secondary px-4 text-xs font-semibold text-white hover:bg-secondary/90 disabled:opacity-50"
        >
          <CreditCard size={14} /> {busy === "price" ? "Sending…" : "Get Price"}
        </button>
      </div>
    </div>
  );
}
