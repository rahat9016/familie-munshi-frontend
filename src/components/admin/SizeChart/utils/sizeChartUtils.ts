import {
  DimensionType,
  Dimensional,
  IMeasurementRow,
  ISize,
  ISizeRange,
} from "@/src/types/sizeChart";

export const SIZE_CHART_ROUTE =
  "/admin/product-development/size-chart-template";
export const POMS_ROUTE = `${SIZE_CHART_ROUTE}/poms`;
export const SIZE_RANGE_ROUTE = `${SIZE_CHART_ROUTE}/size-range`;
export const SIZES_ROUTE = `${SIZE_CHART_ROUTE}/sizes`;

export const templateRoute = (id: string) => `${SIZE_CHART_ROUTE}/${id}`;
export const sizeRangeRoute = (id: string) => `${SIZE_RANGE_ROUTE}/${id}`;

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;

export const nowIso = () => new Date().toISOString();

/** Length — the dimension that adds rows to a range. */
export const EXTRA_DIMENSIONS: DimensionType[] = ["Length"];

export const emptySelection = (): Record<DimensionType, string[]> => ({
  Size: [],
  Length: [],
});

const cartesian = (lists: string[][]): string[][] =>
  lists.reduce<string[][]>(
    (acc, list) => acc.flatMap((prefix) => list.map((v) => [...prefix, v])),
    [[]]
  );

/** Extra dimensions that have at least one value picked. */
export const activeExtraDimensions = (
  selection: Record<DimensionType, string[]>
) => EXTRA_DIMENSIONS.filter((d) => selection[d].length > 0);

/**
 * Overview / grading row labels: cartesian product of the picked extra
 * dimensions, e.g. Length [30, 32] → ["30", "32"]. [""] for 1D ranges.
 */
export const overviewRowLabels = (
  selection: Record<DimensionType, string[]>
): string[] => {
  const dims = activeExtraDimensions(selection);
  if (dims.length === 0) return [""];
  return cartesian(dims.map((d) => selection[d])).map((parts) =>
    parts.join(" / ")
  );
};

/** "30" + "32" → "30 / 32"; "M" + "" → "M". */
export const sizeCellKey = (size: string, rowLabel: string) =>
  rowLabel ? `${size} / ${rowLabel}` : size;

export const allCellKeys = (selection: Record<DimensionType, string[]>) =>
  overviewRowLabels(selection).flatMap((row) =>
    selection.Size.map((size) => sizeCellKey(size, row))
  );

export const dimensionalOf = (
  selection: Record<DimensionType, string[]>
): Dimensional =>
  Math.min(3, 1 + activeExtraDimensions(selection).length) as Dimensional;

export const dimensionalLabel = (d: Dimensional | null) =>
  d === 1
    ? "One Dimensional"
    : d === 2
      ? "2 Dimensional"
      : d === 3
        ? "3 Dimensional"
        : "—";

/** Keep picked names in master-list order (XS before S, 28 before 30). */
export const sortByMaster = (
  names: string[],
  sizes: ISize[],
  dimension: DimensionType
) => {
  const order = sizes
    .filter((s) => s.dimensionType === dimension)
    .map((s) => s.name);
  return [...names].sort((a, b) => {
    const ia = order.indexOf(a);
    const ib = order.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });
};

/** Size columns a range contributes to charts. */
export const rangeColumns = (range?: ISizeRange | null) =>
  range?.selection.Size.length ? range.selection.Size : [];

/** Every size a range offers: approved sizes, else the picked sizes. */
export const rangeSizes = (range?: ISizeRange | null): string[] => {
  if (!range) return [];
  return range.approvedSizes.length
    ? range.approvedSizes
    : range.selection.Size;
};

export const rangeSizesLabel = (range?: ISizeRange | null) =>
  rangeSizes(range).join(", ");

/**
 * New picks for one dimension → range patch. Cells that already existed
 * keep their tick; brand-new cells start ticked. Changing the picks
 * invalidates the previous approval.
 */
export const applySelection = (
  range: ISizeRange,
  dimension: DimensionType,
  names: string[]
): Partial<ISizeRange> => {
  const selection = { ...range.selection, [dimension]: names };
  const oldKeys = new Set(allCellKeys(range.selection));
  const enabled = new Set(range.enabledCells);
  const enabledCells = allCellKeys(selection).filter(
    (k) => !oldKeys.has(k) || enabled.has(k)
  );
  const defaultSize =
    dimension === "Size" && !names.includes(range.defaultSize)
      ? (names[0] ?? "")
      : range.defaultSize;
  return {
    selection,
    enabledCells,
    defaultSize,
    dimensional: dimensionalOf(selection),
    approvedSizes: [],
    approvedAt: undefined,
  };
};

/**
 * Approved sizes, compact: 1D → "S, M, L"; 2D+ → one group per row,
 * "(30-38) / 32" (first–last ticked size for that length).
 */
export const compactApprovedLabel = (range: ISizeRange) => {
  if (!range.approvedSizes.length) return "";
  const rows = overviewRowLabels(range.selection);
  if (rows.length === 1 && rows[0] === "")
    return range.approvedSizes.join(", ");
  const approved = new Set(range.approvedSizes);
  return rows
    .map((row) => {
      const sizes = range.selection.Size.filter((s) =>
        approved.has(sizeCellKey(s, row))
      );
      if (!sizes.length) return null;
      const span =
        sizes.length === 1
          ? sizes[0]
          : `(${sizes[0]}-${sizes[sizes.length - 1]})`;
      return `${span} / ${row}`;
    })
    .filter(Boolean)
    .join(", ");
};

// ── Grading ────────────────────────────────────────────────────────────

const toNumber = (v: string | undefined) => {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Write one cell. When grading is on and the base (default size) cell
 * changes, every other filled cell in the row shifts by the same delta —
 * "base theke info change krle auto grading hoye shb size er info change".
 */
export const applyCellChange = (
  values: Record<string, string>,
  columns: string[],
  column: string,
  next: string,
  opts: { grading: boolean; defaultSize: string }
): Record<string, string> => {
  const result = { ...values, [column]: next };
  if (!opts.grading || column !== opts.defaultSize) return result;

  const prev = toNumber(values[column]);
  const now = toNumber(next);
  if (prev === null || now === null) return result;

  const delta = now - prev;
  if (delta === 0) return result;

  columns.forEach((c) => {
    if (c === column) return;
    const v = toNumber(values[c]);
    if (v !== null) result[c] = String(round(v + delta));
  });
  return result;
};

/** Grading steps of a size range: size → difference from the base size. */
export const rangeGrading = (range: ISizeRange | undefined, length?: string) => {
  const row = range?.rows.find((r) => r.label === length) ?? range?.rows[0];
  const base = toNumber(row?.values[range?.defaultSize ?? ""]);
  if (!row || base === null) return undefined;
  return Object.fromEntries(
    Object.entries(row.values).flatMap(([size, v]) => {
      const n = toNumber(v);
      return n === null ? [] : [[size, n - base]];
    })
  );
};

/**
 * Write one cell of a style's size chart and grade the rest of the row from
 * the base size:
 * - base typed into an empty row → filled with the size range's own steps;
 * - the next value typed beside the base → that difference is used for every size;
 * - base changed later → the whole row moves along;
 * - any other cell → only that cell.
 */
export const gradeRow = (
  row: Pick<IMeasurementRow, "values" | "autoGraded">,
  columns: string[],
  column: string,
  next: string,
  opts: { base: string; steps?: Record<string, number> }
): Pick<IMeasurementRow, "values" | "autoGraded"> => {
  const { base, steps } = opts;
  const values = { ...row.values, [column]: next };
  const at = columns.indexOf(base);
  const baseValue = toNumber(values[base]);
  if (at < 0 || baseValue === null || toNumber(next) === null) return { ...row, values };

  const filled = columns.filter((c) => c !== column && toNumber(row.values[c]) !== null);
  const bySameStep = (from: string) => {
    const step = (toNumber(values[from])! - baseValue) / (columns.indexOf(from) - at);
    return {
      autoGraded: false,
      values: Object.fromEntries(
        // The typed text itself is kept as written.
        columns.map((c, i) => [c, c === column ? next : String(round(baseValue + (i - at) * step))])
      ),
    };
  };

  if (column !== base)
    return row.autoGraded || (filled.length === 1 && filled[0] === base)
      ? bySameStep(column)
      : { ...row, values };
  if (filled.length === 0)
    return steps
      ? {
          autoGraded: true,
          values: Object.fromEntries(
            columns.map((c) => [c, c === base ? next : c in steps ? String(round(baseValue + steps[c])) : ""])
          ),
        }
      : { ...row, values };
  if (filled.length === 1 && toNumber(row.values[base]) === null) return bySameStep(filled[0]);
  return {
    ...row,
    values: applyCellChange(row.values, columns, column, next, { grading: true, defaultSize: base }),
  };
};

/** Sanitize free typing into a numeric cell ("12,5" allowed). */
export const cleanNumberInput = (raw: string) =>
  raw.replace(/[^\d.,-]/g, "").slice(0, 10);

// ── Files ──────────────────────────────────────────────────────────────

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 15 * 1024 * 1024;

/** Read + downscale an image to keep the local store small. */
export const readImageFile = (file: File, maxSide = 640): Promise<string> =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Only image files are allowed"));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("Image must be 5 MB or smaller"));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error("Could not read image"));
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.85));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });

export const fileExtension = (name: string) => {
  const i = name.lastIndexOf(".");
  return i > 0 ? name.slice(i + 1).toUpperCase() : "FILE";
};

export const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
