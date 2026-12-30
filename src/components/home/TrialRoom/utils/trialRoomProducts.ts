import { IProduct } from "@/src/types/ecommerce/product";

/** Primary image, else the first one. */
export const primaryImageOf = (product?: IProduct) =>
  product?.images.find((img) => img.isPrimary) ?? product?.images[0];

/** Products in the trial room (stored by id or slug). */
export const selectTrialRoomProducts = (products: IProduct[], ids: string[]) =>
  products.filter((p) => ids.includes(p.id) || ids.includes(p.slug));
