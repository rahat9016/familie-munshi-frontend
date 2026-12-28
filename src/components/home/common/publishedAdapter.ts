import { IProduct } from "@/src/types/ecommerce/product";
import { IPublishedColor, IPublishedStyle, WEBSITE_COLLECTIONS } from "@/src/types/styleProperties";
import { VIDEO_PREFIX } from "@/src/utils/publishedStyles";
import { ProductDetail } from "../ProductDetails/detail/detailTypes";
import { HomeProduct } from "./homeTypes";

const BRAND = "Familie Munshi";
const FALLBACK_IMAGE = "/image.png";

const round = (n: number) => Math.round(n * 100) / 100;
const salePrice = (price: number, discount: number) => round(price * (1 - discount / 100));
const imagesOf = (c: IPublishedColor) => c.media.filter((m) => !m.startsWith(VIDEO_PREFIX));
const pictureOf = (s: IPublishedStyle) => s.colors.flatMap(imagesOf)[0] ?? FALLBACK_IMAGE;

/** Price block of one image box; its sale percent counts for that box only. */
const priceOf = (s: IPublishedStyle, discount: number) => ({
  price: salePrice(s.price, discount),
  lastLowest: discount > 0 ? s.price : undefined,
  discountLabel: discount > 0 ? `-${discount}%` : undefined,
});

/** Launched style → product tile. */
export const toPublishedTile = (s: IPublishedStyle): HomeProduct => {
  const best = priceOf(s, Math.max(0, ...s.colors.map((c) => c.discount)));
  return {
    id: s.slug,
    slug: s.slug,
    image: pictureOf(s),
    brand: BRAND,
    name: s.title,
    price: best.price,
    originalPrice: best.lastLowest,
    lastLowest: best.lastLowest,
    lastLowestLabel: best.discountLabel,
    href: `/products/${s.slug}`,
    sustainable: s.sustainable,
    virtualTrial: s.virtualTrial,
  };
};

/** Launched style → product page. `all` = every launched style, for the three carousels. */
export const toPublishedDetail = (s: IPublishedStyle, all: IPublishedStyle[]): ProductDetail => {
  const linked = (numbers: string[]) =>
    numbers.flatMap((n) => all.filter((x) => x.number === n && n !== s.number)).map(toPublishedTile);
  return {
    id: s.slug,
    slug: s.slug,
    brand: BRAND,
    brandHref: "/brands",
    title: s.title,
    ...priceOf(s, s.colors[0]?.discount ?? 0),
    colourName: s.colors[0]?.label ?? "",
    // No picture yet: the placeholder, so the product page still opens cleanly.
    images: s.colors.flatMap((c) => c.media).length ? s.colors.flatMap((c) => c.media) : [FALLBACK_IMAGE],
    colors: s.colors.map((c) => ({
      id: c.code,
      label: c.label,
      colorway: c.colorway,
      image: imagesOf(c)[0] ?? pictureOf(s),
      images: c.media,
      ...priceOf(s, c.discount),
    })),
    sizes: s.sizes.map((label) => ({ label })),
    inStock: true,
    soldBy: BRAND,
    delivery: { range: "3 – 5 working days", cost: "" },
    material: s.material,
    details: [],
    questions: s.details,
    careLabelPrint: s.careLabelPrint,
    careInstructions: s.careInstructions,
    sizeFit: s.fit ? [{ label: "Fit", value: s.fit }] : [],
    articleNumber: s.number,
    sustainable: s.sustainable,
    virtualTrial: s.virtualTrial,
    teamwear: !!s.bulkOrder || s.customTeamwear.length > 0,
    bulkOrder: !!s.bulkOrder,
    related: {
      variations: linked(s.variations),
      betterTogether: linked(s.betterTogether),
      recommendations: linked(s.recommendations),
    },
  };
};

/** Launched style → catalog product, for search, wishlist and trial room. */
export const toPublishedProduct = (s: IPublishedStyle): IProduct => {
  const tile = toPublishedTile(s);
  return {
    id: s.slug,
    slug: s.slug,
    name: s.title,
    description: "",
    price: tile.price,
    compareAtPrice: tile.lastLowest,
    images: [{ id: `${s.slug}-1`, url: tile.image, isPrimary: true }],
    category: { id: s.classificationIds.at(-1) ?? "", name: s.title.split(" - ")[0], slug: "" },
    brand: { id: "familie-munshi", name: BRAND, slug: "familie-munshi" },
    variants: [],
    attributes: [],
    stock: 99,
    sku: s.number,
    rating: 0,
    totalReviews: 0,
    isFeatured: false,
    isActive: true,
    isSustainable: s.sustainable,
    createdAt: "",
    updatedAt: "",
  };
};

export interface PublishedFilter {
  /** Category id of the link, or a slug like "rent-a-dress". */
  category?: string;
  categoryName?: string;
  subCategoryId?: string;
}

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const asSlug = (text: string) => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");

/**
 * Custom-Teamwear → "Bulk order for wholesale Business" (and its sub-category
 * pages, whose links keep the category name).
 */
export const isBulkOrderPage = (categoryName = "") => asSlug(categoryName).startsWith("bulk-order");

/**
 * Is this style sold on the catalog page the visitor opened?
 * - Bulk-order styles ("Catalogue Published" … ) are only on the Bulk-order page,
 *   and on its sub-category pages picked in "Custom-Teamwear (Sub Category)" (review 27.12.2026).
 * - Launched styles: always on the pages of the Classification picked when the
 *   article was created (parent category, category, sub category — client 28.12.2026),
 *   plus the pages picked in Marketing Info. A Product Presentation parent page
 *   shows them only when no category under that parent is picked.
 */
export const isInCatalog = (s: IPublishedStyle, { category = "", categoryName = "", subCategoryId }: PublishedFilter) => {
  const pages = s.pageIds;
  if (isBulkOrderPage(categoryName)) return !!s.bulkOrder && (!subCategoryId || !!pages?.subCategories.includes(subCategoryId));
  if (s.bulkOrder) return false;
  if (subCategoryId) return s.classificationIds.includes(subCategoryId) || !!pages?.subCategories.includes(subCategoryId);
  if (s.classificationIds.includes(category)) return true;
  if (pages && (pages.categories.includes(category) || pages.parents.includes(category))) return true;
  const key = asSlug(categoryName || category);
  if (key === "rent-a-dress") return s.rentADress.length > 0;
  if (key === "custom-teamwear") return s.customTeamwear.length > 0;
  if (key === "golden-draw") return s.goldenDraw;
  return [...s.rentADress, ...s.customTeamwear].some((name) => same(name, categoryName || category));
};

const COLLECTION_ORDER: readonly string[] = WEBSITE_COLLECTIONS;
const collectionRank = (s: IPublishedStyle) => {
  const i = s.collection ? COLLECTION_ORDER.indexOf(s.collection) : -1;
  return i < 0 ? COLLECTION_ORDER.length : i;
};

/** Bulk-order pages: NOOS, then Monthly/Main, then Special Collection; only the picked ones when filtered. */
export const byCollection = (styles: IPublishedStyle[], picked: string[]) =>
  styles
    .filter((s) => !picked.length || (!!s.collection && picked.includes(s.collection)))
    .sort((a, b) => collectionRank(a) - collectionRank(b));
