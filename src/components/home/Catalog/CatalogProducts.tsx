"use client";

import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import { HomeProduct } from "../common/homeTypes";
import ProductGrid from "../common/ProductGrid";
import { byCollection, isBulkOrderPage, isInCatalog, PublishedFilter, toPublishedTile } from "../common/publishedAdapter";

interface CatalogProductsProps extends PublishedFilter {
  products: HomeProduct[];
  /** Bulk-order pages: picked "Collection" filter values. */
  collections?: string[];
}

/**
 * Product grid of a category: its styles first, then the demo products.
 * Bulk-order pages sort by collection and, while a Collection filter is
 * picked, show only those styles.
 */
export default function CatalogProducts({ products, collections = [], ...filter }: CatalogProductsProps) {
  const { styles } = usePublishedStyles();
  const bulk = isBulkOrderPage(filter.categoryName);
  const shown = styles.filter((s) => isInCatalog(s, filter));
  const tiles = (bulk ? byCollection(shown, collections) : shown).map(toPublishedTile);
  return <ProductGrid products={bulk && collections.length ? tiles : [...tiles, ...products]} cols={3} />;
}
