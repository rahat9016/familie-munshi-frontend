"use client";

import { useCareLabelStore } from "@/src/components/admin/CareLabelInfo/hooks/useCareLabelStore";
import { usePlaybookStore } from "@/src/components/admin/DevelopmentPlaybook/hooks/usePlaybookStore";
import { useMaterials } from "@/src/components/admin/Materials/hooks/useMaterials";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { useColumnOrder } from "@/src/components/admin/shared/CommentGrid/useColumnOrder";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { useUrlParam, useUrlTab } from "@/src/hooks/useUrlParam";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import { ICellComment } from "@/src/types/common/cellComment";
import { ISample, SrState } from "@/src/types/styleWorkspace";
import { nowIso, patchById } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowRight, ChevronDown, FileText, Home, Loader2, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useStyleColorways } from "../../../hooks/useStyleColorways";
import { useStylePictures } from "../../../hooks/useStylePictures";
import { useStyleProperties } from "../../../hooks/useStyleProperties";
import { useStyleRouteNames } from "../../../hooks/useStyleRouteNames";
import { useStyleSizeSetup } from "../../../hooks/useStyleSizeSetup";
import { updateWorkspace, useWorkspace } from "../../../hooks/useWorkspaceStore";
import SampleFormModal from "../../../Samples/SampleFormModal";
import { SampleFormType, sampleSchema } from "../../../Samples/Schema";
import { SampleFormState } from "../../../Samples/types";
import { toFormValues as toSampleFormValues, toNewSamples, toSamplePatch } from "../../../Samples/utils/sampleFormData";
import PickerModal from "../../../shared/PickerModal";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import StatusPill from "../../../shared/StatusPill";
import StoredPdfViewer from "../../../shared/StoredPdfViewer";
import StyleScheduleView from "../../../shared/StyleScheduleView";
import { dateTime, shortDate } from "../../../utils/workspaceUtils";
import { GridCommentTarget, SupplierRequestDetailProps } from "../types";
import { issuedPatch, sheetsOf, srStateOf } from "../utils/supplierRequestFormData";
import { buildTechPackPdf, techPackColorways } from "../utils/techPackPdf";
import DataPackage from "./DataPackage";
import { GetRequestSampleColumns } from "./TableColumns/RequestSampleColumns";
import { GetTechPackColumns } from "./TableColumns/TechPackColumns";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary align-top";

const StepChip = ({ label, active }: { label: SrState; active: boolean }) => (
  <span
    className={cn(
      "rounded-full border px-4 py-1 text-xs font-bold",
      active
        ? label === "DRAFT"
          ? "border-amber-300 bg-amber-100 text-amber-700"
          : label === "ISSUED"
            ? "border-sky-300 bg-sky-100 text-sky-700"
            : "border-emerald-300 bg-emerald-100 text-emerald-700"
        : "border-light-dark bg-white text-secondary-gary"
    )}
  >
    {label}
  </span>
);

const DETAIL_TABS = ["Samples", "Setup"] as const;

/** One supplier request: state flow, Samples, Setup (tech pack) and PDF (PDF p.25–28, review 28.12.2026). */
export default function SupplierRequestDetail({ articleId, route, sr, samples, dataSheets, onChange, onBack }: SupplierRequestDetailProps) {
  const ws = useWorkspace(articleId);
  const { promoteStatus } = ws;
  const colorwayOptions = useStyleColorways(articleId);
  const { main, pictures } = useStylePictures(articleId);
  const { sizes, range } = useStyleSizeSetup(articleId);
  const { labels: careLabels } = useCareLabelStore();
  const { ranges } = useSizeChartStore();
  const { materials } = useMaterials();
  const colorItems = useAppSelector((s) => s.colorway.items);
  const names = useStyleRouteNames(route);
  const { p } = useStyleProperties(articleId);
  const { schedules } = usePlaybookStore();
  const factories = useSupplierList();
  const [tab, setTab] = useUrlTab("view", DETAIL_TABS);
  const [showPackage, setShowPackage] = useUrlParam("package", ["packageTab"]);
  const [picking, setPicking] = useState(false);
  const [sampleForm, setSampleForm] = useState<SampleFormState>({ open: false });
  const [deletingSample, setDeletingSample] = useState<ISample>();
  const [commenting, setCommenting] = useState<GridCommentTarget & { grid: "samples" | "techPack" }>();
  const [viewingPdf, setViewingPdf] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [reissue, setReissue] = useState(false);
  const [includeProduct, setIncludeProduct] = useState(true);
  const [busy, setBusy] = useState(false);

  const sampleMethods = useForm<SampleFormType>({ resolver: yupResolver(sampleSchema), defaultValues: toSampleFormValues() });
  const attached = sr.sampleIds.flatMap((id) => samples.filter((s) => s.id === id));
  const requested = attached.filter((s) => s.requestStatus === "Requested");
  const sheets = sheetsOf(sr, dataSheets);
  const state = srStateOf(sr, promoteStatus);
  const schedule = schedules.find((s) => s.name === p.timeSchedule);
  const packageName = `${sr.dataPackageTemplate} - ${articleId}: ${sr.supplier}`;
  const codeOf = (name: string) => factories.find((f) => f.name === name)?.code;

  const setState = (next: SrState) => onChange({ state: next, stateModifiedAt: nowIso() });

  // Generating or issuing the PDF makes the request ISSUED.
  const generate = async (issue: boolean) => {
    setBusy(true);
    try {
      const colorLibrary = Object.values(colorItems);
      const pdf = await buildTechPackPdf({
        articleId,
        sr,
        samples: requested,
        sheets,
        promoteStatus,
        // Same as the Properties page: unchanged boxes follow the style's folder.
        p: {
          ...p,
          collection: p.collection || names.seasonName,
          department: p.department || names.deptName,
          category: p.category || names.categoryName,
        },
        schedule,
        sizeRange: range,
        sizes,
        colorways: techPackColorways(colorLibrary, articleId, colorwayOptions),
        pictures,
        mainPicture: pictures.find((x) => x.src === main),
        ws,
        ranges,
        careLabels,
        colorLibrary,
        materials,
        madeIn: (factories.find((f) => f.name === p.supplier) ?? factories.find((f) => f.name === sr.supplier))?.country ?? "",
      });
      onChange({ pdf, ...issuedPatch(promoteStatus) });
      toast.success(issue ? "Supplier request issued — PDF created" : "Data package PDF generated — request issued");
      setReissue(false);
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(false);
    }
  };

  const patchSample = (sample: ISample, change: Partial<ISample>) =>
    updateWorkspace(articleId, (ws) => ({ samples: patchById(ws.samples, sample.id, change) }));

  const setSampleComment = (id: string, key: string, comment: ICellComment | null) =>
    updateWorkspace(articleId, (ws) => ({
      samples: ws.samples.map((s) => {
        if (s.id !== id) return s;
        const cellComments = { ...s.cellComments };
        if (comment) cellComments[key] = comment;
        else delete cellComments[key];
        return { ...s, cellComments };
      }),
    }));

  const setTechPackComment = (key: string, comment: ICellComment | null) => {
    const techPackComments = { ...sr.techPackComments };
    if (comment) techPackComments[key] = comment;
    else delete techPackComments[key];
    onChange({ techPackComments });
  };

  const moveSamples = (ids: string[], targetId: string, after: boolean) => {
    const rest = sr.sampleIds.filter((id) => !ids.includes(id));
    const at = rest.indexOf(targetId) + (after ? 1 : 0);
    onChange({ sampleIds: [...rest.slice(0, at), ...sr.sampleIds.filter((id) => ids.includes(id)), ...rest.slice(at)] });
  };

  const openSampleForm = (item?: ISample) => {
    sampleMethods.reset(toSampleFormValues(item, p.supplier || sr.supplier));
    setSampleForm({ open: true, item });
  };

  const sampleColumnsAll = GetRequestSampleColumns({
    articleId,
    promoteStatus,
    colorwayOptions,
    sizeOptions: sizes,
    onPatch: patchSample,
    onEdit: openSampleForm,
    onDelete: setDeletingSample,
  });
  const sampleMovable = sampleColumnsAll.filter((c) => c.key !== "actions");
  const sampleLayout = useColumnOrder("sr-samples", sampleMovable.map((c) => c.key));
  const sampleColumns = [...sampleLayout.order, "actions"].flatMap((key) => sampleColumnsAll.filter((c) => c.key === key));

  const techPackColumnsAll = GetTechPackColumns({
    articleId,
    image: main,
    specialComment: sr.specialComment ?? "",
    category: "T-Shirt",
    division: "Men",
    timeSchedule: p.timeSchedule,
    packageName,
    sheets,
    pdf: sr.pdf,
    onSpecialComment: (value) => onChange({ specialComment: value }),
    onOpenSchedule: schedule ? () => setScheduleOpen(true) : undefined,
    onOpenPackage: () => setShowPackage("1"),
    onOpenPdf: () => setViewingPdf(true),
  });
  const techPackLayout = useColumnOrder("sr-tech-pack", techPackColumnsAll.map((c) => c.key));
  const techPackColumns = techPackLayout.order.flatMap((key) => techPackColumnsAll.filter((c) => c.key === key));

  if (showPackage) {
    return <DataPackage articleId={articleId} sr={sr} dataSheets={dataSheets} onChange={onChange} onBack={() => setShowPackage(undefined)} />;
  }

  if (scheduleOpen && schedule) {
    return (
      <StyleScheduleView
        articleId={articleId}
        schedule={schedule}
        overrides={p.scheduleDates ?? {}}
        backLabel={`${sr.name} setup`}
        onBack={() => setScheduleOpen(false)}
      />
    );
  }

  const addSamples = (picked: ISample[]) => {
    onChange({ sampleIds: [...new Set([...sr.sampleIds, ...picked.map((s) => s.id)])] });
    setPicking(false);
  };

  const commentedSample = commenting?.grid === "samples" ? samples.find((s) => s.id === commenting.id) : undefined;
  const commentInitial = commenting?.grid === "techPack" ? sr.techPackComments?.[commenting.key] : commentedSample?.cellComments?.[commenting?.key ?? ""];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-secondary-gary">
        <button type="button" onClick={onBack} aria-label="Back to supplier requests" className="hover:text-primary">
          <Home className="size-4" />
        </button>
        <span>›</span>
        <span className="font-semibold text-secondary">{sr.name}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StepChip label="DRAFT" active={state === "DRAFT"} />
        <button
          type="button"
          title="Re-Issue: create the PDF and issue"
          onClick={() => setReissue(true)}
          className="inline-flex size-7 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-700"
        >
          <RefreshCw className="size-3.5" />
        </button>
        <StepChip label="ISSUED" active={state === "ISSUED"} />
        <button
          type="button"
          title={state === "COMPLETE" ? "Back to draft" : "Next state"}
          onClick={() => setState(state === "DRAFT" ? "ISSUED" : state === "ISSUED" ? "COMPLETE" : "DRAFT")}
          className="inline-flex size-7 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-700"
        >
          <ArrowRight className="size-3.5" />
        </button>
        <StepChip label="COMPLETE" active={state === "COMPLETE"} />
        <span className="ml-2 text-xs text-secondary-gary">State modified on {dateTime(sr.stateModifiedAt)}</span>
      </div>

      <div className="flex gap-4 border-b border-light-dark">
        {DETAIL_TABS.map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)} className={cn("-mb-px border-b-2 px-2 py-2 text-sm font-semibold", tab === t ? "border-sky-600 text-sky-700" : "border-transparent text-secondary-gary")}>
            {t}
          </button>
        ))}
      </div>

      {tab === "Samples" ? (
        <>
          <SectionCard title="Properties" bodyClassName="p-4">
            <InfoGrid cols={2} rows={[{ label: "Supplier Request", value: sr.name }, { label: "Data Package Template", value: sr.dataPackageTemplate }]} />
          </SectionCard>
          <SectionCard
            title="Samples"
            actions={
              <div className="flex">
                <button
                  type="button"
                  onClick={() => openSampleForm()}
                  className="inline-flex h-8 items-center gap-1 rounded-l-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700"
                >
                  <Plus className="size-3.5" /> New Sample
                </button>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label="More sample options" className="inline-flex h-8 items-center rounded-r-md border-l border-white/30 bg-sky-600 px-1.5 text-white hover:bg-sky-700">
                      <ChevronDown className="size-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-white">
                    <DropdownMenuItem onSelect={() => setPicking(true)}>Select Samples</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            }
          >
            <CommentGrid
              columns={sampleColumns}
              rows={attached}
              emptyMessage="No samples on this request. Add one with “New Sample” or “Select Samples”."
              onMove={moveSamples}
              onColumnMove={sampleLayout.move}
              onEditComment={(row, column) => setCommenting({ grid: "samples", id: row.id, key: column.key, header: column.header })}
              onResetComment={(row, column) => setSampleComment(row.id, column.key, null)}
            />
          </SectionCard>
        </>
      ) : (
        <>
          <SectionCard title="Properties" bodyClassName="p-4">
            <InfoGrid
              cols={2}
              rows={[
                { label: "Supplier Request Template", value: sr.template },
                { label: "SR Type", value: sr.srType },
                { label: "Data Package Template", value: sr.dataPackageTemplate },
                { label: "Suppliers", value: sr.supplier },
              ]}
            />
          </SectionCard>
          <SectionCard
            title="Tech Pack"
            actions={
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button type="button" size="sm" variant="outline" disabled={busy}>
                    {busy && <Loader2 className="size-3.5 animate-spin" />} Actions <ChevronDown className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-white">
                  <DropdownMenuItem onSelect={() => void generate(false)}>Generate Data Package Pdf</DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      onChange({ pdf: null });
                      toast.info("PDF removed from the data package");
                    }}
                  >
                    Mass Reset from Data Package Template
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          >
            <CommentGrid
              columns={techPackColumns}
              rows={[{ id: sr.id, cellComments: sr.techPackComments }]}
              onColumnMove={techPackLayout.move}
              onEditComment={(row, column) => setCommenting({ grid: "techPack", id: row.id, key: column.key, header: column.header })}
              onResetComment={(_, column) => setTechPackComment(column.key, null)}
            />
          </SectionCard>
        </>
      )}

      {commenting && (commenting.grid === "techPack" || commentedSample) && (
        <CommentModal
          key={`${commenting.grid}-${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commentedSample?.name ?? `${articleId} tech pack`}`}
          initial={commentInitial}
          onSave={(c) => {
            const value = commentText(c.html) || c.color ? c : null;
            if (commenting.grid === "techPack") setTechPackComment(commenting.key, value);
            else setSampleComment(commenting.id, commenting.key, value);
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      {viewingPdf && sr.pdf && <StoredPdfViewer pdf={sr.pdf} backLabel="Setup" onBack={() => setViewingPdf(false)} />}

      {picking && (
        <PickerModal
          open
          title="Select Samples"
          rows={samples.filter((s) => !sr.sampleIds.includes(s.id))}
          rowKey={(s) => s.id}
          searchText={(s) => `${s.name} ${s.type} ${s.colorway}`}
          columns={[
            { header: "Style", render: () => articleId },
            { header: "Sample", render: (s) => s.name },
            { header: "Colorway", render: (s) => s.colorway },
            { header: "Size", render: (s) => s.size },
            { header: "Type", render: (s) => s.type },
            { header: "Status", render: (s) => <StatusPill value={s.requestStatus} /> },
            { header: "Received Date", render: (s) => shortDate(s.receivedDate) },
            { header: "Review Date", render: (s) => shortDate(s.reviewDate) },
          ]}
          onSave={addSamples}
          onClose={() => setPicking(false)}
        />
      )}

      <FormProvider {...sampleMethods}>
        <SampleFormModal
          isOpen={sampleForm.open}
          isEdit={!!sampleForm.item}
          articleId={articleId}
          colorwayOptions={colorwayOptions}
          sizeOptions={sizes}
          supplierOptions={factories.map((f) => f.name)}
          onCancel={() => setSampleForm({ open: false })}
          onSubmit={(d, andNew) => {
            const editing = sampleForm.item;
            if (editing) {
              patchSample(editing, toSamplePatch(d, articleId, editing, codeOf(d.supplier)));
              toast.success("Sample updated");
              setSampleForm({ open: false });
              return;
            }
            const created = toNewSamples(d, articleId, codeOf(d.supplier)).map((s) => ({ ...s, supplierRequest: sr.name }));
            updateWorkspace(articleId, (ws) => ({ samples: [...ws.samples, ...created] }));
            onChange({ sampleIds: [...sr.sampleIds, ...created.map((c) => c.id)] });
            toast.success(`${created.length} sample(s) added`);
            if (andNew) sampleMethods.reset(toSampleFormValues(undefined, p.supplier || sr.supplier));
            else setSampleForm({ open: false });
          }}
        />
      </FormProvider>

      <DeleteConfirmDialog
        isOpen={!!deletingSample}
        onClose={() => setDeletingSample(undefined)}
        onConfirm={() => {
          const gone = deletingSample;
          if (gone) {
            updateWorkspace(articleId, (ws) => ({
              samples: ws.samples.filter((s) => s.id !== gone.id),
              reviews: ws.reviews.filter((r) => r.sampleId !== gone.id),
              supplierRequests: ws.supplierRequests.map((r) => ({ ...r, sampleIds: r.sampleIds.filter((id) => id !== gone.id) })),
            }));
            toast.success("Sample deleted");
          }
          setDeletingSample(undefined);
        }}
        title="Delete sample?"
        description="The sample is removed from this request, the Samples tab and every other request, with its Data Sheet comments."
      />

      <Dialog open={reissue} onOpenChange={(o) => !busy && setReissue(o)}>
        <DialogContent className="bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Re-Issue</DialogTitle>
          </DialogHeader>
          <table className="w-full border-collapse text-sm">
            <thead className="bg-[#E3E8F2]">
              <tr>
                <th className={TH}><Checkbox checked={includeProduct} onCheckedChange={(c) => setIncludeProduct(c === true)} aria-label="Select all" /></th>
                <th className={TH}>Product on SR</th>
                <th className={TH}>Code</th>
                <th className={TH}>Data Package</th>
                <th className={TH}>PDF</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={TD}><Checkbox checked={includeProduct} onCheckedChange={(c) => setIncludeProduct(c === true)} aria-label={`Include ${articleId}`} /></td>
                <td className={TD}>{articleId}</td>
                <td className={TD}>{articleId}</td>
                <td className={TD}>{packageName}</td>
                <td className={TD}>{sr.pdf ? <FileText className="size-4 text-rose-600" /> : "—"}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-secondary-gary">
            Save builds the PDF from {sheets.length} data sheet(s){sr.includeCoverSheet ? " + cover sheet" : ""} and {requested.length} requested sample(s), then marks the request ISSUED.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReissue(false)} disabled={busy}>Cancel</Button>
            <Button type="button" disabled={!includeProduct || busy} onClick={() => void generate(true)} className="bg-sky-600 text-white hover:bg-sky-700">
              {busy && <Loader2 className="size-4 animate-spin" />} Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
