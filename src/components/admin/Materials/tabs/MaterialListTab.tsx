"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import DynamicBreadcrumb from "@/src/components/shared/DynamicBreadcrumb";
import { Input } from "@/src/components/ui/input";
import { cn } from "@/src/lib/utils";
import { Layers, Plus, Search, Trash2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { MATERIAL_TYPES } from "../data/materialHierarchy";
import { MATERIAL_STATUSES, YARN_COUNT_UNITS } from "../data/materialOptions";
import { MATERIAL_TABS } from "../data/materialTabs";
import { useMaterials } from "../hooks/useMaterials";
import { useMaterialTaxonomy } from "../hooks/useMaterialTaxonomy";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import {
  MATERIAL_GRID_COLUMNS,
  MaterialFilterableField,
  MaterialGridColumn,
} from "../MaterialGrid/gridColumns";
import { useGridLayout } from "../MaterialGrid/hooks/useGridLayout";
import MaterialGrid, { GridSort, MaterialGridGroup } from "../MaterialGrid/MaterialGrid";
import RearrangeMenu from "../MaterialGrid/RearrangeMenu";
import MaterialModal from "../MaterialModal";
import { IMaterial, IMaterialCellComment, MaterialFormValues } from "../types";

const SEARCH_FIELDS: (keyof IMaterial)[] = [
  "code",
  "material",
  "materialDescription",
  "materialType",
  "materialClass",
  "materialSubClass",
  "defaultSupplierRefCode",
  "textComposition",
  "structure",
  "productSuppliers",
];

const COLUMN_LABELS = Object.fromEntries(MATERIAL_GRID_COLUMNS.map((c) => [c.key, c.header]));

const compare = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });

/**
 * Material Management list (client review 08.12.26): read-only table with
 * resizable, re-arrangeable columns, cell comments and image preview.
 * Editing happens on the detail page, opened from the Code.
 */
export default function MaterialListTab() {
  const router = useRouter();
  const pathname = usePathname();
  const { materials, addMaterial, updateMaterial, deleteMaterial, moveMaterials, getNextCode } = useMaterials();
  const { classes, subClasses, getClassOptions, getSubClassOptions } = useMaterialTaxonomy();
  const layout = useGridLayout(MATERIAL_GRID_COLUMNS);

  const classNameOptions = useCallback(
    (materialType: string) => getClassOptions(materialType).map((c) => c.name),
    [getClassOptions]
  );
  const subClassNameOptions = useCallback(
    (materialType: string, materialClass: string) =>
      getSubClassOptions(materialType, materialClass).map((s) => s.name),
    [getSubClassOptions]
  );

  const [search, setSearch] = useState("");
  const [columnFilters, setColumnFilters] = useState<Partial<Record<MaterialFilterableField, string[]>>>({});
  const [sort, setSort] = useState<GridSort | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [commenting, setCommenting] = useState<{ material: IMaterial; column: MaterialGridColumn }>();
  const [deleting, setDeleting] = useState<IMaterial>();

  const filterOptions = useMemo<Partial<Record<MaterialFilterableField, string[]>>>(() => {
    const unique = (field: keyof IMaterial) =>
      Array.from(new Set(materials.map((m) => String(m[field])).filter(Boolean))).sort(compare);
    return {
      code: unique("code"),
      material: unique("material"),
      materialDescription: unique("materialDescription"),
      defaultSupplierRefCode: unique("defaultSupplierRefCode"),
      textComposition: unique("textComposition"),
      materialType: [...MATERIAL_TYPES],
      materialClass: Array.from(new Set(classes.map((c) => c.name))).sort(),
      materialSubClass: Array.from(new Set(subClasses.map((s) => s.name))).sort(),
      structure: unique("structure"),
      productSuppliers: unique("productSuppliers"),
      weight: unique("weight"),
      yarnCount: unique("yarnCount"),
      yarnCountUnit: [...YARN_COUNT_UNITS],
      materialStatus: [...MATERIAL_STATUSES],
      okForColorSpecification: ["true", "false"],
      isActive: ["true", "false"],
      isSustainable: ["true", "false"],
      createdBy: unique("createdBy"),
    };
  }, [materials, classes, subClasses]);

  const columns = useMemo(
    () =>
      layout.order
        .map((key) => MATERIAL_GRID_COLUMNS.find((c) => c.key === key))
        .filter((c): c is MaterialGridColumn => !!c),
    [layout.order]
  );

  const isFiltering = !!search.trim() || Object.values(columnFilters).some((v) => v?.length);

  const groups = useMemo<MaterialGridGroup[]>(() => {
    const q = search.trim().toLowerCase();
    const matching = materials.filter((m) => {
      const matchesSearch = !q || SEARCH_FIELDS.map((f) => m[f]).join(" ").toLowerCase().includes(q);
      const matchesColumns = (Object.keys(columnFilters) as MaterialFilterableField[]).every((field) => {
        const selected = columnFilters[field];
        return !selected?.length || selected.includes(String(m[field]));
      });
      return matchesSearch && matchesColumns;
    });
    const sortCol = sort && MATERIAL_GRID_COLUMNS.find((c) => c.key === sort.key);
    const sorted = sortCol?.sortValue
      ? [...matching].sort((a, b) => {
          const r = compare(sortCol.sortValue!(a), sortCol.sortValue!(b));
          return sort!.direction === "asc" ? r : -r;
        })
      : matching;
    const all = MATERIAL_TYPES.map((type) => ({
      key: type,
      label: type,
      items: sorted.filter((m) => m.materialType === type),
    }));
    // While searching/filtering only the types with matches are shown.
    return isFiltering ? all.filter((g) => g.items.length > 0) : all;
  }, [materials, search, columnFilters, sort, isFiltering]);

  const handleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, direction: "asc" } : s.direction === "asc" ? { key, direction: "desc" } : null));

  const saveComment = (comment: IMaterialCellComment) => {
    if (!commenting) return;
    const { material, column } = commenting;
    const next = { ...material.cellComments };
    if (commentText(comment.html) || comment.color) next[column.key] = comment;
    else delete next[column.key];
    updateMaterial(material.id, { cellComments: next });
    toast.success("Comment saved");
    setCommenting(undefined);
  };

  const resetComment = (material: IMaterial, column: MaterialGridColumn) => {
    const next = { ...material.cellComments };
    delete next[column.key];
    updateMaterial(material.id, { cellComments: next });
    toast.info(`Comment removed from ${column.header}`);
  };

  const handleCreate = (values: MaterialFormValues) => {
    const created = addMaterial(values);
    toast.success(`Material "${values.material}" created as ${created.code}`);
    setIsModalOpen(false);
  };

  const matchCount = groups.reduce((s, g) => s + g.items.length, 0);

  return (
    <div className="space-y-2">
      {/* Slim title bar (client review 20.12.26). */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-light-dark bg-white px-3 py-1.5">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Layers className="size-4" />
        </span>
        <h1 className="text-base font-bold text-secondary-dark">Material Management</h1>
        <DynamicBreadcrumb />
        <button
          type="button"
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-white shadow-sm hover:bg-primary/90"
          onClick={() => setIsModalOpen(true)}
        >
          <Plus className="size-4" /> New Material
        </button>
      </div>

      <div>
        <div className="flex flex-col gap-2 rounded-t-lg border border-light-dark bg-white px-3 py-1.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex h-9 overflow-hidden rounded-sm border border-light-dark">
            {MATERIAL_TABS.map((tab) => (
              <button
                key={tab.name}
                type="button"
                onClick={() => router.push(tab.route)}
                className={cn(
                  "px-4 text-sm font-medium",
                  pathname === tab.route ? "bg-primary text-white" : "text-secondary-dark hover:bg-light"
                )}
              >
                {tab.name}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex h-9 w-full items-center rounded-[6px] border border-light-dark px-3 lg:w-[26rem]">
              <Search className="size-4 text-[#BDBDBD]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search materials..."
                className="h-8 border-none bg-transparent shadow-none placeholder:text-[#BDBDBD] focus-visible:ring-0"
              />
            </div>
            <RearrangeMenu className="h-9" order={layout.order} labels={COLUMN_LABELS} onChange={layout.setOrder} onReset={layout.reset} />
          </div>
        </div>

        <MaterialGrid
          columns={columns}
          widths={layout.widths}
          groups={groups}
          sort={sort}
          filterOptions={filterOptions}
          columnFilters={columnFilters}
          emptyMessage="No materials match your search."
          onResize={layout.setWidth}
          onSort={handleSort}
          onFilterChange={(field, value) => setColumnFilters((prev) => ({ ...prev, [field]: value }))}
          onEditComment={(material, column) => setCommenting({ material, column })}
          onResetComment={resetComment}
          // A sorted view has no manual order to drag into.
          onMove={sort ? undefined : moveMaterials}
          renderActions={(m) => (
            <button
              type="button"
              title="Delete material"
              aria-label={`Delete ${m.code}`}
              onClick={() => setDeleting(m)}
              className="inline-flex size-8 items-center justify-center rounded-md text-secondary-gary hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        />
        {isFiltering && (
          <p className="mt-2 text-xs text-secondary-gary">
            {matchCount} material(s) found in {groups.length} type(s).
          </p>
        )}
      </div>

      <MaterialModal
        key={`${isModalOpen}-create`}
        isOpen={isModalOpen}
        initial={null}
        getClassOptions={classNameOptions}
        getSubClassOptions={subClassNameOptions}
        getNextCode={getNextCode}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreate}
      />

      {commenting && (
        <CommentModal
          key={`${commenting.material.id}-${commenting.column.key}`}
          context={`${commenting.column.header} · ${commenting.material.code}`}
          initial={commenting.material.cellComments?.[commenting.column.key]}
          onSave={saveComment}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) {
            deleteMaterial(deleting.id);
            toast.info(`Material "${deleting.material}" deleted`);
          }
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.code ?? "material"}?`}
        description="The material, its images and comments will be removed."
      />
    </div>
  );
}
