import type { IProductClassificationTreeNode as TreeNode } from "@/src/types/productClassification";
import { IClassificationPick, IStyleProperties, PickRow, PICK_ROWS } from "@/src/types/styleProperties";
import { joinList, splitList } from "../../utils/workspaceUtils";

export type StylePicks = Partial<Record<PickRow, IClassificationPick[]>>;

/** Option group of a pick cell: its header (picked one level up) and the choices under it. */
export interface PickGroup {
  id: string;
  title: string;
  options: TreeNode[];
}

export const TEAMWEAR_PARENT = "Custom-Teamwear";
export const RENT_PARENT = "Rent-a-Dress";

const key = (text: string) => text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
export const sameName = (a = "", b = "") => key(a) === key(b);

export const byPosition = (nodes: TreeNode[]) => [...nodes].sort((a, b) => a.position - b.position);

/** Parent category of the group with this name ("Custom-Teamwear", "Rent-a-Dress"). */
export const parentNamed = (tree: TreeNode | undefined, name: string) => tree?.children.find((p) => sameName(p.name, name));

/** Categories under a parent category: every segment's, in menu order (live names and positions). */
export const categoriesOf = (parent?: TreeNode) =>
  parent ? byPosition(parent.children).flatMap((segment) => byPosition(segment.children)) : [];

/** id → node of the whole tree. */
export const indexTree = (tree?: TreeNode) => {
  const nodes = new Map<string, TreeNode>();
  const walk = (n: TreeNode) => {
    nodes.set(n.id, n);
    n.children.forEach(walk);
  };
  if (tree) walk(tree);
  return nodes;
};

/** One level down: a box's header row is a pick of the row above it. */
const CHILD_ROW: Partial<Record<PickRow, PickRow>> = {
  teamwear: "teamwearSub",
  rent: "rentSub",
  presentationParent: "presentationCategory",
  presentationCategory: "presentationSub",
};

/** Styles saved before the picks kept only the names of their Custom-Teamwear / Rent-a-Dress categories. */
const fromNames = (names: string, parent?: TreeNode): IClassificationPick[] => {
  const options = categoriesOf(parent);
  return splitList(names).flatMap((name) => {
    const node = options.find((o) => sameName(o.name, name));
    return node && parent ? [{ id: node.id, name: node.name, parentId: parent.id }] : [];
  });
};

/** Every row's picks, with the older name-only rows read from the tree. */
export const resolvePicks = (p: IStyleProperties, tree?: TreeNode): StylePicks => ({
  ...p.picks,
  teamwear: p.picks?.teamwear ?? fromNames(p.customTeamwear, parentNamed(tree, TEAMWEAR_PARENT)),
  rent: p.picks?.rent ?? fromNames(p.rentADress, parentNamed(tree, RENT_PARENT)),
});

/**
 * New picks of one row → the style patch. Un-picking a header also drops what
 * was picked under it, and the Custom-Teamwear / Rent-a-Dress names follow.
 */
export const pickPatch = (picks: StylePicks, row: PickRow, value: IClassificationPick[]): Partial<IStyleProperties> => {
  const next: StylePicks = { ...picks, [row]: value };
  for (let parent: PickRow | undefined = row; parent && CHILD_ROW[parent]; parent = CHILD_ROW[parent]) {
    const child = CHILD_ROW[parent]!;
    const ids = new Set((next[parent] ?? []).map((x) => x.id));
    next[child] = (next[child] ?? []).filter((x) => ids.has(x.parentId));
  }
  const picksOnly = Object.fromEntries(PICK_ROWS.map((r) => [r, next[r] ?? []])) as StylePicks;
  return {
    picks: picksOnly,
    customTeamwear: joinList((next.teamwear ?? []).map((x) => x.name)),
    rentADress: joinList((next.rent ?? []).map((x) => x.name)),
  };
};

/** Pages of the website the style is shown on (by tree id). */
export const pageIdsOf = (picks: StylePicks | undefined) => {
  const ids = (row: PickRow) => (picks?.[row] ?? []).map((x) => x.id);
  const withCategory = new Set((picks?.presentationCategory ?? []).map((x) => x.parentId));
  return {
    presented: ids("presentationParent").length > 0,
    parents: ids("presentationParent").filter((id) => !withCategory.has(id)),
    categories: [...ids("presentationCategory"), ...ids("teamwear"), ...ids("rent")],
    subCategories: [...ids("presentationSub"), ...ids("teamwearSub"), ...ids("rentSub")],
  };
};
