"use client";

import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import { HomeProduct } from "../common/homeTypes";
import ProductGrid from "../common/ProductGrid";
import { isInCatalog, PublishedFilter, toPublishedTile } from "../common/publishedAdapter";

/** Product grid of a category: launched styles of that category first. */
export default function CatalogProducts({ products, ...filter }: PublishedFilter & { products: HomeProduct[] }) {
  const { styles } = usePublishedStyles();
  return <ProductGrid products={[...styles.filter((s) => isInCatalog(s, filter)).map(toPublishedTile), ...products]} cols={3} />;
}
