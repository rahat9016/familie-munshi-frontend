"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
import { PERMISSION } from "@/src/constants/auth/permissions";
import { useDelete } from "@/src/hooks/useDelete";
import { useGet } from "@/src/hooks/useGet";
import { usePagination } from "@/src/hooks/usePagination";
import { usePost } from "@/src/hooks/usePost";
import { useSearchDebounce } from "@/src/hooks/useSearchDebounce";
import { setSortBy } from "@/src/lib/redux/features/filter/filterSlice";
import { selectHasPermission } from "@/src/lib/redux/features/rbac/rbacSelectors";
import { useAppDispatch, useAppSelector } from "@/src/lib/redux/hooks";
import { getColorwayDisplayCode, IColorway } from "@/src/types/colorway";
import { IGenericErrorResponse, IListMeta } from "@/src/types/common/common";
import { getApiErrorMessage, getApiFieldErrors } from "@/src/utils/apiError";
import { yupResolver } from "@hookform/resolvers/yup";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useMemo, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ColorwayEdit from "./ColorwayEdit/ColorwayEdit";
import ColorwayFormModal from "./ColorwayFormModal";
import ColorwaysTable from "./ColorwaysTable";
import { colorwaySchema, ColorwayFormType } from "./Schema";
import { GetColorwayColumns } from "./TableColumns/ColorwayColumns";
import {
  colorwayEndpoint,
  colorwayRoute,
  COLORWAYS_ENDPOINT,
  COLORWAYS_QUERY_KEY,
  toCreatePayload,
  toFormValues,
  toIsActiveParam,
} from "./utils/colorwayFormData";

const statusOf = (err: unknown) =>
  (err as IGenericErrorResponse | undefined)?.statusCode;

const FORM_FIELDS = new Set<keyof ColorwayFormType>(["marketingName", "name"]);

export default function ColorwaysPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const sortBy = useAppSelector((state) => state.filter.sortBy);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<IColorway>();
  // Item is kept after close so the dialog doesn't empty mid-animation.
  const [preview, setPreview] = useState<{ open: boolean; item?: IColorway }>({
    open: false,
  });
  const [deleteItem, setDeleteItem] = useState<IColorway>();

  const canCreate = useAppSelector(
    selectHasPermission(PERMISSION.COLORWAY_CREATE)
  );
  const canView = useAppSelector(selectHasPermission(PERMISSION.COLORWAY_VIEW));
  const canUpdate = useAppSelector(
    selectHasPermission(PERMISSION.COLORWAY_UPDATE)
  );
  const canDelete = useAppSelector(
    selectHasPermission(PERMISSION.COLORWAY_DELETE)
  );

  const queryClient = useQueryClient();
  const invalidateAll = () =>
    queryClient.invalidateQueries({ queryKey: [COLORWAYS_QUERY_KEY] });

  // Status filter lives in redux and is shared across tables — start clean.
  useEffect(() => {
    dispatch(setSortBy(""));
  }, [dispatch]);

  // ── Create ────────────────────────────────────────────────────────────
  const methods = useForm<ColorwayFormType>({
    resolver: yupResolver(colorwaySchema) as Resolver<ColorwayFormType>,
    defaultValues: toFormValues(),
  });

  const {
    mutateAsync: createColorway,
    isPending: isCreating,
    error: createError,
    reset: resetCreate,
  } = usePost<IColorway>(COLORWAYS_ENDPOINT, undefined, [
    [COLORWAYS_QUERY_KEY],
  ]);

  const openForm = () => {
    methods.reset(toFormValues());
    resetCreate();
    setIsFormOpen(true);
  };

  const onSubmit = (data: ColorwayFormType) => {
    createColorway(toCreatePayload(data) as unknown as Record<string, unknown>)
      .then((created) => {
        toast.success(`Colorway ${getColorwayDisplayCode(created)} created`);
        methods.reset(toFormValues());
        setIsFormOpen(false);
      })
      .catch((err) => {
        // usePost does not toast — surface the backend message here.
        toast.error(getApiErrorMessage(err, "Failed to create colorway"));
        getApiFieldErrors(err).forEach(({ field, message }) => {
          const name = field as keyof ColorwayFormType;
          if (FORM_FIELDS.has(name)) methods.setError(name, { message });
        });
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

  // GET /colorways?search=&isActive=&page=&size=
  const { data, isLoading, isFetching } = useGet<IColorway[]>(
    COLORWAYS_ENDPOINT,
    [COLORWAYS_QUERY_KEY, "list"],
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

  // ── Delete (hard, removes images too) ─────────────────────────────────
  const { mutateAsync: deleteColorway } = useDelete<null>(undefined, [
    [COLORWAYS_QUERY_KEY],
  ]);

  const onConfirmDelete = () => {
    const target = deleteItem;
    setDeleteItem(undefined);
    if (!target) return;

    deleteColorway({ url: colorwayEndpoint(target.id) })
      .then(() => toast.success(`Colorway ${getColorwayDisplayCode(target)} deleted`))
      .catch((err) => {
        // useDelete already toasts the backend message.
        if (statusOf(err) === 404) invalidateAll();
      });
  };

  const columns = useMemo(
    () =>
      GetColorwayColumns({
        onView: canView
          ? (item) => router.push(colorwayRoute(item.id))
          : undefined,
        onEdit: canUpdate ? setEditItem : undefined,
        onDelete: canDelete ? setDeleteItem : undefined,
        onPreview: (item) => setPreview({ open: true, item }),
      }),
    [router, canView, canUpdate, canDelete]
  );

  return (
    <div className="w-full">
      <ColorwaysTable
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
        createTitle="New Colorway"
        setIsModalOpen={openForm}
      />

      <FormProvider {...methods}>
        <ColorwayFormModal
          isOpen={isFormOpen}
          onSubmit={onSubmit}
          onCancel={() => setIsFormOpen(false)}
          error={createError}
          isPending={isCreating}
        />
      </FormProvider>

      <ImagePreviewModal
        open={preview.open}
        images={preview.item?.images ?? []}
        title={
          preview.item
            ? `${getColorwayDisplayCode(preview.item)} · ${preview.item.marketingName}`
            : undefined
        }
        alt={preview.item?.marketingName}
        onClose={() => setPreview((p) => ({ ...p, open: false }))}
      />

      <ColorwayEdit
        colorway={editItem}
        onClose={() => setEditItem(undefined)}
      />

      <DeleteConfirmDialog
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(undefined)}
        onConfirm={onConfirmDelete}
        title="Delete colorway?"
        description={`Delete "${getColorwayDisplayCode(deleteItem)} · ${
          deleteItem?.marketingName ?? ""
        }" permanently? Its images are removed too. This can't be undone.`}
      />
    </div>
  );
}
