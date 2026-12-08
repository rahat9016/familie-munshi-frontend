"use client";

import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { ISample, IStyleReview } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useClientPagination } from "../../Materials/hooks/useClientPagination";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams, canvasRoute } from "../utils/workspaceUtils";
import SampleFormModal from "./SampleFormModal";
import SamplesTable from "./SamplesTable";
import {
  SampleFormType,
  sampleSchema,
  StyleReviewFormType,
  styleReviewSchema,
} from "./Schema";
import StyleReviewFormModal from "./StyleReview/StyleReviewFormModal";
import { GetSampleColumns } from "./TableColumns/SampleColumns";
import { SampleFormState } from "./types";
import { toFormValues, toNewSamples, toSamplePatch } from "./utils/sampleFormData";

/** Style → Samples: sample requests + Data Sheet comments (canvas). */
export default function SamplesPage({ route }: { route: ArticleRouteParams }) {
  const router = useRouter();
  const { articleId } = route;
  const { samples, reviews } = useWorkspace(articleId);
  const { ranges } = useSizeChartStore();
  const [formState, setFormState] = useState<SampleFormState>({ open: false });
  const [deleting, setDeleting] = useState<ISample>();
  const [reviewFor, setReviewFor] = useState<ISample>();
  const [search, setSearch] = useState("");

  const methods = useForm<SampleFormType>({
    resolver: yupResolver(sampleSchema),
    defaultValues: toFormValues(),
  });
  const reviewMethods = useForm<StyleReviewFormType>({
    resolver: yupResolver(styleReviewSchema),
    defaultValues: { name: "" },
  });

  const openForm = (item?: ISample) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };
  const closeForm = () => setFormState({ open: false });

  const patch = (sample: ISample, p: Partial<ISample>) =>
    updateWorkspace(articleId, (ws) => ({ samples: patchById(ws.samples, sample.id, p) }));

  const onSubmit = (data: SampleFormType, andNew: boolean) => {
    const editing = formState.item;
    if (editing) {
      patch(editing, toSamplePatch(data, articleId, editing));
      toast.success("Sample updated");
      closeForm();
      return;
    }
    const created = toNewSamples(data, articleId);
    updateWorkspace(articleId, (ws) => ({ samples: [...ws.samples, ...created] }));
    toast.success(`${created.length} sample(s) generated`);
    notify({
      title: "Samples requested",
      message: `${created.length} ${data.type} sample(s) for style ${articleId} from ${data.supplier}.`,
      source: "Samples",
      href: `${window.location.pathname}?tab=Samples`,
    });
    if (andNew) methods.reset(toFormValues());
    else closeForm();
  };

  const openReview = (review: IStyleReview) => router.push(canvasRoute(route, review.id));

  const onReviewSubmit = (data: StyleReviewFormType, mode: "save" | "new" | "go") => {
    if (!reviewFor) return;
    const review: IStyleReview = {
      id: newLocalId("rev"),
      sampleId: reviewFor.id,
      name: data.name.trim(),
      state: "Draft",
      canvas: null,
      createdAt: nowIso(),
    };
    updateWorkspace(articleId, (ws) => ({ reviews: [...ws.reviews, review] }));
    toast.success(`"${review.name}" added to Data Sheets`);
    reviewMethods.reset({ name: "" });
    if (mode === "go") openReview(review);
    if (mode !== "new") setReviewFor(undefined);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    updateWorkspace(articleId, (ws) => ({
      samples: ws.samples.filter((s) => s.id !== deleting.id),
      reviews: ws.reviews.filter((r) => r.sampleId !== deleting.id),
    }));
    toast.success("Sample deleted");
    setDeleting(undefined);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return samples.filter(
      (s) =>
        !q ||
        `${s.name} ${s.type} ${s.colorway} ${s.size} ${s.supplierRequest}`.toLowerCase().includes(q)
    );
  }, [samples, search]);
  const pagination = useClientPagination(filtered);

  const columns = GetSampleColumns({
    reviewsOf: (s) => reviews.filter((r) => r.sampleId === s.id),
    onOpenReview: openReview,
    onAddReview: (s) => {
      reviewMethods.reset({ name: `${s.type} Comment` });
      setReviewFor(s);
    },
    onEdit: openForm,
    onDelete: setDeleting,
    onPatch: patch,
  });

  return (
    <div>
      <SamplesTable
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
        showCreateButton
        createTitle="New Sample"
        setIsModalOpen={() => openForm()}
      />

      <FormProvider {...methods}>
        <SampleFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          articleId={articleId}
          sizeRangeOptions={ranges.map((r) => r.name)}
        />
      </FormProvider>

      <FormProvider {...reviewMethods}>
        <StyleReviewFormModal
          sample={reviewFor}
          onSubmit={onReviewSubmit}
          onCancel={() => setReviewFor(undefined)}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={confirmDelete}
        title="Delete sample?"
        description="The sample and its Data Sheet comments (canvases) will be removed."
      />
    </div>
  );
}
