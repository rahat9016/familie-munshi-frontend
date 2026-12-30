"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useAppSelector } from "@/src/lib/redux/hooks";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { IStyleBom } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { ChevronDown, Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { BOM_TEMPLATES, OTHER_STYLE_BOMS } from "../../data/mockSpecificationData";
import { useStylePictures } from "../../hooks/useStylePictures";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import BomDetail, { BOM_TABS, BomTab } from "./BomDetail";
import { GetBomColumns } from "./TableColumns/BomColumns";
import { useActiveColorways } from "./hooks/useActiveColorways";
import { moveIds, newBom, withComment } from "./utils/bomUtils";


/** Specification → BOM list (PDF p.34, review 10.12.26). */
export default function BomsPage({ articleId }: { articleId: string }) {
  const { boms } = useWorkspace(articleId);
  const { main } = useStylePictures(articleId);
  const { labels } = useCareLabelStore();
  // The open BOM and its tab live in the URL, so a refresh stays on the same page.
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const openId = params.get("bom") ?? undefined;
  const view = params.get("view");
  const bomTab: BomTab = BOM_TABS.find((t) => t === view) ?? "TDS";
  const go = (bom?: string, tab?: BomTab) => {
    const next = new URLSearchParams(params.toString());
    next.delete("bom");
    next.delete("view");
    if (!bom) next.delete("back");
    if (bom) next.set("bom", bom);
    if (bom && tab && tab !== "TDS") next.set("view", tab);
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };
  const setOpenId = (id?: string) => go(id);
  const [picker, setPicker] = useState<"style" | "template">();
  const [deleting, setDeleting] = useState<IStyleBom>();
  const [commenting, setCommenting] = useState<{ id: string; key: string; header: string }>();
  const colorwayItems = useAppSelector((s) => s.colorway.items);
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const userName = [firstName, lastName].filter(Boolean).join(" ");

  const patch = (id: string, p: Partial<IStyleBom>) =>
    updateWorkspace(articleId, (ws) => ({ boms: patchById(ws.boms, id, { ...p, modifiedAt: nowIso(), ...(userName ? { modifiedBy: userName } : {}) }) }));
  const add = (bom: IStyleBom) => {
    updateWorkspace(articleId, (ws) => ({ boms: [...ws.boms, bom] }));
    setOpenId(bom.id);
  };


  // New BOMs take the style's active colorways (Colorways tab).
  const colorways = Object.values(colorwayItems)
    .filter((c) => c.articleIds.includes(articleId) && c.active)
    .map((c) => c.colorway);

  const createBom = () => {
    if (!colorways.length) toast.info("No active colorways on this style yet — add them on the Colorways tab.");
    const base = `${articleId} - Imported BOM`;
    const taken = new Set(boms.map((b) => b.name));
    let name = base;
    for (let n = 2; taken.has(name); n++) name = `${base} (${n})`;
    updateWorkspace(articleId, (ws) => ({ boms: [...ws.boms, newBom(name, colorways)] }));
    toast.success(`"${name}" created — click its name to open it`);
  };

  const activeColorways = useActiveColorways(articleId, boms[0]?.colorways);
  const allColumns = GetBomColumns({
    imageSrc: main,
    activeColorways,
    careLabels: labels,
    onOpen: (b) => setOpenId(b.id),
    onPatch: (b, p) => patch(b.id, p),
    onCopy: (b) =>
      updateWorkspace(articleId, (ws) => ({
        boms: [...ws.boms, { ...newBom(`${b.name} (copy)`, b.colorways, b), compositions: b.compositions }],
      })),
    onDelete: setDeleting,
  });
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("bom-list", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((k) => allColumns.filter((c) => c.key === k));
  const commented = boms.find((b) => b.id === commenting?.id);

  const open = boms.find((b) => b.id === openId);
  if (open)
    return (
      <BomDetail
        articleId={articleId}
        bom={open}
        tab={bomTab}
        onTab={(t) => go(open.id, t)}
        backHref={`${pathname}?${params.toString()}`}
        onChange={(p) => patch(open.id, p)}
        onBack={() => {
          // Opened from a Cost Scenario: its Back returns there.
          const back = params.get("back");
          if (back?.startsWith("/")) router.push(back, { scroll: false });
          else setOpenId(undefined);
        }}
      />
    );

  return (
    <SectionCard
      title="Style BOMs"
      actions={
        <div className="flex items-center gap-2">
          <RearrangeMenu
            order={layout.order}
            labels={Object.fromEntries(movable.map((c) => [c.key, c.header]))}
            onChange={layout.setOrder}
            onReset={layout.reset}
          />
          <div className="flex">
            <button
              type="button"
              onClick={createBom}
              className="inline-flex h-11 items-center gap-1 rounded-l-md bg-primary px-3 text-sm font-semibold text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> New Style BOM
            </button>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="More BOM options" className="inline-flex h-11 items-center rounded-r-md border-l border-white/30 bg-primary px-1.5 text-white hover:bg-primary/90">
                  <ChevronDown className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white">
                <DropdownMenuItem onSelect={() => setPicker("style")}>New from Style BOM</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setPicker("template")}>New From Template</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      }
    >
      <CommentGrid
        columns={columns}
        rows={boms}
        emptyMessage="No BOMs yet."
        onMove={(ids, targetId, after) => updateWorkspace(articleId, (ws) => ({ boms: moveIds(ws.boms, ids, targetId, after) }))}
        onColumnMove={layout.move}
        onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
        onResetComment={(row, column) => patch(row.id, { cellComments: withComment(row.cellComments, column.key, null) })}
      />

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            patch(commented.id, {
              cellComments: withComment(commented.cellComments, commenting.key, commentText(c.html) || c.color ? c : null),
            });
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) updateWorkspace(articleId, (ws) => ({ boms: ws.boms.filter((x) => x.id !== deleting.id) }));
          setDeleting(undefined);
        }}
        title="Delete BOM?"
        description="The BOM with its placements, care labels and comments will be removed."
      />

      {picker === "style" && (
        <PickerModal
          open
          single
          title="New from Style BOM"
          rows={OTHER_STYLE_BOMS}
          rowKey={(r) => r.style}
          searchText={(r) => `${r.style} ${r.category} ${r.division}`}
          description="Search the article number, tick it and Save — its BOM is copied to this style."
          columns={[
            { header: "Style", render: (r) => r.style },
            { header: "Category", render: (r) => r.category },
            { header: "Season", render: (r) => r.season },
            { header: "Delivery Month", render: (r) => r.month },
            { header: "Division", render: (r) => r.division },
            { header: "Designated Supplier", render: (r) => r.supplier },
            { header: "Promote Status", render: (r) => r.status },
            { header: "State", render: (r) => <StatusPill value={r.state} /> },
          ]}
          onSave={([r]) => {
            const template = boms[0];
            add({ ...newBom(`${r.style} - Imported BOM`, colorways, template), id: newLocalId("bom") });
            toast.success(`BOM copied from style ${r.style}`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
      {picker === "template" && (
        <PickerModal
          open
          single
          wide={false}
          title="New from Template"
          rows={BOM_TEMPLATES}
          rowKey={(r) => r.name}
          searchText={(r) => `${r.name} ${r.description}`}
          columns={[
            { header: "Style BOM", render: (r) => r.name },
            { header: "Description", render: (r) => r.description },
          ]}
          onSave={([r]) => {
            add({ ...newBom(r.name, colorways), sections: ["Fabric", "Trim", "Labelling", "Packing"] });
            toast.success(`BOM created from template "${r.name}"`);
            setPicker(undefined);
          }}
          onClose={() => setPicker(undefined)}
        />
      )}
    </SectionCard>
  );
}
