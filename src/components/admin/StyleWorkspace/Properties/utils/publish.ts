import { CollectionType } from "@/src/types/playbook";
import { IPublishedStyle, IStyleProperties, WebsiteCollection } from "@/src/types/styleProperties";
import { PromoteStatus } from "@/src/types/styleWorkspace";
import { VIDEO_PREFIX } from "@/src/utils/publishedStyles";
import { splitList } from "../../utils/workspaceUtils";
import { IStyleMarketing } from "../hooks/useStyleMarketing";
import { pageIdsOf } from "./classificationPicks";
import { isWebsiteMedia } from "./imageSets";
import { convert } from "./money";

interface PublishInput {
  articleId: string;
  p: IStyleProperties;
  category: string;
  sizes: string[];
  marketing: IStyleMarketing;
  /** Marketing name of a colorway. */
  colorName: (colorway: string) => string;
  /** "Product Launched", or a bulk-order status (see `websiteStage`). */
  status: PromoteStatus;
  /** Collection type of the style's Time Schedule. */
  collectionType?: CollectionType;
}

/** Time Schedule collection type → website "Collection" filter. */
export const websiteCollection = (type?: CollectionType): WebsiteCollection | undefined => {
  if (type === "NOOS") return "NOOS";
  if (type === "Main Collection") return "Monthly/Main Collection";
  if (type === "Capsule Collection" || type === "Pre Collection") return "Special Collection";
  return undefined;
};

export const hasWebsiteMedia = (p: IStyleProperties) => p.imageSets.some((s) => s.media.some((m) => m.kind === "image" && isWebsiteMedia(m)));

const spec = (label: string, value: string) => (value.trim() ? [{ label, value }] : []);

/** Everything the website shows of a launched (or bulk-order) style. */
export const toPublishedStyle = ({ articleId, p, category, sizes, marketing, colorName, status, collectionType }: PublishInput): IPublishedStyle => {
  const labeled = hasWebsiteMedia(p);
  return {
    number: articleId,
    slug: `style-${articleId}`,
    title: [category, p.fit && `${p.fit} Fit`].filter(Boolean).join(" - "),
    status,
    price: Math.round(convert(p.retailPrice, "EUR") * 100) / 100,
    fit: p.fit,
    sizes,
    colors: p.imageSets.flatMap((set) => {
      // Nothing labeled for the website yet → the default picture, never an empty product.
      const media = labeled ? set.media.filter(isWebsiteMedia) : set.media.filter((m) => m.id === set.defaultId || isWebsiteMedia(m));
      return media.length
        ? [
            {
              code: set.id,
              label: set.colorway ? colorName(set.colorway) : "",
              colorway: set.colorway || undefined,
              media: media.map((m) => (m.kind === "video" ? `${VIDEO_PREFIX}${m.id}` : m.src)),
              discount: Number(set.discount) || 0,
            },
          ]
        : [];
    }),
    sustainable: p.sustainability,
    virtualTrial: p.virtualTrial,
    goldenDraw: p.goldenDraw,
    promotionalHeader: p.promotionalHeader,
    customTeamwear: splitList(p.customTeamwear),
    rentADress: splitList(p.rentADress),
    classificationIds: p.classification.map((c) => c.id),
    bulkOrder: status !== "Product Launched",
    collection: websiteCollection(collectionType),
    pageIds: pageIdsOf(p.picks),
    material: [
      ...spec("Fabric", marketing.fabricDescription.join("; ")),
      ...spec("Composition", marketing.fabricComposition.join("; ")),
      ...spec("Handfeel", p.handfeel),
      ...spec("Fabric stability", p.fabricStability),
    ],
    details: p.details.filter((d) => d.answer.trim()),
    careInstructions: marketing.careByLanguage,
    careLabelPrint: [...spec("Designed in", p.designedIn), ...spec("Address", p.address)],
    variations: p.variations,
    betterTogether: p.betterTogether,
    recommendations: p.recommendations,
  };
};
