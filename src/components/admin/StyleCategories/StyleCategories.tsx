"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { PERMISSION } from "@/src/constants/auth/permissions";
import { useDelete } from "@/src/hooks/useDelete";
import { useGet } from "@/src/hooks/useGet";
import { usePagination } from "@/src/hooks/usePagination";
import { usePatch } from "@/src/hooks/usePatch";
import { usePost } from "@/src/hooks/usePost";
import { useSearchDebounce } from "@/src/hooks/useSearchDebounce";
import { setSortBy } from "@/src/lib/redux/features/filter/filterSlice";
import { selectHasPermission } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { IGenericErrorResponse, IListMeta } from "@/src/types/common/common";
import { IDepartment } from "@/src/types/department";
import { ISeason } from "@/src/types/season";
import { IStyleCategory } from "@/src/types/styleCategory";
import { getApiErrorMessage, getApiFieldErrors } from "@/src/utils/apiError";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  departmentEndpoint,
  DEPARTMENTS_QUERY_KEY,
  toIsActiveParam,
} from "../Departments/utils/departmentFormData";
import {
  seasonEndpoint,
  SEASONS_QUERY_KEY,
} from "../Seasons/utils/seasonFormData";
import { StyleCategoryFormType, styleCategorySchema } from "./Schema";
import StyleCategoriesTable from "./StyleCategoriesTable";
import StyleCategoryFormModal from "./StyleCategoryFormModal";
import StyleCategoryViewModal from "./StyleCategoryViewModal";
import { GetStyleCategoryColumns } from "./TableColumns/StyleCategoryColumns";
import { StyleCategoryFormState } from "./types";
import {
  STYLE_CATEGORIES_ENDPOINT,
  STYLE_CATEGORIES_QUERY_KEY,
  styleCategoryEndpoint,
  styleCategoryRoute,
  toCreatePayload,
  toFormValues,
  toUpdatePayload,
} from "./utils/styleCategoryFormData";

const statusOf = (err: unknown) =>
  (err as IGenericErrorResponse | undefined)?.statusCode;

const FORM_FIELDS = new Set<keyof StyleCategoryFormType>([
  "departmentId",
  "name",
  "isActive",
]);

/** Category changes also change the department list (category names). */
const INVALIDATE_KEYS = [[STYLE_CATEGORIES_QUERY_KEY], [DEPARTMENTS_QUERY_KEY]];

interface StyleCategoriesPageProps {
  seasonId: string;
  /** Department whose categories are listed (from the route). */
  departmentId: string;
}

export default function StyleCategoriesPage({
  seasonId,
  departmentId,
}: StyleCategoriesPageProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sortBy = useAppSelector((state) => state.filter.sortBy);

  const [formState, setFormState] = useState<StyleCategoryFormState>({
    open: false,
  });
  const [deleteItem, setDeleteItem] = useState<IStyleCategory>();
  const [viewId, setViewId] = useState<string>();
  const editItem = formState.item;
  const isEditMode = !!editItem;

  const canCreate = useAppSelector(
    selectHasPermission(PERMISSION.CATEGORY_CREATE)
  );
  const canView = useAppSelector(
    selectHasPermission(PERMISSION.CATEGORY_VIEW)
  );
  const canUpdate = useAppSelector(
    selectHasPermission(PERMISSION.CATEGORY_UPDATE)
  );
  const canDelete = useAppSelector(
    selectHasPermission(PERMISSION.CATEGORY_DELETE)
  );
  const canViewDepartment = useAppSelector(
    selectHasPermission(PERMISSION.DEPARTMENT_VIEW)
  );
  const canViewSeason = useAppSelector(
    selectHasPermission(PERMISSION.SEASON_VIEW)
  );

  const queryClient = useQueryClient();
  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: [STYLE_CATEGORIES_QUERY_KEY] });

  // Status filter lives in redux and is shared across tables — start clean.
  useEffect(() => {
    dispatch(setSortBy(""));
  }, [dispatch]);

  // GET /seasons/{id} — breadcrumb name.
  const { data: seasonRes } = useGet<ISeason>(
    seasonEndpoint(seasonId),
    [SEASONS_QUERY_KEY, "detail", seasonId],
    undefined,
    { enabled: !!seasonId && canViewSeason }
  );

  // GET /departments/{id} — title, breadcrumb and the form's fixed department.
  const { data: departmentRes } = useGet<IDepartment>(
    departmentEndpoint(departmentId),
    [DEPARTMENTS_QUERY_KEY, "detail", departmentId],
    undefined,
    { enabled: !!departmentId && canViewDepartment }
  );
  const departmentName = departmentRes?.data?.name;
  const breadcrumbLabels = {
    [seasonId]: seasonRes?.data?.season,
    [departmentId]: departmentName,
  };

  // ── Form ──────────────────────────────────────────────────────────────
  const methods = useForm<StyleCategoryFormType>({
    resolver: yupResolver(
      styleCategorySchema
    ) as Resolver<StyleCategoryFormType>,
    defaultValues: toFormValues(undefined, departmentId),
  });

  const closeForm = () => setFormState({ open: false });

  // POST /categories
  const {
    mutateAsync: createCategory,
    isPending: isCreating,
    error: createError,
    reset: resetCreate,
  } = usePost<IStyleCategory>(
    STYLE_CATEGORIES_ENDPOINT,
    undefined,
    INVALIDATE_KEYS
  );

  // PATCH /categories/{id} (changed fields only)
  const {
    mutateAsync: updateCategory,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdate,
  } = usePatch<IStyleCategory>(undefined, INVALIDATE_KEYS);

  useEffect(() => {
    if (formState.open) {
      methods.reset(toFormValues(editItem, departmentId));
      resetCreate();
      resetUpdate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState.open, editItem?.id, departmentId]);

  /** Backend field errors (400) under the inputs; 409 = duplicate name. */
  const showFieldErrors = (err: unknown) => {
    getApiFieldErrors(err).forEach(({ field, message }) => {
      const name = field as keyof StyleCategoryFormType;
      if (FORM_FIELDS.has(name)) methods.setError(name, { message });
    });
    if (statusOf(err) === 409)
      methods.setError("name", {
        message: getApiErrorMessage(
          err,
          "Category name already exists in this department"
        ),
      });
  };

  const onSubmit = (data: StyleCategoryFormType) => {
    if (!editItem) {
      createCategory(toCreatePayload(data) as unknown as Record<string, unknown>)
        .then(() => {
          toast.success("Category created successfully");
          closeForm();
        })
        .catch((err) => {
          // usePost does not toast — surface the backend message here.
          toast.error(getApiErrorMessage(err, "Failed to create category"));
          showFieldErrors(err);
        });
      return;
    }

    const payload = toUpdatePayload(editItem, data);
    if (Object.keys(payload).length === 0) {
      toast.info("No changes to save");
      closeForm();
      return;
    }

    updateCategory({
      url: styleCategoryEndpoint(editItem.id),
      data: payload as Record<string, unknown>,
    })
      .then(() => {
        toast.success("Category updated successfully");
        closeForm();
      })
      .catch((err) => {
        // usePatch already toasts; mark the offending fields.
        showFieldErrors(err);
        if (statusOf(err) === 404) {
          closeForm();
          invalidateAll();
        }
      });
  };

  // ── List ──────────────────────────────────────────────────────────────
  const { currentPage, itemsPerPage, setCurrentPage, setItemsPerPage } =
    usePagination();
  const { search, debouncedSearch, handleSearchChange } =
    useSearchDebounce(300);
  const isActive = toIsActiveParam(sortBy);

  useEffect(() => {
    setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, departmentId]);

  // GET /categories?departmentId=&search=&isActive=&page=&size=
  const { data, isLoading, isFetching } = useGet<IStyleCategory[]>(
    STYLE_CATEGORIES_ENDPOINT,
    [STYLE_CATEGORIES_QUERY_KEY, "list"],
    {
      departmentId,
      search: debouncedSearch.trim(),
      isActive,
      page: currentPage,
      size: itemsPerPage > 0 ? Math.min(itemsPerPage, 100) : undefined,
    }
  );
  const items = data?.data ?? [];
  const totalRecords =
    (data?.meta as unknown as IListMeta | undefined)?.totalRecords ?? 0;

  const onSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleSearchChange(e);
    setCurrentPage(1);
  };

  // ── Delete ────────────────────────────────────────────────────────────
  const { mutateAsync: deleteCategory } = useDelete<null>(
    undefined,
    INVALIDATE_KEYS
  );

  const onConfirmDelete = () => {
    const target = deleteItem;
    setDeleteItem(undefined);
    if (!target) return;

    deleteCategory({ url: styleCategoryEndpoint(target.id) })
      .then(() => toast.success("Category deleted successfully"))
      .catch((err) => {
        // useDelete already toasts the backend message.
        if (statusOf(err) === 404) invalidateAll();
      });
  };

  const columns = useMemo(() => {
    const route = (item: IStyleCategory) =>
      styleCategoryRoute(seasonId, item.departmentId, item.id);
    return GetStyleCategoryColumns({
      getHref: route,
      onOpen: (item) => router.push(route(item)),
      onView: canView ? (item) => setViewId(item.id) : undefined,
      onEdit: canUpdate
        ? (item) => setFormState({ open: true, item })
        : undefined,
      onDelete: canDelete ? setDeleteItem : undefined,
    });
  }, [router, seasonId, canView, canUpdate, canDelete]);

  return (
    <div className="w-full">
      <StyleCategoriesTable
        title={departmentName ? `${departmentName} Categories` : "Categories"}
        columns={columns}
        data={items}
        isLoading={isLoading || isFetching}
        totalItems={totalRecords}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        setCurrentPage={setCurrentPage}
        setItemsPerPage={setItemsPerPage}
        search={search}
        showSearch
        handleSearchChange={onSearchChange}
        showCreateButton={canCreate}
        createTitle="Add Category"
        breadcrumbLabels={breadcrumbLabels}
        setIsModalOpen={() => setFormState({ open: true })}
      />

      <FormProvider {...methods}>
        <StyleCategoryFormModal
          isOpen={formState.open}
          onSubmit={onSubmit}
          onCancel={closeForm}
          isEditMode={isEditMode}
          error={isEditMode ? updateError : createError}
          isPending={isEditMode ? isUpdating : isCreating}
          departmentName={departmentName}
        />
      </FormProvider>

      <StyleCategoryViewModal
        categoryId={viewId}
        departmentName={departmentName}
        onClose={() => setViewId(undefined)}
      />

      <DeleteConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(undefined)}
        onConfirm={onConfirmDelete}
        title="Delete category?"
        description={`Are you sure you want to delete "${
          deleteItem?.name ?? ""
        }"? This action cannot be undone.`}
      />
    </div>
  );
}
