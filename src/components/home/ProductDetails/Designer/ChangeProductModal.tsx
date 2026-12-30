"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import { useRouter } from "next/navigation";
import { DesignElement } from "./types";
import { carryDesign } from "./utils/designStore";

/**
 * "Change Product": the other Custom-Teamwear products of the same category;
 * the one clicked opens with this design on it (client p.9).
 */
export default function ChangeProductModal({ open, slug, elements, onClose }: { open: boolean; slug: string; elements: DesignElement[]; onClose: () => void }) {
  const router = useRouter();
  const { styles } = usePublishedStyles();
  const current = styles.find((s) => s.slug === slug);
  const sameCategory = (cats: string[]) => !current?.customTeamwear.length || cats.some((c) => current.customTeamwear.includes(c));
  const products = styles.filter((s) => s.slug !== slug && (s.customTeamwear.length > 0 || s.bulkOrder) && sameCategory(s.customTeamwear));

  const pick = async (target: string) => {
    await carryDesign(elements);
    onClose();
    router.push(`/products/${target}?design=carry`);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Change Product</DialogTitle>
        </DialogHeader>
        {products.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500">No other products in this category yet.</p>
        ) : (
          <div className="grid max-h-[65vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
            {products.map((s) => (
              <button
                key={s.slug}
                type="button"
                data-change-product={s.slug}
                onClick={() => void pick(s.slug)}
                className="flex flex-col gap-1 rounded-lg border border-gray-200 p-2 text-left text-xs hover:border-primary"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.colors[0]?.media.find((m) => !m.startsWith("video:")) ?? "/placeholder.png"} alt={s.title} className="aspect-3/4 w-full rounded object-cover" />
                <span className="line-clamp-2 font-semibold text-secondary">{s.title}</span>
                <span className="text-gray-500">€{s.price.toFixed(2)}</span>
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
