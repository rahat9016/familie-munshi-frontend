"use client";

import { ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import { TrialRoomOutfitListProps } from "./types";
import { primaryImageOf } from "./utils/trialRoomProducts";

export default function TrialRoomOutfitList({
  products,
  activeId,
  onSelect,
  onRemove,
  onAddToBag,
  sizes,
  onSizeChange,
}: TrialRoomOutfitListProps) {
  if (products.length === 0) {
    return (
      <p className="text-sm text-muted-foreground rounded-xl border border-dashed border-border p-4">
        No outfit selected. Open the Trial Room from a product card to try it
        on.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-1 pb-4">
      {products.map((product) => {
        const image = primaryImageOf(product);
        const hasDiscount =
          !!product.compareAtPrice && product.compareAtPrice > product.price;
        const isActive = activeId === product.id;
        const size = sizes[product.id];

        return (
          <div
            key={product.id}
            role="button"
            tabIndex={0}
            aria-pressed={isActive}
            onClick={() => onSelect(product.id)}
            onKeyDown={(e) => e.key === "Enter" && onSelect(product.id)}
            className={`group flex flex-col relative rounded-xl border overflow-hidden cursor-pointer transition-all hover:border-primary/50 ${
              isActive
                ? "border-primary shadow-sm bg-primary/5"
                : "border-transparent bg-card"
            }`}
          >
            <div className="relative w-full overflow-hidden bg-light aspect-3/4">
              {image && (
                <Image
                  src={image.url}
                  alt={image.alt ?? product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(product);
                }}
                aria-label="Remove from trial room"
                className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-sm transition-transform hover:scale-110"
              >
                <X
                  size={14}
                  className="text-gray-500 hover:text-red-500 transition-colors"
                />
              </button>
            </div>

            <div className="flex-1 flex flex-col justify-between pt-2 px-3 pb-3">
              <div className="space-y-0.5">
                <p className="truncate text-[11px] font-bold text-secondary uppercase">
                  {product.brand?.name ?? "Brand"}
                </p>
                <span className="block truncate text-xs text-gray-600 group-hover:text-primary">
                  {product.name}
                </span>
                <p className="pt-1 text-sm font-bold text-primary">
                  ৳{product.price.toLocaleString()}
                </p>
                {hasDiscount && (
                  <p className="text-[10px] text-gray-500">
                    Originally: ৳{product.compareAtPrice!.toLocaleString()}
                  </p>
                )}
              </div>
              {size && size.options.length > 0 && (
                <label
                  className="mt-2 flex items-center gap-1.5 text-[11px] text-gray-600"
                  onClick={(e) => e.stopPropagation()}
                >
                  Size
                  <select
                    data-testid={`size-select-${product.id}`}
                    value={size.selected ?? ""}
                    onChange={(e) => onSizeChange(product.id, e.target.value)}
                    className="flex-1 rounded-md border border-border bg-background px-1.5 py-1 text-xs text-foreground"
                  >
                    {!size.selected && <option value="">Select</option>}
                    {size.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                        {option === size.suggested ? " (your size)" : ""}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {size?.suggested && size.selected === size.suggested && (
                <p data-testid={`size-auto-${product.id}`} className="mt-1 text-[10px] font-medium text-primary">
                  {size.bodySize
                    ? `Your size ${size.bodySize} isn't offered · closest picked`
                    : "Auto-selected from your body"}
                </p>
              )}
              <button
                type="button"
                className="mt-3 flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToBag(product);
                }}
              >
                <ShoppingBag size={14} />
                Add to Bag
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
