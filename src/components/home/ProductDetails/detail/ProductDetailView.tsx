"use client";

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
import ChangeProductModal from "../Designer/ChangeProductModal";
import DesignActions from "../Designer/DesignActions";
import DesignStage from "../Designer/DesignStage";
import DesignToolbar from "../Designer/DesignToolbar";
import { useProductDesigner } from "../Designer/hooks/useProductDesigner";
import ArtworkPanel from "../Designer/Panels/ArtworkPanel";
import EditTextPanel from "../Designer/Panels/EditTextPanel";
import EditUploadPanel from "../Designer/Panels/EditUploadPanel";
import NamesNumbersPanel from "../Designer/Panels/NamesNumbersPanel";
import { requestDesignPrice } from "../Designer/utils/customDesignDocument";
import { renderDesign } from "../Designer/utils/designImage";
import Accordion, { SpecList } from "./Accordion";
import ColorSwatches from "./ColorSwatches";
import DeliveryInfo from "./DeliveryInfo";
import Gallery from "./Gallery";
import SizeSelect from "./SizeSelect";
import TeamwearBulkOrder, { BulkEntry } from "./TeamwearBulkOrder";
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

  // "Start Designing" on Custom-Teamwear products (review 30.12.2026).
  const designer = useProductDesigner(product.slug, activeColor, galleryImages.length);
  const [changingProduct, setChangingProduct] = useState(false);
  const showsDesign = designer.designing || designer.hasSaved;
  const { panel, selected: picked } = designer;
  const editPanel = !designer.designing
    ? null
    : panel === "artwork"
      ? <ArtworkPanel designer={designer} />
      : panel === "upload" && picked?.kind === "image"
        ? <EditUploadPanel el={picked} designer={designer} onChangeProduct={() => setChangingProduct(true)} />
        : panel === "text" && picked?.kind === "text"
          ? <EditTextPanel el={picked} designer={designer} onChangeProduct={() => setChangingProduct(true)} />
          : null;

  /** The picture the design is on (the shown one, else the first with elements). */
  const designPicture = async () => {
    const views = [designer.view, ...galleryImages.map((_, i) => i)];
    const view = views.find((v) => designer.elements.some((e) => e.view === v)) ?? designer.view;
    return renderDesign(galleryImages[view] ?? galleryImages[0], designer.elements, view);
  };
  const colorwayCode = selected?.colorway || selected?.id || "";

  const downloadDesign = async () => {
    try {
      const a = document.createElement("a");
      a.href = await designPicture();
      a.download = `${product.articleNumber ?? product.slug}-${colorwayCode}-design.png`;
      a.click();
    } catch {
      toast.error("The picture could not be saved");
    }
  };

  const getPrice = async () => {
    try {
      const name = await requestDesignPrice({
        article: product.articleNumber ?? product.slug,
        colorway: colorwayCode,
        productTitle: product.title,
        colorLabel: selected?.label || product.colourName,
        picture: await designPicture(),
      });
      toast.success(`Design ${name} sent — we will confirm the price in the chat`);
    } catch {
      toast.error("The design could not be sent");
    }
  };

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
            still={showsDesign}
            view={showsDesign ? designer.view : undefined}
            onActiveChange={designer.setView}
            overlay={showsDesign ? (active) => <DesignStage designer={designer} view={active} editable={designer.designing} /> : undefined}
            top={designer.designing ? <DesignToolbar designer={designer} /> : undefined}
            rail={designer.designing && panel === "names" ? <NamesNumbersPanel designer={designer} /> : undefined}
            below={
              !designer.designing && designer.hasSaved ? (
                <DesignActions onChangeProduct={() => setChangingProduct(true)} onRedesign={designer.start} onDownload={downloadDesign} onGetPrice={getPrice} />
              ) : undefined
            }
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
          {/* Brand — Custom-Teamwear products can be designed (button styled like the Shopping Consultant) */}
          <div className="mb-2 flex items-start justify-between gap-3">
            <Link
              href={product.brandHref ?? "#"}
              className="text-base font-bold text-secondary underline underline-offset-2"
            >
              {product.brand}
            </Link>
            {product.teamwear && (
              <button
                type="button"
                data-start-designing
                onClick={designer.start}
                className="shrink-0 rounded-2xl bg-primary/20 px-2.5 py-1 text-center text-sm font-semibold leading-tight text-primary transition-transform hover:scale-105 hover:bg-primary/30"
              >
                Start <br /> Designing
              </button>
            )}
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
            <ColorSwatches
              colors={product.colors}
              activeId={activeColor}
              onSelect={(id) => {
                setActiveColor(id);
                designer.setView(0);
              }}
            />
          </div>

          {editPanel}
          {designer.designing && !editPanel && (
            <div className="mt-4 rounded-xl border border-dashed border-primary/50 bg-primary/5 p-4 text-sm text-secondary">
              <p className="font-semibold">Design your product</p>
              <p className="mt-1 text-xs text-gray-600">
                Use the buttons on the picture, paste a picture (Ctrl+V) or drop one on it. Drag to move; click it for more options.
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button type="button" onClick={() => void designer.save()} className="h-9 rounded-full border-2 border-secondary px-5 text-xs font-semibold hover:bg-secondary hover:text-white">
                  Save Design
                </button>
                <button type="button" onClick={() => setChangingProduct(true)} className="h-9 border-2 border-secondary px-3 text-xs font-semibold hover:bg-light">
                  Change Product
                </button>
              </div>
            </div>
          )}
          <ChangeProductModal open={changingProduct} slug={product.slug} elements={designer.elements} onClose={() => setChangingProduct(false)} />

          {!designer.designing && <>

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

          </>}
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
