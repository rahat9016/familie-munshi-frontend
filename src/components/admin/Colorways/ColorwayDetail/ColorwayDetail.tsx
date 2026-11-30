"use client";

import { DetailFieldColumn } from "@/src/components/admin/shared/DetailFields";
import ImageGalleryPanel from "@/src/components/admin/shared/ImageGalleryPanel";
import TableTopBarHeader from "@/src/components/shared/TableTopBarHeader";
import { Button } from "@/src/components/ui/button";
import { Skeleton } from "@/src/components/ui/skeleton";
import { PERMISSION } from "@/src/constants/auth/permissions";
import { useGet } from "@/src/hooks/useGet";
import { selectHasPermission } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IColorway } from "@/src/types/colorway";
import { getApiErrorMessage } from "@/src/utils/apiError";
import { ArrowLeft, Palette, Pencil } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import ColorwayEdit from "../ColorwayEdit/ColorwayEdit";
import {
  colorwayDetailQueryKey,
  colorwayEndpoint,
  COLORWAYS_ROUTE,
  formatDateTime,
} from "../utils/colorwayFormData";
import { ColorwayDetailProps, ColorwayDetailRow } from "./types";

const NO_ARTICLES: string[] = [];

function DetailSkeleton() {
  return (
    <div className="w-full space-y-4">
      <div className="rounded-lg border border-light-dark bg-white px-5 py-4 shadow-sm">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-72" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Skeleton className="h-72 lg:col-span-3" />
        <div className="grid grid-cols-1 gap-4 lg:col-span-9 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, col) => (
            <div key={col} className="space-y-2">
              {Array.from({ length: 6 }).map((_, row) => (
                <Skeleton key={row} className="h-8 w-full" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Read-only detail page — edits go through the Edit dialog. */
export default function ColorwayDetail({ colorwayId }: ColorwayDetailProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const canUpdate = useAppSelector(
    selectHasPermission(PERMISSION.COLORWAY_UPDATE)
  );

  // GET /colorways/{id}
  const { data, isLoading, error } = useGet<IColorway>(
    colorwayEndpoint(colorwayId),
    colorwayDetailQueryKey(colorwayId),
    undefined,
    { enabled: !!colorwayId }
  );
  const colorway = data?.data;

  // Article mapping isn't in the backend yet — still local (redux, by code).
  const linkedArticleIds = useAppSelector(
    (state) =>
      (colorway && state.colorway.items[colorway.code]?.articleIds) ||
      NO_ARTICLES
  );

  // Gallery expects { id, thumbnail }; presigned URL serves as both sizes.
  const galleryImages = useMemo(
    () =>
      (colorway?.images ?? []).map((img) => ({
        id: img.id,
        thumbnail: img.url,
      })),
    [colorway?.images]
  );

  if (isLoading) return <DetailSkeleton />;

  if (!colorway) {
    return (
      <div className="space-y-3 p-6">
        <p className="text-sm text-secondary-gary">
          {error?.statusCode === 404 || !error
            ? "This colorway no longer exists."
            : getApiErrorMessage(error, "Could not load the colorway.")}
        </p>
        <Link
          href={COLORWAYS_ROUTE}
          className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to Color Way
        </Link>
      </div>
    );
  }

  const text = (label: string, value?: string | null): ColorwayDetailRow => ({
    kind: "readonly",
    label,
    value: value ?? "",
  });
  const flag = (label: string, value: boolean): ColorwayDetailRow =>
    text(label, value ? "Yes" : "No");

  const columnOne: ColorwayDetailRow[] = [
    { kind: "readonly", label: "Code", value: colorway.code, emphasis: true },
    text("Color Marketing Name", colorway.marketingName),
    text("Colorway", colorway.name),
    text("Color Specification", colorway.colorSpecification),
    text("Description", colorway.description),
    text("Color Standard", colorway.colorStandard),
    text("Color Reference", colorway.colorReference),
    text("Color Hex", colorway.hexCode),
  ];

  const columnTwo: ColorwayDetailRow[] = [
    flag("Active", colorway.active),
    flag("In Theme", colorway.inTheme),
    flag("Sustainability Label", colorway.sustainabilityLabel),
    flag("Plan SMS", colorway.planSms),
    flag("Plan 3D SMS", colorway.plan3dSms),
    flag("Actual SMS", colorway.actualSms),
  ];

  const columnThree: ColorwayDetailRow[] = [
    text("Created", formatDateTime(colorway.createdAt)),
    text("Updated", formatDateTime(colorway.updatedAt)),
    text("Linked Articles", String(linkedArticleIds.length)),
    text("Images", String(colorway.images.length)),
  ];

  const column = (rows: ColorwayDetailRow[]) => (
    <DetailFieldColumn rows={rows} record={colorway} />
  );

  return (
    <div className="w-full space-y-4">
      <div className="rounded-lg border border-light-dark bg-white px-5 py-4 shadow-sm">
        <TableTopBarHeader
          icon={<Palette />}
          currentLabel={colorway.code}
          title={
            <span className="flex items-center gap-3">
              <span
                className="size-7 shrink-0 rounded-md border border-light-dark"
                style={{ backgroundColor: colorway.hexCode || "#ffffff" }}
                title={colorway.hexCode ?? undefined}
              />
              <span className="text-xl font-bold tracking-tight text-secondary-dark md:text-2xl">
                {colorway.marketingName}
              </span>
            </span>
          }
          action={
            canUpdate && (
              <Button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="cursor-pointer gap-1.5"
              >
                <Pencil className="size-4" />
                Edit
              </Button>
            )
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <ImageGalleryPanel
            images={galleryImages}
            alt={colorway.marketingName}
            className="h-full"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:col-span-9 lg:grid-cols-3">
          {column(columnOne)}
          {column(columnTwo)}
          {column(columnThree)}
        </div>
      </div>

      <ColorwayEdit
        colorway={isEditOpen ? colorway : undefined}
        onClose={() => setIsEditOpen(false)}
      />
    </div>
  );
}
