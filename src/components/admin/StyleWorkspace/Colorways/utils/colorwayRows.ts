import { ICellComment } from "@/src/types/common/cellComment";
import { IColorway } from "@/src/lib/redux/features/colorway/colorwayTypes";

/** A colorway as a Style → Colorways row (CommentGrid needs `id`). */
export interface IStyleColorwayRow extends IColorway {
  id: string;
  cellComments?: Record<string, ICellComment>;
}

/** Saved drag order first; colorways mapped later go to the end. */
export const orderRows = (
  items: IColorway[],
  order: string[],
  comments: Record<string, Record<string, ICellComment>>
): IStyleColorwayRow[] => {
  const rank = (code: string) => {
    const i = order.indexOf(code);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return [...items]
    .sort((a, b) => rank(a.code) - rank(b.code) || a.createdAt.localeCompare(b.createdAt))
    .map((c) => ({ ...c, id: c.code, cellComments: comments[c.code] }));
};

export const yesNo = (v: boolean) => (v ? "Yes" : "No");
