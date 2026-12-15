"use client";

import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import RearrangeMenu from "@/src/components/admin/Materials/MaterialGrid/RearrangeMenu";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { ICellComment } from "@/src/types/common/cellComment";
import { ISample, IStyleReview } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { SELECTED_SIZES } from "../data/mockWorkspaceData";
import { useStyleColorways } from "../hooks/useStyleColorways";
import { updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams, canvasRoute } from "../utils/workspaceUtils";
import SampleFormModal from "./SampleFormModal";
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
  const colorwayOptions = useStyleColorways(articleId);
  const [formState, setFormState] = useState<SampleFormState>({ open: false });
  const [deleting, setDeleting] = useState<ISample>();
  const [reviewFor, setReviewFor] = useState<ISample>();
  const [commenting, setCommenting] = useState<{
    id: string;
    key: string;
    header: string;
  }>();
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

  const move = (ids: string[], targetId: string, after: boolean) =>
    updateWorkspace(articleId, (ws) => {
      const moving = ws.samples.filter((s) => ids.includes(s.id));
      const rest = ws.samples.filter((s) => !ids.includes(s.id));
      const at = rest.findIndex((s) => s.id === targetId) + (after ? 1 : 0);
      return { samples: [...rest.slice(0, at), ...moving, ...rest.slice(at)] };
    });

  const setComment = (id: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => ({
      samples: ws.samples.map((s) => {
        if (s.id !== id) return s;
        const cellComments = { ...s.cellComments };
        if (comment) cellComments[key] = comment;
        else delete cellComments[key];
        return { ...s, cellComments };
      }),
    }));

  const allColumns = GetSampleColumns({
    colorwayOptions,
    sizeOptions: SELECTED_SIZES,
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

  // "Actions" always stays last; every other column can be moved.
  const movable = allColumns.filter((c) => c.key !== "actions");
  const layout = useColumnOrder("samples", movable.map((c) => c.key));
  const columns = [...layout.order, "actions"].flatMap((key) =>
    allColumns.filter((c) => c.key === key)
  );
  const commented = samples.find((s) => s.id === commenting?.id);

  return (
    <div>
      {/* clip, not hidden: hidden would trap the sticky scroll arrows */}
      <section className="overflow-clip rounded-lg border border-light-dark bg-white">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-light-dark px-4 py-3">
          <h2 className="text-base font-semibold text-secondary">Samples</h2>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex h-11 w-72 max-w-full items-center gap-2 rounded-md border border-light-dark px-3">
              <Search className="size-4 text-secondary-gary" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sample, type, colorway…"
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
              onClick={() => openForm()}
              className="h-11 gap-1.5 bg-primary text-white hover:bg-primary/90"
            >
              <Plus className="size-4" /> New Sample
            </Button>
          </div>
        </header>
        <CommentGrid
          columns={columns}
          rows={filtered}
          emptyMessage="No samples found"
          onMove={search.trim() ? undefined : move}
          onColumnMove={layout.move}
          onEditComment={(row, column) =>
            setCommenting({ id: row.id, key: column.key, header: column.header })
          }
          onResetComment={(row, column) => setComment(row.id, column.key, null)}
        />
      </section>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.name}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            setComment(
              commenting.id,
              commenting.key,
              commentText(c.html) || c.color ? c : null
            );
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <FormProvider {...methods}>
        <SampleFormModal
          isOpen={formState.open}
          isEdit={!!formState.item}
          onSubmit={onSubmit}
          onCancel={closeForm}
          articleId={articleId}
          colorwayOptions={colorwayOptions}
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
