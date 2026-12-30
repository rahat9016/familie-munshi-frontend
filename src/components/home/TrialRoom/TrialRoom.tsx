"use client";

import { useIsClient } from "@/src/hooks/useIsClient";
import { useShopProducts } from "@/src/hooks/useShopProducts";
import { addToCart } from "@/src/lib/redux/features/cart/cartSlice";
import { removeFromTrialRoom } from "@/src/lib/redux/features/trialRoom/trialRoomSlice";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { IProduct } from "@/src/types/ecommerce/product";
import type { BodyMeasurements } from "@/src/types/tryOn";
import { yupResolver } from "@hookform/resolvers/yup";
import { Camera, Ruler } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import HeightForm from "./Form/HeightForm";
import { heightSchema, HeightFormType } from "./Schema";
import TrialRoomOutfitList from "./TrialRoomOutfitList";
import TrialRoomStage from "./TrialRoomStage";
import { OutfitSize } from "./types";
import { productSizes, suggestSize } from "./utils/bodySize";
import {
  readSavedHeight,
  saveHeight,
  toHeightCm,
  toHeightFormValues,
} from "./utils/heightFormData";
import {
  primaryImageOf,
  selectTrialRoomProducts,
} from "./utils/trialRoomProducts";

/** "M", or "S · closest available: M" when the body size is not offered. */
const sizeLabelOf = (size?: OutfitSize) =>
  size?.suggested && (size.bodySize ? `${size.bodySize} · closest available: ${size.suggested}` : size.suggested);

export default function TrialRoomPage() {
  const dispatch = useAppDispatch();
  const trialRoomIds = useAppSelector((state) => state.trialRoom.productIds);
  const shopProducts = useShopProducts();
  const selectedProducts = selectTrialRoomProducts(shopProducts, trialRoomIds);

  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const mounted = useIsClient();

  // Auto size: height (saved on this device) + girths from the live camera.
  const [heightCm, setHeightCm] = useState<number | undefined>(readSavedHeight);
  const [editingHeight, setEditingHeight] = useState(false);
  const [measurements, setMeasurements] = useState<BodyMeasurements | null>(null);
  const [chosenSizes, setChosenSizes] = useState<Record<string, string>>({});
  const heightMethods = useForm<HeightFormType>({
    resolver: yupResolver(heightSchema) as Resolver<HeightFormType>,
    defaultValues: toHeightFormValues(heightCm),
  });

  const sizes = useMemo(() => {
    const out: Record<string, OutfitSize> = {};
    selectedProducts.forEach((p) => {
      const suggestion = measurements ? suggestSize(measurements, p) : null;
      const suggested = suggestion?.size;
      out[p.id] = {
        options: productSizes(p),
        suggested,
        bodySize: suggestion && !suggestion.exact ? suggestion.chartSize : undefined,
        selected: chosenSizes[p.id] ?? suggested,
      };
    });
    return out;
  }, [selectedProducts, measurements, chosenSizes]);

  const submitHeight = (values: HeightFormType) => {
    const cm = toHeightCm(values);
    saveHeight(cm);
    setHeightCm(cm);
    setMeasurements(null);
    setEditingHeight(false);
    heightMethods.reset(toHeightFormValues(cm));
  };

  const onMeasured = (m: BodyMeasurements | null) => {
    setMeasurements(m);
    // A new measurement replaces the user's earlier manual picks.
    setChosenSizes({});
  };
  // The picked product while it's still in the room, else the first one.
  const activeId = selectedProducts.some((p) => p.id === activeProductId)
    ? activeProductId
    : (selectedProducts[0]?.id ?? null);

  if (!mounted) {
    return (
      <div className="container px-4 sm:px-6 lg:px-8 py-20 flex justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  const activeProduct = selectedProducts.find((p) => p.id === activeId);

  const remove = (product: IProduct) => {
    dispatch(removeFromTrialRoom(product.id));
    dispatch(removeFromTrialRoom(product.slug));
  };

  const addToBag = (product: IProduct) => {
    const size = sizes[product.id]?.selected;
    // Only a variant the size alone decides; with several colours the colour stays open.
    const matches = size
      ? product.variants.filter((v) =>
          v.attributes.some((a) => a.name.toLowerCase() === "size" && a.value === size)
        )
      : [];
    const variant = matches.length === 1 ? matches[0] : undefined;
    dispatch(
      addToCart({
        productId: product.id,
        variantId: variant?.id,
        slug: product.slug,
        name: product.name,
        price: variant?.price ?? product.price,
        compareAtPrice: variant?.compareAtPrice ?? product.compareAtPrice,
        quantity: 1,
        stock: variant?.stock ?? 10,
        image: product.images[0]?.url ?? "",
        variantName: variant?.name ?? size,
        selectedAttributes: variant
          ? Object.fromEntries(variant.attributes.map((a) => [a.name, a.value]))
          : size
            ? { Size: size }
            : undefined,
      })
    );
    remove(product);
    toast.success(`${product.name}${size ? ` (${size})` : ""} added to bag!`);
  };

  return (
    <div className="container px-4 sm:px-6 lg:px-8">
      <div className="py-2">
        <div className="flex flex-col items-center text-center gap-2 mb-2">
          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 text-primary">
            <Camera size={26} />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">
            Virtual Trial Room
          </h1>
          <p className="text-sm text-muted-foreground">
            Try the outfit on live with your camera before you buy.
          </p>
        </div>

        <div className="grid gap-2 lg:grid-cols-[1.4fr_1fr] items-start">
          <div className="flex flex-col gap-2">
            {!heightCm || editingHeight ? (
              <FormProvider {...heightMethods}>
                <HeightForm
                  onSubmit={submitHeight}
                  onCancel={heightCm ? () => setEditingHeight(false) : undefined}
                />
              </FormProvider>
            ) : (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Ruler size={14} className="text-primary" />
                Height: {heightCm} cm
                {measurements &&
                  ` · Chest ~${measurements.chestCm} · Waist ~${measurements.waistCm} · Hip ~${measurements.hipCm} cm`}
                <button
                  type="button"
                  onClick={() => setEditingHeight(true)}
                  className="underline cursor-pointer"
                >
                  Change
                </button>
              </p>
            )}
            <TrialRoomStage
              garmentImageUrl={primaryImageOf(activeProduct)?.url}
              garmentName={activeProduct?.name}
              heightCm={heightCm}
              sizeLabel={activeId ? sizeLabelOf(sizes[activeId]) : undefined}
              onMeasured={onMeasured}
              onChangeHeight={() => setEditingHeight(true)}
            />
          </div>
          <TrialRoomOutfitList
            products={selectedProducts}
            activeId={activeId}
            onSelect={setActiveProductId}
            onRemove={remove}
            onAddToBag={addToBag}
            sizes={sizes}
            onSizeChange={(id, size) => setChosenSizes((prev) => ({ ...prev, [id]: size }))}
          />
        </div>
      </div>
    </div>
  );
}
