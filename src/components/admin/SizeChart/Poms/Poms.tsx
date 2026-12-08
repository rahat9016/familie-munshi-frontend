"use client";

import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { IPom } from "@/src/types/sizeChart";
import { yupResolver } from "@hookform/resolvers/yup";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import {
  sizeChartActions,
  useSizeChartStore,
} from "../hooks/useSizeChartStore";
import OptionFilter from "../shared/OptionFilter";
import PomFormModal from "./PomFormModal";
import PomsTable from "./PomsTable";
import { PomFormType, pomSchema } from "./Schema";
import { GetPomColumns } from "./TableColumns/PomColumns";
import { PomFormState } from "./types";
import {
  comparePomCode,
  POM_STATUS_OPTIONS,
  toFormValues,
  toPomPayload,
} from "./utils/pomFormData";

/** POM gallery — active POMs are pickable in size chart templates. */
export default function PomsPage() {
  const { poms, templates } = useSizeChartStore();
  const [formState, setFormState] = useState<PomFormState>({ open: false });
  const [deleting, setDeleting] = useState<IPom>();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const methods = useForm<PomFormType>({
    resolver: yupResolver(pomSchema),
    defaultValues: toFormValues(),
  });

  const openForm = (item?: IPom) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  // `?pom=<id>` (POM number link on a size chart) opens that POM directly.
  const router = useRouter();
  const pathname = usePathname();
  const pomParam = useSearchParams().get("pom");
  useEffect(() => {
    if (!pomParam) return;
    const target = poms.find((p) => p.id === pomParam);
    if (!target) return;
    methods.reset(toFormValues(target));
     
    setFormState({ open: true, item: target });
    router.replace(pathname, { scroll: false });
  }, [pomParam, poms, methods, router, pathname]);

  const onSubmit = (data: PomFormType) => {
    const editing = formState.item;
    const payload = toPomPayload(data);
    const duplicate = poms.some(
      (p) => p.id !== editing?.id && p.code === payload.code
    );
    if (duplicate) {
      methods.setError("code", {
        message: `POM ${payload.code} already exists`,
      });
      return;
    }
    if (editing) {
      sizeChartActions.updatePom(editing.id, payload);
      toast.success(`POM ${payload.code} updated`);
    } else {
      sizeChartActions.addPom(payload);
      toast.success(`POM ${payload.code} added`);
    }
    closeForm();
  };

  const usage = (pom: IPom) =>
    templates.filter((t) => t.rows.some((r) => r.pomId === pom.id)).length;

  const confirmDelete = () => {
    if (!deleting) return;
    sizeChartActions.deletePom(deleting.id);
    toast.success(`POM ${deleting.code} deleted`);
    setDeleting(undefined);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return poms
      .filter(
        (p) =>
          (!status || (status === "Active" ? p.active : !p.active)) &&
          (!q || `${p.code} ${p.description}`.toLowerCase().includes(q))
      )
      .sort(comparePomCode);
  }, [poms, search, status]);

  const pagination = useClientPagination(filtered);

  const columns = useMemo(
    () =>
      GetPomColumns({
        onActiveChange: (item, active) =>
          sizeChartActions.updatePom(item.id, { active }),
        onEdit: openForm,
        onDelete: setDeleting,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const deletingUsage = deleting ? usage(deleting) : 0;

  return (
    <div>
      <PomsTable
        columns={columns}
        data={pagination.pagedItems}
        totalItems={pagination.totalItems}
        currentPage={pagination.currentPage}
        itemsPerPage={pagination.itemsPerPage}
        setCurrentPage={pagination.setCurrentPage}
        setItemsPerPage={pagination.setItemsPerPage}
        search={search}
        handleSearchChange={(e) => {
          setSearch(e.target.value);
          pagination.resetPage();
        }}
        rightComponents={
          <OptionFilter
            value={status}
            onChange={(v) => {
              setStatus(v);
              pagination.resetPage();
            }}
            options={POM_STATUS_OPTIONS}
            allLabel="All POMs"
            ariaLabel="Filter by status"
          />
        }
        showCreateButton
        createTitle="Add New POM"
        setIsModalOpen={() => openForm()}
      />

      <FormProvider {...methods}>
        <PomFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title={`Delete POM ${deleting?.code ?? ""}?`}
        description={
          deletingUsage
            ? `Used in ${deletingUsage} size chart template(s). Existing rows keep their values; the POM won't be pickable anymore.`
            : "This POM will be removed from the gallery."
        }
      />
    </div>
  );
}
