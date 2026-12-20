import { IArticleItem, mockArticlesListGrouped } from "@/src/components/admin/Styles/data/mockStyleData";
import { IStyleProperty } from "@/src/lib/redux/features/styleProperty/stylePropertyTypes";
import { IStyleImageSet, IStyleMedia, IStyleProperties } from "@/src/types/styleProperties";
import { newLocalId } from "@/src/utils/createLocalStore";
import { ARTICLE_IMAGES } from "../../data/mockWorkspaceData";
import { DEFAULT_TEMPLATE_NAME, STYLE_INDEX } from "../../data/mockStyleSizeCharts";
import { parseMoney } from "./money";

export const DEMO_ARTICLES: IArticleItem[] = mockArticlesListGrouped.flatMap((g) => g.items);

const DETAIL_QUESTIONS = [
  "Why this design is created?",
  "Why you will buy this style?",
  "Where you can wear this T-shirt?",
  "How much comfortability will you experience during wear?",
  "What is the most interesting info of this style?",
];

const ADDRESS = "Familie Munshi\n\nFamilie Munshi UG\nRobert Dißmann str.10\n65936, Frankfurt, Germany\ninfo@familiemunshi.de";

export const newImageSet = (media: IStyleMedia[] = []): IStyleImageSet => ({
  id: newLocalId("set"),
  media,
  defaultId: media[0]?.id ?? "",
  discount: "",
  colorway: "",
});

const DEMO_LABELS = ["Main Sketch", "Front View", "Detail 02"];
const demoSet = (): IStyleImageSet => ({
  id: "set-1",
  media: ARTICLE_IMAGES.map((image, i) => ({ id: `media-${i + 1}`, kind: "image", src: image.src, label: DEMO_LABELS[i] })),
  defaultId: "media-1",
  discount: "",
  colorway: "",
});

/** Example place in the category tree for the demo styles ("1.5.1.1.1"). */
const DEMO_CLASSIFICATION = [
  { id: "demo-group", name: "Damen", position: 1 },
  { id: "demo-parent", name: "Mode", position: 5 },
  { id: "demo-segment", name: "Oberteile & Indoor", position: 1 },
  { id: "demo-category", name: "Blusen", position: 1 },
  { id: "demo-sub", name: "Short Sleeve", position: 1 },
];

/** Values a style starts with: from "New Style", or the demo data. */
export const defaultProperties = (articleId: string, created?: IStyleProperty): IStyleProperties => {
  const demo = created ? undefined : (DEMO_ARTICLES.find((a) => a.style === articleId) ?? DEMO_ARTICLES[0]);
  const known = STYLE_INDEX.find((s) => s.style === articleId);
  return {
    classification: created ? (created.classification ?? []) : DEMO_CLASSIFICATION,
    collection: "",
    promotionalMonth: created?.deliveryMonth ?? "January",
    timeSchedule: "",
    scheduleDates: {},
    category: "",
    department: "",
    fit: demo?.fit ?? "",
    specialComment: "",
    generalComment: "",
    sizeChartTemplate: created ? created.sizeChartTemplate : (known?.templateName ?? DEFAULT_TEMPLATE_NAME),
    sizeRangeId: known?.sizeRangeId ?? "",
    sizes: null,
    protoQuantity: demo ? "10" : "",
    smsQuantity: demo ? "5" : "",

    assignedBranch: created ? created.assignedBranchName : (demo?.assignedBranch ?? ""),
    supplier: created ? created.supplierId : (demo?.supplier ?? ""),
    copiedFrom: created?.copiedFrom ?? "",
    active: true,
    cancellationReason: "",
    dataLocked: false,
    autoProtoRequest: created?.autoProtoSr ?? true,
    autoSmsRequest: created?.autoSmsSr ?? true,
    autoFfpRequest: created?.autoFfpSr ?? true,
    packingCode: demo?.packingCode ?? "",
    packingComment: "",
    transportMode: demo?.transportMode ?? "",
    sustainability: !!demo?.sustainability,
    fob: parseMoney(demo?.fob ?? "", "BDT"),
    retailPrice: parseMoney(demo?.retailPrice ?? "", "EUR"),
    virtualTrial: true,

    handfeel: demo ? "Soft & Premium Touch" : "",
    fabricStability: demo ? "High Durability & Preshrunk" : "",
    details: DETAIL_QUESTIONS.map((question, i) => ({ id: `q-${i + 1}`, question, answer: "", color: "" })),
    variations: demo ? ["212633", "212634"].filter((n) => n !== articleId) : [],
    betterTogether: [],
    recommendations: demo && articleId !== "213232" ? ["213232"] : [],
    customTeamwear: demo ? "Clubs & Organisations" : "",
    rentADress: demo ? "Everyday, Vacations" : "",
    goldenDraw: !!demo,
    promotionalHeader: demo ? "Summer Deals" : "",
    designedIn: "Germany",
    address: ADDRESS,

    imageSets: demo ? [demoSet()] : [{ id: "set-1", media: [], defaultId: "", discount: "", colorway: "" }],

    cancelled: false,
    transferring: false,
    approved: false,
    autoRequests: {},
    cellComments: {},
  };
};

/** Category sequence + style number, e.g. "1.5.1.1.1.212632". */
export const articleNumber = (classification: IStyleProperties["classification"], articleId: string) =>
  [...classification.map((c) => c.position), articleId].join(".");
