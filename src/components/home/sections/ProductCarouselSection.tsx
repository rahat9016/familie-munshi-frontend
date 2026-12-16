import SectionCta from "../common/SectionCta";
import SectionHeader from "../common/SectionHeader";
import { HomeProduct } from "../common/homeTypes";
import PromotedCarousel from "./PromotedCarousel";

interface ProductCarouselSectionProps {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaHref?: string;
  products: HomeProduct[];
  /** number of stacked rows in the carousel */
  rows?: 1 | 2;
}

/** Centered header + horizontal product carousel. The only product section on home. */
export default function ProductCarouselSection({
  title,
  subtitle,
  ctaLabel,
  ctaHref,
  products,
  rows = 1,
}: ProductCarouselSectionProps) {
  return (
    <section>
      <SectionHeader title={title} subtitle={subtitle} />
      {ctaLabel && <SectionCta label={ctaLabel} href={ctaHref} />}
      <PromotedCarousel title={title} products={products} rows={rows} />
    </section>
  );
}
