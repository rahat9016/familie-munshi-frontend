import { IColorway } from "@/src/lib/redux/features/colorway/colorwayTypes";
import { ICartItem } from "@/src/types/ecommerce/cart";
import { IPublishedStyle } from "@/src/types/styleProperties";
import { ITeamwearOrderLine } from "@/src/types/teamwearOrder";

/** sessionStorage key: number of the team order just placed, for the success page. */
export const LAST_TEAMWEAR_ORDER_KEY = "teamwear.lastOrder";

/** Style SKU of a cart item of a published style (null for other products). */
export const styleSkuOf = (item: ICartItem, styles: IPublishedStyle[], colorways: Record<string, IColorway>) => {
  const style = styles.find((s) => s.slug === item.productId);
  if (!style) return null;
  const label = item.selectedAttributes?.Color ?? "";
  const published = style.colors.find((c) => c.label === label);
  // Styles published before the colorway number was kept: match the marketing name.
  const colorway =
    published?.colorway ??
    Object.values(colorways).find((c) => c.articleIds.includes(style.number) && c.name === label)?.colorway ??
    Object.values(colorways).find((c) => c.name === label)?.colorway ??
    label;
  return { style, articleId: style.number, colorway, marketingName: label, size: item.selectedAttributes?.Size ?? "" };
};

/**
 * Cart items of styles in "Bulk order for wholesale Business" → order lines
 * (style, colorway, size, qty); they become Supplier POs. Team orders of
 * launched styles are normal shop orders (client review 27.12.2026).
 */
export const teamwearLines = (
  items: ICartItem[],
  styles: IPublishedStyle[],
  colorways: Record<string, IColorway>
): ITeamwearOrderLine[] =>
  items.flatMap((item) => {
    const sku = styleSkuOf(item, styles, colorways);
    if (!sku?.style.bulkOrder) return [];
    return [
      {
        articleId: sku.articleId,
        colorway: sku.colorway,
        marketingName: sku.marketingName,
        size: sku.size,
        qty: item.quantity,
        title: item.name,
        slug: item.slug,
        image: item.image,
        price: item.price,
      },
    ];
  });
