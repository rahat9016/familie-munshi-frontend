// Presentational types for the product details page (props-driven, no
// fetching/redux) so each piece is reusable + independent.

import { HomeProduct } from "../../common/homeTypes";

export interface DetailColor {
  id: string;
  label: string;
  /** swatch thumbnail */
  image: string;
  /** gallery images shown when this colour is selected */
  images?: string[];
  href?: string;
  /** Colorway number (Custom-Teamwear bulk orders reach the style's Supplier POs by it). */
  colorway?: string;
  /** price of this colour when it differs from the product's */
  price?: number;
  lastLowest?: number;
  discountLabel?: string;
}

export interface DetailSize {
  label: string;
  note?: string; // e.g. "Only 1 left"
  soldOut?: boolean;
}

export interface DetailSpec {
  label: string;
  value: string;
}

export interface ProductDetail {
  id: string;
  slug: string;
  brand: string;
  brandHref?: string;
  title: string;
  price: number;
  lastLowest?: number;
  discountLabel?: string; // "-22%"
  colourName: string;
  images: string[];
  colors: DetailColor[];
  sizes: DetailSize[];
  inStock: boolean;
  soldBy: string;
  delivery: { range: string; cost: string };
  material: DetailSpec[];
  details: DetailSpec[];
  sizeFit: DetailSpec[];
  articleNumber?: string;
  /** "Details" answered in the admin; color = highlight of the answer */
  questions?: { id: string; question: string; answer: string; color: string }[];
  /** printed on the care label: designed in, address */
  careLabelPrint?: DetailSpec[];
  /** "Care Instructions": one paragraph per language, e.g. "English: Do not bleach · …". */
  careInstructions?: { language: string; text: string }[];
  /** "Sustainable" badge on the pictures */
  sustainable?: boolean;
  /** Sold as Custom-Teamwear: customers order bulk quantities per colour and size. */
  teamwear?: boolean;
  /**
   * In "Bulk order for wholesale Business": team orders become Supplier POs
   * and the delivery block is hidden. Otherwise team orders take Branch Box stock.
   */
  bulkOrder?: boolean;
  /** virtual trial-room camera; shown unless false */
  virtualTrial?: boolean;
  /** the three carousels; demo products when absent */
  related?: Record<"variations" | "betterTogether" | "recommendations", HomeProduct[]>;
}
