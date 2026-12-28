"use client";

import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import { useMemo } from "react";
import { HomeProduct } from "../common/homeTypes";
import ProductCarousel from "../common/ProductCarousel";
import { toPublishedTile } from "../common/publishedAdapter";

/** Carousel of a home page row; launched styles with this "Promotional Header" come first. */
export default function PromotedCarousel({ title, products, rows }: { title: string; products: HomeProduct[]; rows: 1 | 2 }) {
  const { styles } = usePublishedStyles();
  const all = useMemo(
    // Bulk-order styles are only on the Bulk-order pages.
    () => [...styles.filter((s) => !s.bulkOrder && s.promotionalHeader === title).map(toPublishedTile), ...products],
    [styles, title, products]
  );
  return (
    <ProductCarousel
      products={all}
      rows={rows}
      tileWidth="auto-cols-[70%] sm:auto-cols-[45%] lg:auto-cols-[calc((100%-2.25rem)/4)]"
    />
  );
}
