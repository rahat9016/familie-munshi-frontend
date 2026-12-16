import { allCellKeys, sizeCellKey, sortByMaster } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { ISize, ISizeRange } from "@/src/types/sizeChart";

/** Every size a range comes with ("30 / 32" for ranges with lengths). */
export const sizesOfRange = (range?: ISizeRange): string[] => {
  if (!range) return [];
  if (range.approvedSizes.length) return range.approvedSizes;
  if (!range.selection.Length.length) return range.selection.Size;
  const enabled = new Set(range.enabledCells);
  return allCellKeys(range.selection).filter((k) => enabled.has(k));
};

export interface SizeOptions {
  sizes: string[];
  /** [""] when the range has no lengths. */
  lengths: string[];
}

/** Sizes a style can pick: the whole family (letters or numbers) its range belongs to. */
export const sizeOptions = (range: ISizeRange | undefined, master: ISize[]): SizeOptions => {
  const own = range?.selection.Size ?? [];
  const numeric = own.length > 0 && own.every((s) => /^\d+$/.test(s));
  const names = (type: ISize["dimensionType"], test: (n: string) => boolean) =>
    master.filter((s) => s.dimensionType === type && test(s.name)).map((s) => s.name);
  const sizes = [...new Set([...names("Size", (n) => /^\d+$/.test(n) === numeric), ...own])];
  const ownLengths = range?.selection.Length ?? [];
  const lengths = ownLengths.length ? [...new Set([...names("Length", () => true), ...ownLengths])] : [""];
  return {
    sizes: sortByMaster(sizes, master, "Size"),
    lengths: ownLengths.length ? sortByMaster(lengths, master, "Length") : lengths,
  };
};

/** Size keys in the order of the options. */
export const inOrder = (picked: string[], { sizes, lengths }: SizeOptions) => {
  const on = new Set(picked);
  const known = sizes.flatMap((s) => lengths.map((l) => sizeCellKey(s, l))).filter((k) => on.has(k));
  return [...known, ...picked.filter((k) => !known.includes(k))];
};

/** "S, M, L" or, with lengths, "30-38 / 30, 30-38 / 32". */
export const sizesText = (picked: string[], { sizes, lengths }: SizeOptions, range?: ISizeRange) => {
  if (lengths.length === 1 && lengths[0] === "") return picked.join(", ");
  const on = new Set(picked);
  // A size the range leaves out (37) does not break a run like 30-38.
  const line = sizes.filter((s) => range?.selection.Size.includes(s) || lengths.some((l) => on.has(sizeCellKey(s, l))));
  return lengths
    .flatMap((length) => {
      const runs: string[][] = [];
      line.forEach((size, i) => {
        if (!on.has(sizeCellKey(size, length))) return;
        if (i > 0 && on.has(sizeCellKey(line[i - 1], length))) runs[runs.length - 1].push(size);
        else runs.push([size]);
      });
      return runs.map((r) => `${r.length > 1 ? `${r[0]}-${r[r.length - 1]}` : r[0]} / ${length}`);
    })
    .join(", ");
};
