"use client";

import { useDelete } from "@/src/hooks/useDelete";
import { useGet } from "@/src/hooks/useGet";
import { usePatch } from "@/src/hooks/usePatch";
import { usePost } from "@/src/hooks/usePost";
import { usePut } from "@/src/hooks/usePut";
import { getColorwayDisplayCode, IColorway } from "@/src/types/colorway";
import { IGenericErrorResponse } from "@/src/types/common/common";
import { getApiErrorMessage, getApiFieldErrors } from "@/src/utils/apiError";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ColorwayFormModal from "../ColorwayFormModal";
import { ColorwayFormType, colorwaySchema } from "../Schema";
import {
  colorwayDetailQueryKey,
  colorwayEndpoint,
  colorwayImageEndpoint,
  colorwayImageOrderEndpoint,
  colorwayImagesEndpoint,
  COLORWAYS_QUERY_KEY,
  MULTIPART_CONFIG,
  toCoverOrder,
  toFormValues,
  toImagesFormData,
  toUpdatePayload,
  validateImageFiles,
} from "../utils/colorwayFormData";
import { ColorwayEditProps } from "./types";

const invalidateKeys = [[COLORWAYS_QUERY_KEY]];

const statusOf = (err: unknown) =>
  (err as IGenericErrorResponse | undefined)?.statusCode;

const FORM_FIELDS = new Set(Object.keys(toFormValues()));

/** Update dialog shared by the list and the detail page. */
export default function ColorwayEdit({ colorway, onClose }: ColorwayEditProps) {
  const colorwayId = colorway?.id ?? "";
  const queryClient = useQueryClient();

  // GET /colorways/{id} — keeps the gallery current after image changes.
  const { data } = useGet<IColorway>(
    colorwayEndpoint(colorwayId),
    colorwayDetailQueryKey(colorwayId),
    undefined,
    { enabled: !!colorwayId }
  );
  const current = data?.data ?? colorway;

  // ── Fields ────────────────────────────────────────────────────────────
  const methods = useForm<ColorwayFormType>({
    resolver: yupResolver(colorwaySchema) as Resolver<ColorwayFormType>,
    defaultValues: toFormValues(),
  });

  // usePatch / usePut / useDelete toast their own errors; usePost does not.
  const {
    mutateAsync: updateColorway,
    isPending,
    error,
    reset: resetUpdate,
  } = usePatch<IColorway>(undefined, invalidateKeys);

  // Reset once per open — image refetches must not wipe unsaved edits.
  useEffect(() => {
    if (!colorway) return;
    methods.reset(toFormValues(colorway));
    resetUpdate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorway?.id]);

  const onSubmit = (values: ColorwayFormType) => {
    if (!colorway) return;
    const payload = toUpdatePayload(colorway, values);
    if (Object.keys(payload).length === 0) {
      toast.info("No changes to save");
      onClose();
      return;
    }

    updateColorway({
      url: colorwayEndpoint(colorway.id),
      data: payload as Record<string, unknown>,
    })
      .then(() => {
        toast.success(`Colorway ${getColorwayDisplayCode(colorway)} updated`);
        onClose();
      })
      .catch((err) => {
        // usePatch already toasts; mark the offending fields.
        getApiFieldErrors(err).forEach(({ field, message }) => {
          const name = field === "isActive" ? "active" : field;
          if (FORM_FIELDS.has(name))
            methods.setError(name as keyof ColorwayFormType, { message });
        });
        if (statusOf(err) === 404) {
          onClose();
          queryClient.invalidateQueries({ queryKey: [COLORWAYS_QUERY_KEY] });
        }
      });
  };

  // ── Images (saved immediately) ────────────────────────────────────────
  const { mutateAsync: uploadImages, isPending: isUploading } =
    usePost<IColorway>(undefined, undefined, invalidateKeys);
  const { mutateAsync: deleteImage } = useDelete<IColorway>(
    undefined,
    invalidateKeys
  );
  const { mutateAsync: reorderImages } = usePut<IColorway>(
    undefined,
    invalidateKeys
  );

  /** Every intake path — drop, click, multi select — lands here. */
  const handleImageFiles = async (files: File[]) => {
    if (!current || files.length === 0) return;
    const invalid = validateImageFiles(files, current.images.length);
    if (invalid) {
      toast.error(invalid);
      return;
    }
    try {
      await uploadImages({
        endpoint: colorwayImagesEndpoint(current.id),
        data: toImagesFormData(files),
        config: MULTIPART_CONFIG,
      });
      toast.success(
        `${files.length} image${files.length > 1 ? "s" : ""} added`
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not upload the image"));
    }
  };

  const handleRemoveImage = (index: number) => {
    const image = current?.images[index];
    if (!current || !image) return;
    deleteImage({ url: colorwayImageEndpoint(current.id, image.id) }).catch(
      () => undefined
    );
  };

  const handleSetCover = (index: number) => {
    const image = current?.images[index];
    if (!current || !image || index === 0) return;
    reorderImages({
      url: colorwayImageOrderEndpoint(current.id),
      data: { imageIds: toCoverOrder(current, image.id) },
    }).catch(() => undefined);
  };

  // Gallery expects { id, thumbnail }; presigned URL serves as both sizes.
  const galleryImages = useMemo(
    () =>
      (current?.images ?? []).map((img) => ({
        id: img.id,
        thumbnail: img.url,
      })),
    [current?.images]
  );

  return (
    <FormProvider {...methods}>
      <ColorwayFormModal
        isOpen={!!colorway}
        isEditMode
        onSubmit={onSubmit}
        onCancel={onClose}
        error={error}
        isPending={isPending}
        currentStandard={current?.colorStandard}
        images={
          current
            ? {
                images: galleryImages,
                alt: current.marketingName,
                isUploading,
                onAdd: handleImageFiles,
                onRemove: handleRemoveImage,
                onSetPrimary: handleSetCover,
              }
            : undefined
        }
      />
    </FormProvider>
  );
}
