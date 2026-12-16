import { IPublishedStyle } from "@/src/types/styleProperties";
import { createLocalStore } from "./createLocalStore";
import { peekLargeStorage } from "./largeStorage";

/**
 * "Product Launched" styles as the website shows them. The admin writes them,
 * the website only reads. Lives in this browser until a products API exists.
 */
const KEY = "publishedStyles.v1";
const store = createLocalStore<{ styles: IPublishedStyle[] }>(KEY, { styles: [] }, { large: true });

export const publishStyle = (style: IPublishedStyle) => {
  const { styles } = store.getState();
  const current = styles.find((s) => s.number === style.number);
  if (current && JSON.stringify(current) === JSON.stringify(style)) return;
  store.setState(() => ({ styles: [...styles.filter((s) => s.number !== style.number), style] }));
};

export const unpublishStyle = (number: string) => {
  const { styles } = store.getState();
  if (styles.some((s) => s.number === number))
    store.setState(() => ({ styles: styles.filter((s) => s.number !== number) }));
};

/** For the website: works without loading the admin data. */
export const readPublishedStyles = async (): Promise<IPublishedStyle[]> => {
  try {
    const raw = await peekLargeStorage(KEY);
    return raw ? (JSON.parse(raw) as { styles: IPublishedStyle[] }).styles : [];
  } catch {
    return [];
  }
};

export const VIDEO_PREFIX = "video:";
