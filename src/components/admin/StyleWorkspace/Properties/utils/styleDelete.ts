/** A style can be deleted this many years after it was created (client review 20.12.2026). */
export const STYLE_DELETE_MIN_YEARS = 5;

/** First day the style may be deleted. */
export const deletableFrom = (createdAt: string) => {
  const d = new Date(createdAt);
  d.setFullYear(d.getFullYear() + STYLE_DELETE_MIN_YEARS);
  return d;
};

/**
 * Why the style can't be deleted yet, or undefined when it can: it must be
 * at least STYLE_DELETE_MIN_YEARS old and no piece may be left in any
 * branch Box (Total Store Qty 0 on every SKU).
 */
export const deleteBlockedReason = (createdAt: string | undefined, storedPieces: number, now = new Date()) => {
  if (!createdAt) return "Only styles created in Product Development can be deleted.";
  if (now < deletableFrom(createdAt))
    return `Can be deleted from ${deletableFrom(createdAt).toLocaleDateString()} — ${STYLE_DELETE_MIN_YEARS} years after it was created.`;
  if (storedPieces > 0)
    return `${storedPieces} piece(s) are still in branch boxes — Total Store Qty must be 0 on every SKU.`;
};
