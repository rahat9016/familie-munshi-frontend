import {
  COLORWAY_IMAGE_TYPES,
  COLORWAY_MAX_IMAGES,
  COLORWAY_STANDARDS,
  ColorwayFlag,
  ColorwayTextField,
  IColorway,
  IColorwayCreatePayload,
  IColorwayUpdatePayload,
} from "@/src/types/colorway";
import { ColorwayFormType } from "../Schema";

/** Root key — invalidating it refreshes the list and every detail query. */
export const COLORWAYS_QUERY_KEY = "colorways";
export const COLORWAYS_ENDPOINT = "/colorways";

export const COLORWAYS_ROUTE = "/admin/product-development/color-way";

export const colorwayEndpoint = (id: string) => `${COLORWAYS_ENDPOINT}/${id}`;
export const colorwayDetailQueryKey = (id: string) => [
  COLORWAYS_QUERY_KEY,
  "detail",
  id,
];
export const colorwayRoute = (id: string) => `${COLORWAYS_ROUTE}/${id}`;

export const colorwayImagesEndpoint = (id: string) =>
  `${colorwayEndpoint(id)}/images`;
export const colorwayImageEndpoint = (id: string, imageId: string) =>
  `${colorwayImagesEndpoint(id)}/${imageId}`;
export const colorwayImageOrderEndpoint = (id: string) =>
  `${colorwayImagesEndpoint(id)}/order`;

/** Image upload is multipart; overrides the instance's JSON default. */
export const MULTIPART_CONFIG = {
  headers: { "Content-Type": "multipart/form-data" },
};

/** Status filter values (redux `filter.sortBy`) → `isActive` query param. */
export const COLORWAY_STATUS_OPTIONS = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export const toIsActiveParam = (sortBy?: string) =>
  sortBy === "active" ? true : sortBy === "inactive" ? false : undefined;

const COLORWAY_FLAGS: ColorwayFlag[] = [
  "active",
  "inTheme",
  "sustainabilityLabel",
  "planSms",
  "plan3dSms",
  "actualSms",
];

const COLORWAY_TEXT_FIELDS = [
  "marketingName",
  "name",
  "colorSpecification",
  "description",
  "colorStandard",
  "colorReference",
  "hexCode",
] as const satisfies readonly ColorwayTextField[];

/** Fields the server ignores when blank — they can't be cleared. */
const NON_CLEARABLE: ColorwayTextField[] = [
  "marketingName",
  "name",
  "colorStandard",
  "hexCode",
];

/** Entity → form defaults (no item = create). */
export const toFormValues = (item?: IColorway): ColorwayFormType => ({
  marketingName: item?.marketingName ?? "",
  name: item?.name ?? "",
  colorSpecification: item?.colorSpecification ?? "",
  description: item?.description ?? "",
  colorStandard: item?.colorStandard ?? "",
  colorReference: item?.colorReference ?? "",
  hexCode: item?.hexCode ?? "",
  active: item?.active ?? true,
  inTheme: item?.inTheme ?? false,
  sustainabilityLabel: item?.sustainabilityLabel ?? false,
  planSms: item?.planSms ?? false,
  plan3dSms: item?.plan3dSms ?? false,
  actualSms: item?.actualSms ?? false,
});

export const toCreatePayload = (
  data: ColorwayFormType
): IColorwayCreatePayload => ({
  marketingName: data.marketingName.trim(),
  name: data.name.trim(),
});

/** PATCH body with changed fields only (`active` is sent as `isActive`). */
export const toUpdatePayload = (
  original: IColorway,
  data: ColorwayFormType
): IColorwayUpdatePayload => {
  const body: IColorwayUpdatePayload = {};

  COLORWAY_TEXT_FIELDS.forEach((field) => {
    let value = (data[field] ?? "").trim();
    if (field === "colorStandard" || field === "hexCode")
      value = value.toUpperCase();
    if (value === (original[field] ?? "")) return;
    if (!value && NON_CLEARABLE.includes(field)) return;
    body[field] = value;
  });

  COLORWAY_FLAGS.forEach((flag) => {
    if (data[flag] === original[flag]) return;
    if (flag === "active") body.isActive = data.active;
    else body[flag] = data[flag];
  });

  return body;
};

/** Color Standard options; an unknown stored value stays selectable. */
export const toStandardOptions = (current?: string | null) =>
  [
    ...COLORWAY_STANDARDS,
    ...(current && !(COLORWAY_STANDARDS as readonly string[]).includes(current)
      ? [current]
      : []),
  ].map((value) => ({ label: value, value }));

/** Client check before upload; server enforces the same rules (+ max size). */
export const validateImageFiles = (
  files: File[],
  existingCount: number
): string | null => {
  if (files.some((f) => !COLORWAY_IMAGE_TYPES.includes(f.type)))
    return "Images must be JPG, PNG or WEBP";
  if (existingCount + files.length > COLORWAY_MAX_IMAGES)
    return `A colorway holds at most ${COLORWAY_MAX_IMAGES} images`;
  return null;
};

/** POST /colorways/{id}/images body — one `images` part per file. */
export const toImagesFormData = (files: File[]) => {
  const fd = new FormData();
  files.forEach((f) => fd.append("images", f));
  return fd;
};

/** Image order with `imageId` moved to the front (new cover). */
export const toCoverOrder = (item: IColorway, imageId: string) => [
  imageId,
  ...item.images.map((img) => img.id).filter((id) => id !== imageId),
];

export const formatDateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
