import ProductDetailView from "@/src/components/home/ProductDetails/detail/ProductDetailView";
import PublishedProduct from "@/src/components/home/ProductDetails/detail/PublishedProduct";
import { getProductDetail } from "@/src/components/home/ProductDetails/detail/detailData";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  // Styles launched from the admin (Style → Properties).
  if (slug.startsWith("style-")) return <PublishedProduct slug={slug} />;

  return <ProductDetailView product={getProductDetail(slug)} />;
}
