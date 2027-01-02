"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useGet } from "@/src/hooks/useGet";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { BRANCHES_QUERY_KEY } from "@/src/components/admin/Branches/utils/branchFormData";
import { IBranch } from "@/src/types/branch";
import { IBranchBox, StockMoveReason } from "@/src/types/branchBox";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSearchParams } from "next/navigation";
import { ChangeEvent, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import BoxFormModal from "./BoxFormModal";
import BoxViewModal from "./BoxViewModal";
import BranchBoxesTable from "./BranchBoxesTable";
import { createBox, deleteBox, moveStock, updateBox, useBranchBoxes } from "./hooks/useBoxStore";
import { BoxFormType, boxSchema, StockMoveFormType, stockMoveSchema } from "./Schema";
import StockMoveFormModal from "./StockMoveFormModal";
import { GetBoxColumns } from "./TableColumns/BoxColumns";
import { BoxFormState, StockMoveState } from "./types";
import { nextBoxCode, toFormValues, toStockMoveValues } from "./utils/boxFormData";

/** Branch → Boxes: storage boxes and the style pieces in them (client review 20.12.2026). */
export default function BranchBoxesPage({ branchId }: { branchId: string }) {
  const boxes = useBranchBoxes(branchId);
  // Same query as the branch View, so it is usually cached already.
  const { data } = useGet<IBranch>(`/branches/${branchId}`, [BRANCHES_QUERY_KEY, "detail", branchId]);
  const branch = data?.data;
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const user = [firstName, lastName].filter(Boolean).join(" ") || "Super Admin";

  const [formState, setFormState] = useState<BoxFormState>({ open: false });
  const [moving, setMoving] = useState<StockMoveState>({});
  const [viewing, setViewing] = useState<IBranchBox>();
  const [deleting, setDeleting] = useState<IBranchBox>();
  // Branch Portfolio → Box Management opens the line's Boxes (?search=BD01A).
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const methods = useForm<BoxFormType>({ resolver: yupResolver(boxSchema), defaultValues: toFormValues() });
  const moveMethods = useForm<StockMoveFormType>({ resolver: yupResolver(stockMoveSchema), defaultValues: toStockMoveValues() });

  const openForm = (item?: IBranchBox) => {
    methods.reset(item ? toFormValues(item) : { ...toFormValues(), code: nextBoxCode(boxes) });
    setFormState({ open: true, item });
  };

  const openMove = (box: IBranchBox, reason: StockMoveReason) => {
    moveMethods.reset(toStockMoveValues(reason));
    setMoving({ box, reason });
  };

  const onSubmit = (data: BoxFormType) => {
    const taken = boxes.some((b) => b.code.toLowerCase() === data.code.toLowerCase() && b.id !== formState.item?.id);
    if (taken) return methods.setError("code", { message: "This branch already has a box with this code" });
    if (formState.item) updateBox(formState.item.id, data);
    else createBox({ ...data, branchId, createdBy: user });
    toast.success(`Box ${data.code} ${formState.item ? "updated" : "created"}`);
    setFormState({ open: false });
  };

  const onMove = (data: StockMoveFormType) => {
    if (!moving.box) return;
    const error = moveStock({ ...data, boxId: moving.box.id, by: user });
    if (error) return moveMethods.setError("qty", { message: error });
    const sign = data.reason === "PUT_IN" || data.reason === "RETURN" ? "+" : "−";
    toast.success(`${sign}${data.qty} × ${data.articleId} ${data.colorway} / ${data.size} · ${moving.box.code}`);
    setMoving({});
  };

  const columns = useMemo(
    () =>
      GetBoxColumns({
        onView: setViewing,
        onPutIn: (b) => openMove(b, "PUT_IN"),
        onReturn: (b) => openMove(b, "RETURN"),
        onTakeOut: (b) => openMove(b, "TAKE_OUT"),
        onEdit: openForm,
        onDelete: setDeleting,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open* only reset forms
    [boxes]
  );

  const filtered = boxes.filter((b) => `${b.code} ${b.name} ${b.note}`.toLowerCase().includes(search.trim().toLowerCase()));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);
  // The latest version of the open box (its items change while it is open).
  const viewed = boxes.find((b) => b.id === viewing?.id);
  const moveBox = boxes.find((b) => b.id === moving.box?.id);

  return (
    <div>
      <BranchBoxesTable
        columns={columns}
        data={rows}
        totalItems={filtered.length}
        currentPage={page}
        itemsPerPage={perPage}
        setCurrentPage={setPage}
        setItemsPerPage={(n) => {
          setPerPage(Number(n));
          setPage(1);
        }}
        search={search}
        showSearch
        handleSearchChange={(e: ChangeEvent<HTMLInputElement>) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        showCreateButton
        createTitle="New Box"
        setIsModalOpen={() => openForm()}
        isShowStatus={false}
        breadcrumbLabels={{ [branchId]: branch?.name }}
      />

      <FormProvider {...methods}>
        <BoxFormModal
          isOpen={formState.open}
          isEditMode={!!formState.item}
          onSubmit={onSubmit}
          onCancel={() => setFormState({ open: false })}
        />
      </FormProvider>

      <FormProvider {...moveMethods}>
        <StockMoveFormModal box={moveBox} onSubmit={onMove} onCancel={() => setMoving({})} />
      </FormProvider>

      <BoxViewModal box={viewed} onClose={() => setViewing(undefined)} />

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (!deleting) return;
          const error = deleteBox(deleting.id);
          if (error) toast.error(error);
          else toast.success(`Box ${deleting.code} deleted`);
          setDeleting(undefined);
        }}
        title={`Delete ${deleting?.code ?? "box"}?`}
        description="Only an empty box can be deleted. Its history is removed with it."
      />
    </div>
  );
}
