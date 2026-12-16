"use client";

import { Skeleton } from "@/src/components/ui/skeleton";
import { usePublishedStyles } from "@/src/hooks/usePublishedStyles";
import Link from "next/link";
import { useMemo } from "react";
import { toPublishedDetail } from "../../common/publishedAdapter";
import ProductDetailView from "./ProductDetailView";

/** Product page of a style launched from the admin ("/products/style-212632"). */
export default function PublishedProduct({ slug }: { slug: string }) {
  const { styles, isLoading } = usePublishedStyles();
  const product = useMemo(() => {
    const style = styles.find((s) => s.slug === slug);
    return style && toPublishedDetail(style, styles);
  }, [styles, slug]);

  if (product) return <ProductDetailView key={slug} product={product} />;
  if (isLoading)
    return (
      <div className="container flex flex-col gap-4 px-4 py-2 lg:flex-row xl:px-0" aria-busy="true">
        <Skeleton className="aspect-4/5 w-full rounded-xl lg:w-[65%]" />
        <div className="flex-1 space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>
    );
  return (
    <div className="container flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <h1 className="text-2xl font-bold text-secondary">This product is not available</h1>
      <p className="text-sm text-gray-500">It may have been taken out of the shop.</p>
      <Link href="/categories" className="mt-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white">Continue shopping</Link>
    </div>
  );
}
