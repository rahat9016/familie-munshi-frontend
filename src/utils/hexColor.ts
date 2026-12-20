/** "#RRGGBB" check (upper or lower case). */
export const isHexColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

/**
 * Typed text → "#RRGGBB" (upper case). Accepts "abc", "#abc", "a1b2c3".
 * "" stays "" (no color); anything else returns null.
 */
export const normalizeHex = (raw: string): string | null => {
  const text = raw.trim().replace(/^#/, "");
  if (!text) return "";
  if (/^[0-9a-f]{3}$/i.test(text))
    return `#${[...text].map((c) => c + c).join("")}`.toUpperCase();
  if (/^[0-9a-f]{6}$/i.test(text)) return `#${text}`.toUpperCase();
  return null;
};

/** White text on dark backgrounds; undefined keeps the normal text color. */
export const textColorOn = (background: string) => {
  if (!isHexColor(background)) return undefined;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  // Perceived brightness (ITU-R BT.601).
  return (r * 299 + g * 587 + b * 114) / 1000 < 140 ? "#FFFFFF" : undefined;
};
