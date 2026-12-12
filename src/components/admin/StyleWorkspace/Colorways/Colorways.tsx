"use client";

import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import MapColorwayModal from "@/src/components/admin/Styles/Form/MapColorwayModal";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { Button } from "@/src/components/ui/button";
import {
  ColorwayFlag,
  ColorwayTextField,
  mapColorwayToArticle,
  setColorwayField,
  setColorwayFlag,
  unmapColorwayFromArticle,
} from "@/src/lib/redux/features/colorway/colorwaySlice";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { ICellComment } from "@/src/types/common/cellComment";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams, colorwayRoute } from "../utils/workspaceUtils";
import { GetStyleColorwayColumns } from "./TableColumns/StyleColorwayColumns";
import { IStyleColorwayRow, orderRows } from "./utils/colorwayRows";

/** Style → Colorways (review 10.12.26). */
export default function StyleColorways({ route }: { route: ArticleRouteParams }) {
  const { articleId } = route;
  const dispatch = useAppDispatch();
  const items = useAppSelector((s) => s.colorway.items);
  const { colorwayComments, colorwayOrder } = useWorkspace(articleId);
  const [mapping, setMapping] = useState(false);
  const [search, setSearch] = useState("");
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();

  const all = useMemo(() => Object.values(items), [items]);
  const rows = useMemo(
    () =>
      orderRows(
        all.filter((c) => c.articleIds.includes(articleId)),
        colorwayOrder,
        colorwayComments
      ),
    [all, articleId, colorwayOrder, colorwayComments]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (c) =>
        !q ||
        [c.code, c.name, c.colorway, c.spec, c.description, c.standard, c.pantone]
          .join(" ")
          .toLowerCase()
          .includes(q)
    );
  }, [rows, search]);

  const move = (ids: string[], targetId: string, after: boolean) => {
    const codes = rows.map((r) => r.code);
    const rest = codes.filter((c) => !ids.includes(c));
    const at = rest.indexOf(targetId) + (after ? 1 : 0);
    const moving = codes.filter((c) => ids.includes(c));
    updateWorkspace(articleId, () => ({
      colorwayOrder: [...rest.slice(0, at), ...moving, ...rest.slice(at)],
    }));
  };

  const setComment = (code: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => {
      const cell = { ...ws.colorwayComments?.[code] };
      if (comment) cell[key] = comment;
      else delete cell[key];
      return { colorwayComments: { ...ws.colorwayComments, [code]: cell } };
    });

  const allColumns = GetStyleColorwayColumns({
    detailHref: (code) => colorwayRoute(route, code),
    onText: (code: string, field: ColorwayTextField, value: string) =>
      dispatch(setColorwayField({ code, field, value })),
    onFlag: (code: string, field: ColorwayFlag, value: boolean) =>
      dispatch(setColorwayFlag({ code, field, value })),
    onRemove: (r: IStyleColorwayRow) => dispatch(unmapColorwayFromArticle({ code: r.code, articleId })),
  });

  // "Actions" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("style-colorways", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) =>
    allColumns.filter((c) => c.key === key)
  );
  const commented = rows.find((r) => r.id === commenting?.id);

  return (
    <div className="mt-4">
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <h2 className="text-base font-semibold text-secondary">Colorways</h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex h-11 w-72 max-w-full items-center gap-2 rounded-md border border-light-dark px-3">
              <Search className="size-4 text-secondary-gary" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code, name, colorway…"
                className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
              />
            </label>
            <RearrangeMenu
              order={layout.order}
              labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
              onChange={layout.setOrder}
              onReset={layout.reset}
            />
            <Button
              onClick={() => setMapping(true)}
              className="h-11 gap-1.5 bg-primary text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> Add New Colorway
            </Button>
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={filtered}
          emptyMessage="No colorways on this style yet"
          onMove={search.trim() ? undefined : move}
          onColumnMove={layout.move}
          onEditComment={(row, column) =>
            setCommenting({ id: row.id, key: column.key, header: column.header })
          }
          onResetComment={(row, column) => setComment(row.code, column.key, null)}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.code} ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(commenting.id, commenting.key, commentText(c.html) || c.color ? c : null);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <MapColorwayModal
        isOpen={mapping}
        onClose={() => setMapping(false)}
        options={all.filter((c) => !c.articleIds.includes(articleId))}
        onSubmit={(codes) => {
          codes.forEach((code) => dispatch(mapColorwayToArticle({ code, articleId })));
          setMapping(false);
        }}
      />
    </div>
  );
}
