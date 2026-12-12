"use client";

import { DetailFieldColumn, DetailRow } from "@/src/components/admin/shared/DetailFields";
import ImageGalleryPanel from "@/src/components/admin/shared/ImageGalleryPanel";
import {
  addColorwayImages,
  ColorwayFlag,
  ColorwayTextField,
  removeColorwayImage,
  setColorwayField,
  setColorwayFlag,
  setPrimaryColorwayImage,
} from "@/src/lib/redux/features/colorway/colorwaySlice";
import { IColorway } from "@/src/lib/redux/features/colorway/colorwayTypes";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { prepareGalleryImages } from "@/src/utils/galleryImage";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { toast } from "react-toastify";
import { ArticleRouteParams, articleRoute } from "../../utils/workspaceUtils";

type Row = DetailRow<ColorwayTextField, ColorwayFlag>;

const MAIN: Row[] = [
  { kind: "text", label: "Color Marketing Name", field: "name" },
  { kind: "text", label: "Colorway", field: "colorway" },
  { kind: "text", label: "Color Specification", field: "spec", multiline: true },
  { kind: "text", label: "Description", field: "description", multiline: true },
];
const COLOR: Row[] = [
  { kind: "text", label: "Color Standard", field: "standard" },
  { kind: "text", label: "Color Reference", field: "pantone" },
  { kind: "text", label: "Hex Color", field: "colorHex", type: "color" },
  { kind: "text", label: "Color Start Date", field: "startDate", type: "date" },
  { kind: "text", label: "Color End Date", field: "endDate", type: "date" },
  { kind: "text", label: "Stock Clearance Date", field: "clearanceDate", type: "date" },
];
const FLAGS: Row[] = [
  { kind: "flag", label: "Active", field: "active" },
  { kind: "flag", label: "In Theme", field: "inTheme" },
  { kind: "flag", label: "Sust Label Off", field: "sustLabelOff" },
  { kind: "flag", label: "Plan SMS", field: "planSms" },
  { kind: "flag", label: "Plan 3D SMS", field: "plan3dSms" },
  { kind: "flag", label: "Actual SMS", field: "actualSms" },
];

/** Style → Colorways → click a Code: everything about one colorway, editable. */
export default function StyleColorwayDetail({ route, code }: { route: ArticleRouteParams; code: string }) {
  const dispatch = useAppDispatch();
  const colorway: IColorway | undefined = useAppSelector((s) => s.colorway.items[code]);
  const back = articleRoute(route, "Colorways");

  if (!colorway) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Colorway {code} not found.</p>
        <Link href={back} className="text-sm text-primary underline">
          Back to colorways
        </Link>
      </div>
    );
  }

  const onText = (field: ColorwayTextField, value: string) => {
    dispatch(setColorwayField({ code, field, value }));
  };
  const onFlag = (field: ColorwayFlag, value: boolean) => dispatch(setColorwayFlag({ code, field, value }));

  const addImages = async (files: File[]) => {
    try {
      dispatch(addColorwayImages({ code, images: await prepareGalleryImages(files) }));
    } catch (e) {
      toast.error((e as Error).message || "Could not add the image");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-lg border border-light-dark bg-white px-4 py-3">
        <Link
          href={back}
          aria-label="Back to colorways"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <span className="size-9 shrink-0 rounded-md border border-light-dark" style={{ background: colorway.colorHex || "#FFFFFF" }} />
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-secondary-gary">
            Colorway · {colorway.code} · Style {route.articleId}
          </p>
          <h1 className="truncate text-lg font-semibold text-secondary">
            {colorway.colorway} {colorway.name}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <ImageGalleryPanel
            images={colorway.images}
            alt={colorway.name}
            previewClassName="h-80"
            onAdd={addImages}
            onRemove={(index) => dispatch(removeColorwayImage({ code, index }))}
            onSetPrimary={(index) => dispatch(setPrimaryColorwayImage({ code, index }))}
          />
        </div>
        <div className="grid grid-cols-1 content-start gap-4 lg:col-span-8 lg:grid-cols-2">
          <DetailFieldColumn rows={MAIN} record={colorway} onText={onText} onFlag={onFlag} />
          <DetailFieldColumn rows={[...COLOR, ...FLAGS]} record={colorway} onText={onText} onFlag={onFlag} />
        </div>
      </div>
    </div>
  );
}
