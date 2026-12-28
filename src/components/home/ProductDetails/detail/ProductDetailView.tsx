"use client";

import TeamwearBulkOrder, { BulkEntry } from "./TeamwearBulkOrder";
import { addToCart } from "@/src/lib/redux/features/cart/cartSlice";
import { toggleTrialRoom } from "@/src/lib/redux/features/trialRoom/trialRoomSlice";
import { toggleWishlist } from "@/src/lib/redux/features/wishlist/wishlistSlice";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { textColorOn } from "@/src/utils/hexColor";
import { Bell, Camera, Heart, Leaf, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import ProductCarousel from "../../common/ProductCarousel";
import { makeProducts } from "../../data/homeData";
import Accordion, { SpecList } from "./Accordion";
import ColorSwatches from "./ColorSwatches";
import DeliveryInfo from "./DeliveryInfo";
import Gallery from "./Gallery";
import SizeSelect from "./SizeSelect";
import { ProductDetail } from "./detailTypes";

const CAROUSELS = [
  { key: "variations", title: "Variations of this style", subtitle: "Explore similar colors and designs", demo: "variations" },
  { key: "betterTogether", title: "Better together", subtitle: "Complete your look with perfect pairings", demo: "better-together" },
  { key: "recommendations", title: "Recommendations", subtitle: "Handpicked selections just for you", demo: "recommendations" },
] as const;

const fmt = (n: number) => `€${n.toFixed(2)}`;

export default function ProductDetailView({ product }: { product: ProductDetail }) {
  const dispatch = useAppDispatch();
  const wishlistIds = useAppSelector((state) => state.wishlist.productIds);
  const wished = wishlistIds.includes(product.id);

  const trialRoomIds = useAppSelector((state) => state.trialRoom.productIds);
  const inTrialRoom = trialRoomIds.includes(product.id) || (product.slug ? trialRoomIds.includes(product.slug) : false);

  const [activeColor, setActiveColor] = useState(product.colors[0]?.id ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(false);

  // Gallery images follow the selected colour (fallback to the product set).
  const selected = product.colors.find((c) => c.id === activeColor);
  const galleryImages =
    selected?.images && selected.images.length ? selected.images : product.images;

  // A colour can have its own sale price.
  const { price, lastLowest, discountLabel } = selected?.price !== undefined ? { ...selected, price: selected.price } : product;
  const discounted = !!lastLowest && lastLowest > price;
  const hasTrial = product.virtualTrial !== false;

  const handleAddToBag = () => {
    if (product.sizes.length && !size) {
      setSizeError(true);
      toast.error("Please choose your size");
      return;
    }

    const selectedAttributes: Record<string, string> = {};
    if (selected) selectedAttributes.Color = selected.label;
    if (size) selectedAttributes.Size = size;

    dispatch(
      addToCart({
        productId: product.id,
        name: product.title,
        slug: product.slug,
        image: selected?.image || galleryImages[0] || product.images[0],
        price,
        compareAtPrice: lastLowest,
        quantity: 1,
        stock: product.inStock ? 99 : 0,
        variantName: selected?.label,
        selectedAttributes,
        freeShipping: product.delivery.cost === "free",
      })
    );
    toast.success("Added to bag");
  };

  /** Custom-Teamwear: every colour × size with a quantity goes in the bag at once. */
  const addBulk = (entries: BulkEntry[]) => {
    entries.forEach(({ colorId, size: entrySize, qty }) => {
      const color = product.colors.find((c) => c.id === colorId);
      dispatch(
        addToCart({
          productId: product.id,
          name: product.title,
          slug: product.slug,
          image: color?.image || product.images[0],
          price: color?.price ?? product.price,
          compareAtPrice: color?.lastLowest ?? product.lastLowest,
          quantity: qty,
          stock: 99999,
          variantName: color?.label,
          selectedAttributes: { Color: color?.label ?? "", Size: entrySize },
          freeShipping: product.delivery.cost === "free",
        })
      );
    });
    const pieces = entries.reduce((s, e) => s + e.qty, 0);
    toast.success(`${pieces} pieces added to bag`);
  };

  return (
    <div className="container px-4 xl:px-0 py-2 md:py-2">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Gallery — 65% width on desktop; swaps with the selected colour */}
        <div className="w-full lg:w-[65%] lg:shrink-0">
          <Gallery
            key={activeColor}
            images={galleryImages}
            alt={product.title}
            badge={
              product.sustainable && (
                <span className="flex items-center gap-1 rounded-md bg-green-100 px-2 py-1 text-xs font-bold uppercase text-green-700">
                  <Leaf size={14} /> Sustainable
                </span>
              )
            }
          />
        </div>

        {/* Info — fills the remaining ~35% after the gallery */}
        <div className="w-full lg:flex-1">
          {/* Brand */}
          <div className="mb-2">
            <Link
              href={product.brandHref ?? "#"}
              className="text-base font-bold text-secondary underline underline-offset-2"
            >
              {product.brand}
            </Link>
          </div>

          <h1 className="text-xl lg:text-3xl font-bold leading-snug text-secondary">{product.title}</h1>

          {/* Price */}
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${discounted ? "text-primary" : "text-secondary"}`}>
                {fmt(price)}
              </span>
              <span className="text-xs text-gray-500">VAT included</span>
            </div>
            {discounted && (
              <p className="mt-0.5 text-xs text-gray-500">
                Last lowest price:{" "}
                <span className="line-through">{fmt(lastLowest!)}</span>{" "}
                {discountLabel && (
                  <span className="font-semibold text-primary">{discountLabel}</span>
                )}
              </p>
            )}
          </div>

          {/* Colour */}
          <div className="mt-5">
            <p className="mb-2 text-sm text-gray-600">
              Colour: <span className="font-semibold text-secondary">{selected?.label || product.colourName}</span>
            </p>
            <ColorSwatches colors={product.colors} activeId={activeColor} onSelect={setActiveColor} />
          </div>

          {/* Out of stock note */}
          {!product.inStock && (
            <div className="mt-6">
              <p className="text-2xl font-bold text-secondary">Out of stock</p>
              <p className="text-sm text-gray-500">
                You&apos;ll get an email if this item comes back in stock.
              </p>
            </div>
          )}

          {/* Size + Recommended size (virtual try-on) */}
          {product.sizes.length > 0 && (
            <div className="mt-5 flex w-full items-end gap-1">
              {/* Size selector */}
              <div className="flex-1 min-w-0">
                <p className="mb-1.5 text-sm text-gray-600 truncate">Size</p>
                <SizeSelect
                  sizes={product.sizes}
                  value={size}
                  onChange={(s) => {
                    setSize(s);
                    setSizeError(false);
                  }}
                  error={sizeError}
                />
              </div>

              {/* Recommended size, measured with the camera */}
              {hasTrial && <>
              <div className="flex-1 min-w-0">
                <p className="mb-1.5 text-sm text-gray-600 truncate">Recommended Size</p>
                <input
                  type="text"
                  readOnly
                  value={size ?? ""}
                  placeholder="Measure with camera"
                  className="h-12 w-full rounded-lg border border-gray-300 bg-white p-1 pl-3 text-sm text-secondary placeholder:text-gray-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  dispatch(toggleTrialRoom(product.id));
                  if (inTrialRoom) {
                    toast.info("Removed from Trial Room");
                  } else {
                    toast.success(
                      <div className="flex flex-col gap-1">
                        <span>Added to Trial Room</span>
                        <Link
                          href="/trial-room"
                          className="text-primary hover:underline text-xs font-semibold"
                        >
                          Go to Trial Room →
                        </Link>
                      </div>
                    );
                  }
                }}
                aria-label="Find your size with camera"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-gray-300 text-secondary transition-colors hover:bg-light hover:text-primary"
              >
                <Camera size={20} className={inTrialRoom ? "text-primary" : ""} />
              </button>
              </>}
            </div>
          )}

          {/* CTA */}
          <div className="mt-4 flex items-center gap-3">
            {product.inStock ? (
              <button
                type="button"
                onClick={handleAddToBag}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-primary text-sm font-semibold text-white transition-transform hover:scale-[1.01]"
              >
                <ShoppingBag size={18} /> Add to bag
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toast.success("Reminder set")}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-secondary text-sm font-semibold text-white transition-transform hover:scale-[1.01]"
              >
                <Bell size={18} /> Set a reminder
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch(toggleWishlist(product.id))}
              aria-label="wishlist"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gray-300 hover:bg-light"
            >
              <Heart size={20} className={wished ? "text-red-500" : "text-secondary"} fill={wished ? "currentColor" : "none"} />
            </button>
          </div>

          {product.teamwear && <TeamwearBulkOrder product={product} onAdd={addBulk} />}

          {/* Delivery — not for bulk orders: they ship with production (review 27.12.2026) */}
          {!product.bulkOrder && (
            <div className="mt-6">
              <DeliveryInfo soldBy={product.soldBy} range={product.delivery.range} cost={product.delivery.cost} />
            </div>
          )}

          {/* Accordions */}
          <div className="mt-6">
            <Accordion title="Material & care">
              <SpecList items={product.material} />
              {!!product.careInstructions?.length && (
                <div className="mt-3 text-sm text-gray-600">
                  <p className="font-semibold text-secondary">Care Instructions:</p>
                  {product.careInstructions.map((c) => (
                    <p key={c.language} className="mt-1.5">
                      <span className="font-semibold text-secondary">{c.language}:</span> {c.text}
                    </p>
                  ))}
                </div>
              )}
            </Accordion>
            <Accordion title="Details">
              <SpecList items={product.details} />
              {!!product.questions?.length && (
                <dl className="space-y-2">
                  {product.questions.map((q) => (
                    <div key={q.id} className="text-sm">
                      <dt className="font-semibold text-secondary">{q.question}</dt>
                      <dd style={{ background: q.color || undefined, color: textColorOn(q.color) }} className={`whitespace-pre-line text-gray-600 ${q.color ? "rounded px-2 py-1" : ""}`}>
                        {q.answer}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {product.articleNumber && (
                <p className="mt-2 text-sm text-gray-600">
                  <span className="font-semibold text-secondary">Article number:</span> {product.articleNumber}
                </p>
              )}
            </Accordion>
            {product.sizeFit.length > 0 && (
              <Accordion title="Size & fit">
                <SpecList items={product.sizeFit} />
              </Accordion>
            )}
            {!!product.careLabelPrint?.length && (
              <Accordion title="Printed on the care label">
                <div className="whitespace-pre-line">
                  <SpecList items={product.careLabelPrint} />
                </div>
              </Accordion>
            )}
          </div>

        </div>
      </div>

      {/* Tight spacing on the product page (review 28.12.2026): care label → first
          carousel, header → products and products → next header. */}
      <div className="mt-4 flex flex-col gap-3">
        {CAROUSELS.map(({ key, title, subtitle, demo }) => {
          const products = product.related ? product.related[key] : makeProducts(`${demo}-${product.id}`, 12);
          return products.length ? (
            <ProductCarousel
              key={key}
              title={title}
              subtitle={subtitle}
              ctaLabel="View all"
              ctaHref="/categories"
              products={products}
              tileWidth="auto-cols-[70%] sm:auto-cols-[45%] lg:auto-cols-[calc((100%-2.25rem)/4)]"
              compact
              tight
            />
          ) : null;
        })}
      </div>
    </div>
  );
}
