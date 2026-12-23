"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { PERMISSION } from "@/src/constants/auth/permissions";
import { useGet } from "@/src/hooks/useGet";
import { selectHasPermission } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { DIVISIONS } from "@/src/types/sizeChart";
import { IStyleCategory } from "@/src/types/styleCategory";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../hooks/useSizeChartStore";
import GridToolbar from "../shared/GridToolbar";
import OptionFilter from "../shared/OptionFilter";
import SizeChartGrid, { useGridColumns } from "../shared/SizeChartGrid";
import { templateRoute } from "../utils/sizeChartUtils";
import { TemplateFormType, templateSchema } from "./Schema";
import { GetTemplateColumns } from "./TableColumns/TemplateColumns";
import TemplateFormModal from "./TemplateFormModal";
import { TemplateFormState, TemplateRow } from "./types";
import {
  TEMPLATE_CATEGORIES_ENDPOINT,
  TEMPLATE_CATEGORIES_PARAMS,
  TEMPLATE_CATEGORIES_QUERY_KEY,
  toCategoryOptions,
  toFormValues,
  toNewTemplate,
  toTemplatePatch,
  toTemplateRows,
} from "./utils/templateFormData";

/** Size chart template list — open a row for its Measurement Chart. */
export default function SizeChartTemplatesPage() {
  const router = useRouter();
  const { templates, ranges } = useSizeChartStore();
  const [formState, setFormState] = useState<TemplateFormState>({
    open: false,
  });
  const [deleting, setDeleting] = useState<TemplateRow>();
  const [search, setSearch] = useState("");
  const [division, setDivision] = useState("");

  const rangeOptions = useMemo(
    () => ranges.map((r) => ({ label: r.name, value: r.id })),
    [ranges]
  );

  // Every style category (all departments) for the Category picker.
  const canViewCategories = useAppSelector(
    selectHasPermission(PERMISSION.CATEGORY_VIEW)
  );
  const { data: categoriesRes } = useGet<IStyleCategory[]>(
    TEMPLATE_CATEGORIES_ENDPOINT,
    [TEMPLATE_CATEGORIES_QUERY_KEY, "list"],
    TEMPLATE_CATEGORIES_PARAMS,
    { enabled: canViewCategories && formState.open }
  );
  const categoryOptions = useMemo(
    () =>
      toCategoryOptions(
        (categoriesRes?.data ?? []).map((c) => c.name),
        templates
      ),
    [categoriesRes, templates]
  );

  const methods = useForm<TemplateFormType>({
    resolver: yupResolver(templateSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: TemplateRow) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const onSubmit = (data: TemplateFormType) => {
    const editing = formState.item;
    const name = data.name.trim();
    if (
      templates.some(
        (t) =>
          t.id !== editing?.id && t.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      methods.setError("name", { message: `"${name}" already exists` });
      return;
    }
    if (editing) {
      sizeChartActions.updateTemplate(editing.id, toTemplatePatch(data));
      toast.success(`Template "${name}" updated`);
      closeForm();
    } else {
      const created = sizeChartActions.addTemplate(toNewTemplate(data));
      toast.success(`Template "${name}" created`);
      closeForm();
      router.push(templateRoute(created.id));
    }
  };

  const confirmDelete = () => {
    if (!deleting) return;
    sizeChartActions.deleteTemplate(deleting.id);
    toast.success(`Template "${deleting.name}" deleted`);
    setDeleting(undefined);
  };

  const rows = useMemo(
    () => toTemplateRows(templates, ranges),
    [templates, ranges]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (t) =>
        (!division || t.division === division) &&
        (!q ||
          [
            t.name,
            t.category,
            t.fit,
            t.sizeRangeName,
            t.gprDescription,
            ...t.selectedSizes,
          ]
            .join(" ")
            .toLowerCase()
            .includes(q))
    );
  }, [rows, search, division]);

  const allColumns = useMemo(
    () =>
      GetTemplateColumns({
        onOpen: (item) => router.push(templateRoute(item.id)),
        onEdit: openForm,
        onDuplicate: (item) => {
          sizeChartActions.duplicateTemplate(item.id);
          toast.success(`"${item.name}" duplicated`);
        },
        onDelete: setDeleting,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const { columns, labels, layout } = useGridColumns(
    "size-chart-templates",
    allColumns
  );

  return (
    <div className="w-full">
      <GridToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search template, category, fit..."
        searchLabel="Search size chart templates"
        order={layout.order}
        labels={labels}
        onOrderChange={layout.setOrder}
        onOrderReset={layout.reset}
        createLabel="New Size Chart Template"
        onCreate={() => openForm()}
        filter={
          <OptionFilter
            value={division}
            onChange={setDivision}
            options={DIVISIONS}
            allLabel="All divisions"
            ariaLabel="Filter by division"
          />
        }
      />
      <SizeChartGrid
        list="templates"
        columns={columns}
        rows={filtered}
        onColumnMove={layout.move}
        rowLabel={(t) => t.name}
        emptyMessage="No size chart templates found"
      />

      <FormProvider {...methods}>
        <TemplateFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          rangeOptions={rangeOptions}
          categoryOptions={categoryOptions}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete template "${deleting?.name ?? ""}"?`}
        description="The measurement chart, POM rows and documents of this template will be removed."
      />
    </div>
  );
}
