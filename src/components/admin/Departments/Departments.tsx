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
import { getApiErrorMessage, getApiFieldErrors } from "@/src/utils/apiError";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import {
  seasonEndpoint,
  SEASONS_QUERY_KEY,
} from "../Seasons/utils/seasonFormData";
import DepartmentFormModal from "./DepartmentFormModal";
import DepartmentsTable from "./DepartmentsTable";
import DepartmentViewModal from "./DepartmentViewModal";
import { DepartmentFormType, departmentSchema } from "./Schema";
import { GetDepartmentColumns } from "./TableColumns/DepartmentColumns";
import { DepartmentFormState } from "./types";
import {
  departmentEndpoint,
  departmentRoute,
  DEPARTMENTS_ENDPOINT,
  DEPARTMENTS_QUERY_KEY,
  toCreatePayload,
  toFormValues,
  toIsActiveParam,
  toUpdatePayload,
} from "./utils/departmentFormData";

const statusOf = (err: unknown) =>
  (err as IGenericErrorResponse | undefined)?.statusCode;

const FORM_FIELDS = new Set<keyof DepartmentFormType>(["name", "isActive"]);

interface DepartmentsPageProps {
  /** Season in the drill-down route; departments themselves are global. */
  seasonId: string;
}

export default function DepartmentsPage({ seasonId }: DepartmentsPageProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sortBy = useAppSelector((state) => state.filter.sortBy);

  const [formState, setFormState] = useState<DepartmentFormState>({
    open: false,
  });
  const [deleteItem, setDeleteItem] = useState<IDepartment>();
  const [viewId, setViewId] = useState<string>();
  const editItem = formState.item;
  const isEditMode = !!editItem;

  const canCreate = useAppSelector(
    selectHasPermission(PERMISSION.DEPARTMENT_CREATE)
  );
  const canView = useAppSelector(
    selectHasPermission(PERMISSION.DEPARTMENT_VIEW)
  );
  const canUpdate = useAppSelector(
    selectHasPermission(PERMISSION.DEPARTMENT_UPDATE)
  );
  const canDelete = useAppSelector(
    selectHasPermission(PERMISSION.DEPARTMENT_DELETE)
  );

  const canViewSeason = useAppSelector(
    selectHasPermission(PERMISSION.SEASON_VIEW)
  );

  // GET /seasons/{id} — breadcrumb shows the season name, not its id.
  const { data: seasonRes } = useGet<ISeason>(
    seasonEndpoint(seasonId),
    [SEASONS_QUERY_KEY, "detail", seasonId],
    undefined,
    { enabled: !!seasonId && canViewSeason }
  );
  const breadcrumbLabels = { [seasonId]: seasonRes?.data?.season };

  const queryClient = useQueryClient();
  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: [DEPARTMENTS_QUERY_KEY] });

  // Status filter lives in redux and is shared across tables — start clean.
  useEffect(() => {
    dispatch(setSortBy(""));
  }, [dispatch]);

  // ── Form ──────────────────────────────────────────────────────────────
  const methods = useForm<DepartmentFormType>({
    resolver: yupResolver(departmentSchema) as Resolver<DepartmentFormType>,
    defaultValues: toFormValues(),
  });

  const closeForm = () => setFormState({ open: false });

  // POST /departments
  const {
    mutateAsync: createDepartment,
    isPending: isCreating,
    error: createError,
    reset: resetCreate,
  } = usePost<IDepartment>(DEPARTMENTS_ENDPOINT, undefined, [
    [DEPARTMENTS_QUERY_KEY],
  ]);

  // PATCH /departments/{id} (changed fields only)
  const {
    mutateAsync: updateDepartment,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdate,
  } = usePatch<IDepartment>(undefined, [[DEPARTMENTS_QUERY_KEY]]);

  useEffect(() => {
    if (formState.open) {
      methods.reset(toFormValues(editItem));
      resetCreate();
      resetUpdate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formState.open, editItem?.id]);

  /** Backend field errors (400) under the inputs; 409 = duplicate name. */
  const showFieldErrors = (err: unknown) => {
    getApiFieldErrors(err).forEach(({ field, message }) => {
      const name = field as keyof DepartmentFormType;
      if (FORM_FIELDS.has(name)) methods.setError(name, { message });
    });
    if (statusOf(err) === 409)
      methods.setError("name", {
        message: getApiErrorMessage(err, "Department name already exists"),
      });
  };

  const onSubmit = (data: DepartmentFormType) => {
    if (!editItem) {
      createDepartment(
        toCreatePayload(data) as unknown as Record<string, unknown>
      )
        .then(() => {
          toast.success("Department created successfully");
          closeForm();
        })
        .catch((err) => {
          // usePost does not toast — surface the backend message here.
          toast.error(getApiErrorMessage(err, "Failed to create department"));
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

    updateDepartment({
      url: departmentEndpoint(editItem.id),
      data: payload as Record<string, unknown>,
    })
      .then(() => {
        toast.success("Department updated successfully");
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
  }, [isActive]);

  // GET /departments?search=&isActive=&page=&size=
  const { data, isLoading, isFetching } = useGet<IDepartment[]>(
    DEPARTMENTS_ENDPOINT,
    [DEPARTMENTS_QUERY_KEY, "list"],
    {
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
  const { mutateAsync: deleteDepartment } = useDelete<null>(undefined, [
    [DEPARTMENTS_QUERY_KEY],
  ]);

  const onConfirmDelete = () => {
    const target = deleteItem;
    setDeleteItem(undefined);
    if (!target) return;

    deleteDepartment({ url: departmentEndpoint(target.id) })
      .then(() => toast.success("Department deleted successfully"))
      .catch((err) => {
        // useDelete already toasts the backend message (409 = has categories).
        if (statusOf(err) === 404) invalidateAll();
      });
  };

  const columns = useMemo(
    () =>
      GetDepartmentColumns({
        getHref: (item) => departmentRoute(seasonId, item.id),
        onOpen: (item) => router.push(departmentRoute(seasonId, item.id)),
        onView: canView ? (item) => setViewId(item.id) : undefined,
        onEdit: canUpdate
          ? (item) => setFormState({ open: true, item })
          : undefined,
        onDelete: canDelete ? setDeleteItem : undefined,
      }),
    [router, seasonId, canView, canUpdate, canDelete]
  );

  return (
    <div className="w-full">
      <DepartmentsTable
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
        createTitle="Add Department"
        breadcrumbLabels={breadcrumbLabels}
        setIsModalOpen={() => setFormState({ open: true })}
      />

      <FormProvider {...methods}>
        <DepartmentFormModal
          isOpen={formState.open}
          onSubmit={onSubmit}
          onCancel={closeForm}
          isEditMode={isEditMode}
          error={isEditMode ? updateError : createError}
          isPending={isEditMode ? isUpdating : isCreating}
        />
      </FormProvider>

      <DepartmentViewModal
        departmentId={viewId}
        onClose={() => setViewId(undefined)}
      />

      <DeleteConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(undefined)}
        onConfirm={onConfirmDelete}
        title="Delete department?"
        description={
          deleteItem?.categories?.length
            ? `"${deleteItem.name}" still has ${deleteItem.categories.length} categor${
                deleteItem.categories.length === 1 ? "y" : "ies"
              }. Delete or move them first — the server will reject this.`
            : `Are you sure you want to delete "${
                deleteItem?.name ?? ""
              }"? This action cannot be undone.`
        }
      />
    </div>
  );
}
