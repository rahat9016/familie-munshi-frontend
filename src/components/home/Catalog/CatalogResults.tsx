"use client";

import { useState } from "react";
import { HomeProduct } from "../common/homeTypes";
import { isBulkOrderPage, PublishedFilter } from "../common/publishedAdapter";
import CatalogProducts from "./CatalogProducts";
import FilterBar from "./FilterBar";

/** Filter pills + product grid of a catalog page; the Collection filter only on Bulk-order pages. */
export default function CatalogResults({ products, ...filter }: PublishedFilter & { products: HomeProduct[] }) {
  const [collections, setCollections] = useState<string[]>([]);
  const bulk = isBulkOrderPage(filter.categoryName);
  return (
    <>
      <FilterBar collection={bulk ? { selected: collections, onChange: setCollections } : undefined} />
      <div className="mt-1">
        <CatalogProducts {...filter} products={products} collections={bulk ? collections : []} />
      </div>
    </>
  );
}
