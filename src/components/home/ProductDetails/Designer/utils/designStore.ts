import { deleteImage, getImage, putImage } from "@/src/utils/imageStore";
import { DesignElement, SavedDesign } from "../types";

// Designs hold uploaded pictures, so they live in IndexedDB (not localStorage).
const key = (slug: string) => `design:${slug}`;
const CARRY = "design:carry";

const parse = <T,>(raw: string | null): T | null => {
  try {
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

export const loadDesign = async (slug: string) => parse<SavedDesign>(await getImage(key(slug)).catch(() => null));

export const saveDesign = (slug: string, design: SavedDesign) => putImage(key(slug), JSON.stringify(design));

/** "Change Product": the design travels to the product picked next. */
export const carryDesign = (elements: DesignElement[]) => putImage(CARRY, JSON.stringify(elements));

export const takeCarriedDesign = async () => {
  const elements = parse<DesignElement[]>(await getImage(CARRY).catch(() => null));
  if (elements) await deleteImage(CARRY);
  return elements;
};
