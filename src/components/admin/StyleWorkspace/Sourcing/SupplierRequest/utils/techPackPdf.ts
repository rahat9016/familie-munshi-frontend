import { IMaterial } from "@/src/components/admin/Materials/types";
import { IColorway } from "@/src/lib/redux/features/colorway/colorwayTypes";
import { ICareLabel } from "@/src/types/careLabel";
import { ITimeSchedule, MilestoneDates } from "@/src/types/playbook";
import { ISizeRange } from "@/src/types/sizeChart";
import { IStyleProperties } from "@/src/types/styleProperties";
import {
  DocState,
  IDataSheetRef,
  IGeneratedPdf,
  ILabeledImage,
  ISample,
  ISupplierRequest,
  PROMOTE_STATUSES,
  PromoteStatus,
} from "@/src/types/styleWorkspace";
import { format, isValid, parseISO } from "date-fns";
import { IStyleWorkspace } from "../../../hooks/useWorkspaceStore";
import { articleNumber } from "../../../Properties/utils/styleProperties";
import { translateComposition } from "../../../utils/fiberNames";
import { createPdf, storePdf } from "../../../utils/pdfUtils";
import { dateTime, shortDate } from "../../../utils/workspaceUtils";
import { disclaimerOf } from "./supplierRequestFormData";
import { createLayout, loadLogo, PageHead, Pair } from "./techPackLayout";
import {
  BomLookups,
  drawBom,
  drawCareComposition,
  drawColorwaysAndSamples,
  drawCover,
  drawImageSheet,
  drawReview,
  drawSizeChart,
  drawSpecSheet,
  TechPackColorway,
} from "./techPackSheets";

export interface TechPackInput {
  articleId: string;
  sr: ISupplierRequest;
  /** Samples set to "Requested" — only these go to the supplier. */
  samples: ISample[];
  sheets: IDataSheetRef[];
  promoteStatus: PromoteStatus;
  p: IStyleProperties;
  /** The style's Time Schedule (Properties): quarter, collection type, delivery date. */
  schedule?: ITimeSchedule;
  sizeRange?: ISizeRange;
  sizes: string[];
  colorways: TechPackColorway[];
  /** Pictures of the style (Properties); the main one is the cover's sketch. */
  pictures: ILabeledImage[];
  mainPicture?: ILabeledImage;
  ws: Pick<IStyleWorkspace, "imageSheets" | "specSheets" | "boms" | "sizeCharts" | "reviews">;
  ranges: ISizeRange[];
  careLabels: ICareLabel[];
  colorLibrary: IColorway[];
  materials: IMaterial[];
  /** Country of origin of the style's supplier (Supplier tab) — "Made in" on the care label. */
  madeIn: string;
}

const STATE: Record<DocState, string> = { DRAFT: "Draft", APPROVED: "Approved", FREEZED: "Freezed" };

const row = (label: string, value: unknown): Pair => [label, value == null ? "" : String(value)];
const yesNo = (value: boolean) => (value ? "Yes" : "No");
/** "Approved-Production 8/25/2026, 8:07 AM", as in the client's sheet headers. */
const stateLine = (state: string, phase: string, at: string) => `${state}${phase ? `-${phase}` : ""} ${dateTime(at)}`.trim();

const rank = (s: PromoteStatus) => PROMOTE_STATUSES.indexOf(s);

/**
 * Time Schedule milestone the SR Due Date comes from, by Promote Status
 * (review 30.12.2026): Tech Pack published → Proto Sample Ex Country, Proto
 * Comment published → SMS Ex Country, Production Tech Pack published / Free For
 * Production → Delivery Time From. Before the tech pack: the request's own date.
 */
const dueMilestone = (status: PromoteStatus): keyof MilestoneDates | null => {
  if (rank(status) >= rank("Production Tech Pack(TP) Published")) return "deliveryFrom";
  if (rank(status) >= rank("Proto Comment Published")) return "smsExCountry";
  if (rank(status) >= rank("Tech Pack(TP) Published")) return "protoSampleExCountry";
  return null;
};

/** The sheet's own record: same name first, then the given fallbacks, then the first one. */
const resolve = <T,>(list: T[], ...matches: ((item: T) => boolean)[]) =>
  matches.reduce<T | undefined>((found, match) => found ?? list.find(match), undefined) ?? list[0];

/** "December 29, 2026 at 9:14:29 AM Coordinated Universal Time". */
export const generatedAt = (date = new Date()) =>
  `${date.toLocaleString("en-US", { timeZone: "UTC", dateStyle: "long", timeStyle: "medium" })} Coordinated Universal Time`;

/** The style's colorways from the Color Way library; the demo codes until it has its own. */
export const techPackColorways = (library: IColorway[], articleId: string, activeCodes: string[]): TechPackColorway[] => {
  const own = library.filter((c) => c.articleIds.includes(articleId));
  if (!own.length)
    return activeCodes.map((colorway) => ({
      colorway,
      name: "",
      pantone: "",
      standard: "",
      sustLabelOff: false,
      planSms: false,
      startDate: "",
      endDate: "",
      clearanceDate: "",
      active: true,
    }));
  return own.map((c) => ({
    colorway: c.colorway,
    name: c.name,
    pantone: c.pantone,
    standard: c.standard,
    sustLabelOff: c.sustLabelOff,
    planSms: c.planSms,
    startDate: shortDate(c.startDate),
    endDate: shortDate(c.endDate),
    clearanceDate: shortDate(c.clearanceDate),
    active: c.active,
  }));
};

/**
 * Data package PDF sent to the supplier, in the layout of the client's Centric8
 * "Full WS" (review 29.12.2026): cover sheet with disclaimer, properties and main
 * sketch, colorways and requested samples, then every selected data sheet in its
 * order. Every page carries the FAMILIE MUNSHI header bar with the logo.
 */
export async function buildTechPackPdf(input: TechPackInput): Promise<IGeneratedPdf> {
  const { articleId, sr, samples, sheets, p, ws } = input;
  const [{ pdf, autoTable }, logo] = await Promise.all([createPdf(), loadLogo()]);
  const packageName = `${sr.dataPackageTemplate} - ${articleId}: ${sr.supplier}`;
  const L = createLayout(pdf, autoTable, { docTitle: packageName, logo });
  const coverHead: PageHead = { article: articleId, title: packageName, right: generatedAt() };
  const head = (title: string, right: string): PageHead => ({ article: articleId, title, right });

  // Filled from the rest of the style where the client's sheet has fields we don't keep on Properties.
  const article = articleNumber(p.classification, articleId);
  // Milestone dates of the style's Time Schedule; dates changed for this style win.
  const dates: Partial<MilestoneDates> = { ...input.schedule?.dates, ...p.scheduleDates };
  const delivery = parseISO(dates.deliveryFrom || "");
  const deliveryMonth = isValid(delivery) ? format(delivery, "MMMM d, yyyy") : "";
  const milestone = dueMilestone(input.promoteStatus);
  const dueDate = (milestone && dates[milestone]) || sr.dueDate;
  const mainBom = resolve(
    ws.boms,
    (b) => sheets.some((s) => s.type === "Style BOM" && s.id === b.id),
    (b) => b.phase === (sr.srType === "Production" ? "Production" : "Sample")
  );
  const mainComposition = (mainBom?.compositions ?? [])
    .map((c) => {
      const code = mainBom?.placements.find((x) => x.id === c.placementId)?.materialCode;
      return `${c.keyMaterial}: ${[code, translateComposition(c.compositionText, "code")].filter(Boolean).join(", ")}`;
    })
    .join(" / ");
  const team = resolve(ws.sizeCharts, (c) => sheets.some((s) => s.type === "Size Chart" && s.id === c.id))?.info;
  const sizes = input.sizes.length > 1 ? `${input.sizes[0]}-${input.sizes[input.sizes.length - 1]}` : input.sizes.join("");

  if (sr.includeCoverSheet)
    await drawCover(L, {
      head: coverHead,
      disclaimer: disclaimerOf(sr),
      message: sr.coverMessage,
      mainPicture: input.mainPicture,
      properties: [
        [
          row("Article", article),
          row("Promote Status", input.promoteStatus),
          row("Style", articleId),
          row("Department", p.department),
          row("Collection", p.collection),
          row("Collection Type", input.schedule?.collectionType),
          row("Category", p.category),
          row("Promotional Month", p.promotionalMonth),
        ],
        [
          row("Quarter", input.schedule?.quarter),
          row("Delivery Month", deliveryMonth),
          row("Timeschedule Theme", p.timeSchedule),
          row("Assigned Branch", p.assignedBranch),
          row("Designated Supplier", sr.supplier),
          row("Supplier Request", sr.name),
          row("SR Type", sr.srType),
          row("SR Due Date", shortDate(dueDate)),
        ],
      ],
      more: [
        {
          title: "Properties",
          sets: [
            [
              row("SMS Qty.", p.smsQuantity),
              row("Proto Qty.", p.protoQuantity),
              row("Product Group", mainBom?.placements.find((x) => x.section === "Fabric")?.materialClass),
              row("Main Materials Composition", mainComposition),
              row("Fit", p.fit),
              row("Style Name", team?.styleName),
              row("Special Comment", p.specialComment),
              row("General Comment", p.generalComment),
            ],
            [
              row("Sizes", sizes),
              row("Default Size", input.sizeRange?.defaultSize),
              row("Size Range", input.sizeRange?.name),
              row("Size Chart Template", p.sizeChartTemplate),
              row("Designer", team?.designer),
              row("Engineer", team?.technician),
              row("Merchandiser", team?.merchandiser),
              row("Pattern Maker", team?.patternMaker),
            ],
          ],
        },
        {
          title: "Additional Information",
          sets: [
            [row("Active Colorways", input.colorways.filter((c) => c.active).map((c) => c.colorway).join(", ")), row("Copied From", p.copiedFrom)],
            [row("Active", yesNo(p.active)), row("Data Locked", yesNo(p.dataLocked)), row("Virtual Trial", yesNo(p.virtualTrial))],
          ],
        },
        {
          title: "Packing Instructions",
          sets: [[row("Packing Code", p.packingCode), row("Packing Comment", p.packingComment)], [row("Transport Mode", p.transportMode)]],
        },
        { title: "Sustainability", sets: [[row("Sustainable Product", yesNo(p.sustainability))], []] },
        {
          title: "Print on Care Label",
          sets: [[row("Manufacturers Address", p.address)], [row("Designed in", p.designedIn), row("Made in", input.madeIn)]],
        },
      ],
    });

  if (sr.includeCoverSheet || samples.length)
    drawColorwaysAndSamples(
      L,
      coverHead,
      input.colorways,
      samples.map((s) => ({
        name: s.name,
        request: sr.name,
        colorway: s.colorway,
        size: s.size,
        quantity: String(s.quantity ?? ""),
        instructions: s.specialInstructions,
        requestStatus: s.requestStatus,
        srStatus: sr.srStatus,
        planHandover: shortDate(s.planHandoverDate),
      }))
    );

  const lookups: BomLookups = {
    colorInfo: (color) => {
      if (!color) return undefined;
      const c = input.colorLibrary.find((x) => x.name === color || x.colorway === color || x.code === color);
      if (c) return { pantone: c.pantone, hex: c.colorHex };
      const m = input.materials.flatMap((x) => x.coloredMaterials ?? []).find((x) => x.name === color);
      return m ? { pantone: m.pantone, hex: "" } : undefined;
    },
    materialImage: (code) => input.materials.find((m) => m.code === code)?.image || undefined,
  };

  // Colorway of the Properties image box a picture is in.
  const colorwayOf = (src: string) => p.imageSets.find((set) => set.media.some((m) => m.src === src))?.colorway || undefined;

  for (const sheet of sheets) {
    switch (sheet.type) {
      case "Image Data Sheet": {
        const found = resolve(ws.imageSheets, (s) => s.id === sheet.id, (s) => s.name === sheet.name);
        const images = found?.images.length ? found.images : input.pictures;
        await drawImageSheet(
          L,
          head(found?.name ?? sheet.name, stateLine(STATE[found?.state ?? sheet.state], found?.phase ?? sheet.phase, found?.modifiedAt ?? sheet.modifiedAt)),
          images.map((i) => ({ ...i, colorway: colorwayOf(i.src) }))
        );
        break;
      }
      case "Spec Data Sheet": {
        const spec = resolve(ws.specSheets, (s) => s.id === sheet.id, (s) => s.name === sheet.name, (s) => s.specType === sheet.description);
        await drawSpecSheet(L, head(spec?.name ?? sheet.name, stateLine(STATE[spec?.state ?? sheet.state], "", spec?.modifiedAt ?? sheet.modifiedAt)), spec, article);
        break;
      }
      case "Style BOM": {
        const bom = resolve(ws.boms, (b) => b.id === sheet.id, (b) => b.name === sheet.name, (b) => b.phase === sheet.phase);
        const bomHead = head("BOM", stateLine(STATE[bom?.state ?? sheet.state], bom?.phase ?? sheet.phase, bom?.modifiedAt ?? sheet.modifiedAt));
        await drawBom(L, bomHead, bom, lookups);
        if (bom) await drawCareComposition(L, bomHead, bom, input.careLabels);
        break;
      }
      case "Size Chart": {
        const chart = resolve(ws.sizeCharts, (c) => c.id === sheet.id, (c) => c.number === sheet.name, (c) => c.phase === sheet.phase);
        await drawSizeChart(
          L,
          head(chart?.number ?? sheet.name, stateLine(STATE[chart?.state ?? sheet.state], chart?.phase ?? sheet.phase, chart?.modifiedAt ?? sheet.modifiedAt)),
          chart,
          input.ranges.find((r) => r.id === chart?.sizeRangeId),
          {
            article,
            collection: p.collection,
            timeSchedule: p.timeSchedule,
            deliveryMonth,
            branch: p.assignedBranch,
            supplier: sr.supplier,
            promoteStatus: input.promoteStatus,
          }
        );
        break;
      }
      case "Style Review": {
        const review = ws.reviews.find((r) => r.id === sheet.id);
        await drawReview(L, head(review?.name ?? sheet.name, stateLine(review?.state ?? "Draft", "", review?.canvas?.updatedAt ?? review?.createdAt ?? "")), review, {
          green: review?.state === "Approved" && rank(input.promoteStatus) >= rank("Free For Production"),
        });
        break;
      }
    }
  }

  // Nothing picked at all: still one page with the header.
  if (L.y === 0) L.page(coverHead);
  L.finish();
  return storePdf(pdf, `${articleId} ${sr.name} - ${sr.dataPackageTemplate}.pdf`.replace(/[\\/:*?"<>|']/g, ""));
}
