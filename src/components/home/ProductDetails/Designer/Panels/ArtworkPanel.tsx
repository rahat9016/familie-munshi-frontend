"use client";

import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import LargeStorageGate from "@/src/components/admin/shared/LargeStorageGate/LargeStorageGate";
import { ProductDesigner } from "../hooks/useProductDesigner";
import { PanelShell } from "./PanelControls";

/**
 * Add Artwork: the Material library's artworks that have a Default Supplier Ref
 * Code (client p.10); a click puts one on the product.
 */
export default function ArtworkPanel({ designer }: { designer: ProductDesigner }) {
  return (
    <PanelShell title="Add Artwork" onClose={() => designer.setPanel(null)}>
      {/* The Material library lives in this browser's large storage. */}
      <LargeStorageGate>
        <Artworks designer={designer} />
      </LargeStorageGate>
    </PanelShell>
  );
}

function Artworks({ designer }: { designer: ProductDesigner }) {
  const { materials } = useMaterials();
  const artworks = materials.filter((m) => m.materialType === "Artwork" && m.defaultSupplierRefCode.trim() && m.image);
  return (
    <>
      {artworks.length === 0 ? (
        <p className="py-8 text-center text-xs text-gray-500">No artworks yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 py-3">
          {artworks.map((m) => (
            <button
              key={m.id}
              type="button"
              data-artwork={m.code}
              onClick={() => void designer.addUrl(m.image, m.material || m.code)}
              className="flex flex-col items-center gap-1 rounded-lg border border-gray-200 p-1.5 text-[10px] text-secondary hover:border-primary"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.image} alt={m.material} className="aspect-square w-full rounded object-contain" />
              <span className="line-clamp-1">{m.defaultSupplierRefCode}</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
