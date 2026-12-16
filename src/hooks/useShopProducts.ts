"use client";

import { toPublishedProduct } from "@/src/components/home/common/publishedAdapter";
import { dummyProducts } from "@/src/data/dummyProducts";
import { useMemo } from "react";
import { usePublishedStyles } from "./usePublishedStyles";

/** Every product of the shop: launched styles first, then the demo catalog. */
export function useShopProducts() {
  const { styles } = usePublishedStyles();
  return useMemo(() => [...styles.map(toPublishedProduct), ...dummyProducts], [styles]);
}
