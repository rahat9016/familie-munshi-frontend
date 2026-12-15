"use client";

import { useUrlParam, useUrlTab } from "@/src/hooks/useUrlParam";
import { notify } from "@/src/components/layout/dashboardLayout/Notifications/hooks/useNotifications";
import { Button } from "@/src/components/ui/button";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { cn } from "@/src/lib/utils";
import { ISample, SrState } from "@/src/types/styleWorkspace";
import { nowIso } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowRight, ChevronDown, FileText, Home, Loader2, Plus, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useSizeChartStore } from "../../../../SizeChart/hooks/useSizeChartStore";
import Thumb from "../../../../SizeChart/shared/Thumb";
import { ARTICLE_IMAGES } from "../../../data/mockWorkspaceData";
import { useStyleColorways } from "../../../hooks/useStyleColorways";
import { updateWorkspace, useWorkspace } from "../../../hooks/useWorkspaceStore";
import SampleFormModal from "../../../Samples/SampleFormModal";
import { SampleFormType, sampleSchema } from "../../../Samples/Schema";
import { toFormValues as toSampleFormValues, toNewSamples } from "../../../Samples/utils/sampleFormData";
import PickerModal from "../../../shared/PickerModal";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import StatusPill from "../../../shared/StatusPill";
import { downloadPdf } from "../../../utils/pdfUtils";
import { dateTime, shortDate } from "../../../utils/workspaceUtils";
import { SupplierRequestDetailProps } from "../types";
import { buildTechPackPdf } from "../utils/techPackPdf";
import DataPackage from "./DataPackage";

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

/** One supplier request: state flow, Samples, Setup (tech pack) and PDF (PDF p.25–28). */
export default function SupplierRequestDetail({ articleId, sr, samples, dataSheets, onChange, onBack }: SupplierRequestDetailProps) {
  const { quotes, reviews } = useWorkspace(articleId);
  const colorwayOptions = useStyleColorways(articleId);
  const { ranges } = useSizeChartStore();
  const [tab, setTab] = useUrlTab("view", DETAIL_TABS);
  const [showPackage, setShowPackage] = useUrlParam("package", ["packageTab"]);
  const [picking, setPicking] = useState(false);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [reissue, setReissue] = useState(false);
  const [includeProduct, setIncludeProduct] = useState(true);
  const [busy, setBusy] = useState(false);

  const sampleMethods = useForm<SampleFormType>({ resolver: yupResolver(sampleSchema), defaultValues: toSampleFormValues() });
  const attached = samples.filter((s) => sr.sampleIds.includes(s.id));
  const sheets = dataSheets.filter((d) => sr.dataSheetIds.includes(d.id));

  const setState = (state: SrState) => onChange({ state, stateModifiedAt: nowIso() });

  const generate = async (issue: boolean) => {
    setBusy(true);
    try {
      const pdf = await buildTechPackPdf({
        articleId,
        sr,
        samples: attached,
        sheets,
        materials: quotes[0]?.materials ?? [],
        reviews,
      });
      onChange({ pdf, ...(issue ? { state: "ISSUED" as const, stateModifiedAt: nowIso() } : {}) });
      toast.success(issue ? "Supplier request issued — PDF created" : "Data package PDF generated");
      notify({
        title: issue ? "Supplier request issued" : "Data package PDF ready",
        message: `${sr.name} · ${sr.supplier} (style ${articleId})`,
        kind: "success",
        source: "Supplier Request",
        href: `${window.location.pathname}?tab=Supplier%20Request`,
      });
      setReissue(false);
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(false);
    }
  };

  if (showPackage) {
    return <DataPackage articleId={articleId} sr={sr} dataSheets={dataSheets} onChange={onChange} onBack={() => setShowPackage(undefined)} />;
  }

  const addSamples = (picked: ISample[]) => {
    onChange({ sampleIds: [...new Set([...sr.sampleIds, ...picked.map((p) => p.id)])] });
    setPicking(false);
  };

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
        <StepChip label="DRAFT" active={sr.state === "DRAFT"} />
        <button
          type="button"
          title="Re-Issue: create the PDF and issue"
          onClick={() => setReissue(true)}
          className="inline-flex size-7 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-700"
        >
          <RefreshCw className="size-3.5" />
        </button>
        <StepChip label="ISSUED" active={sr.state === "ISSUED"} />
        <button
          type="button"
          title={sr.state === "COMPLETE" ? "Back to draft" : "Next state"}
          onClick={() => setState(sr.state === "DRAFT" ? "ISSUED" : sr.state === "ISSUED" ? "COMPLETE" : "DRAFT")}
          className="inline-flex size-7 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-700"
        >
          <ArrowRight className="size-3.5" />
        </button>
        <StepChip label="COMPLETE" active={sr.state === "COMPLETE"} />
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
                  onClick={() => {
                    sampleMethods.reset({ ...toSampleFormValues(), supplier: sr.supplier });
                    setSampleOpen(true);
                  }}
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[64rem] border-collapse">
                <thead className="bg-[#E3E8F2]">
                  <tr>{["Style", "Sample", "Plan Handover Date", "Color", "Size", "Requested Qty", "Special Instructions", "Type", "Status", "Received Date", "Review Date", "Sample Request Status", "Supplier", "Supplier ID", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {attached.length === 0 && (
                    <tr><td colSpan={15} className="p-8 text-center text-sm text-secondary-gary">No samples on this request. Add one with “New Sample” or “Select Samples”.</td></tr>
                  )}
                  {attached.map((s) => (
                    <tr key={s.id}>
                      <td className={`${TD} text-primary`}>{articleId}</td>
                      <td className={`${TD} max-w-56 text-primary`}>{s.name}</td>
                      <td className={TD}>{shortDate(s.planHandoverDate)}</td>
                      <td className={TD}>{s.colorway}</td>
                      <td className={TD}>{s.size}</td>
                      <td className={TD}>{s.quantity}</td>
                      <td className={TD}>{s.specialInstructions}</td>
                      <td className={TD}>{s.type}</td>
                      <td className={TD}><StatusPill value={s.approvalStatus} /></td>
                      <td className={TD}>{shortDate(s.receivedDate)}</td>
                      <td className={TD}>{shortDate(s.reviewDate)}</td>
                      <td className={TD}><StatusPill value={s.requestStatus} /></td>
                      <td className={`${TD} text-primary`}>{s.supplier}</td>
                      <td className={TD}>{s.supplierId}</td>
                      <td className={`${TD} w-8`}>
                        <button type="button" aria-label="Remove from request" onClick={() => onChange({ sampleIds: sr.sampleIds.filter((x) => x !== s.id) })} className="text-rose-500">
                          <X className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                { label: "SR Recipient", value: sr.recipient },
                { label: "Requester", value: sr.requester },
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
            <div className="overflow-x-auto">
              <table className="w-full min-w-[64rem] border-collapse">
                <thead className="bg-[#E3E8F2]">
                  <tr>{["Style", "Image", "Special Comment", "Category", "Division", "Label", "Season", "Data Package", "Data Sheets", "PDF"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  <tr>
                    <td className={`${TD} text-primary`}>{articleId}</td>
                    <td className={TD}><Thumb src={ARTICLE_IMAGES[0].src} alt="Style" className="size-12" /></td>
                    <td className={TD} />
                    <td className={TD}>T-Shirt</td>
                    <td className={TD}>Men</td>
                    <td className={TD} />
                    <td className={TD}>2027 Main Collection</td>
                    <td className={TD}>
                      <button type="button" onClick={() => setShowPackage("1")} className="text-left text-primary hover:underline">
                        {sr.dataPackageTemplate} - {articleId}: {sr.supplier}
                      </button>
                    </td>
                    <td className={TD}>
                      <table className="w-full">
                        <tbody>
                          {sheets.map((d) => (
                            <tr key={d.id} className="border-b border-light-dark/40 last:border-0">
                              <td className="py-1 pr-2 text-primary">{d.name}</td>
                              <td className="py-1 pr-2">{d.type}</td>
                              <td className="py-1 text-secondary-gary">{d.type === "Style Review" ? "Default - Review (print on ws)" : "Default HQ - print on WS"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                    <td className={TD}>
                      {sr.pdf ? (
                        <button type="button" title={sr.pdf.name} onClick={() => void downloadPdf(sr.pdf!)} className="text-rose-600 hover:text-rose-700">
                          <FileText className="size-5" />
                        </button>
                      ) : (
                        <span className="text-secondary-gary">—</span>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      )}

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
          isOpen={sampleOpen}
          articleId={articleId}
          colorwayOptions={colorwayOptions}
          sizeRangeOptions={ranges.map((r) => r.name)}
          onCancel={() => setSampleOpen(false)}
          onSubmit={(d, andNew) => {
            const created = toNewSamples(d, articleId).map((s) => ({ ...s, supplierRequest: sr.name }));
            updateWorkspace(articleId, (ws) => ({ samples: [...ws.samples, ...created] }));
            onChange({ sampleIds: [...sr.sampleIds, ...created.map((c) => c.id)] });
            toast.success(`${created.length} sample(s) added`);
            if (andNew) sampleMethods.reset({ ...toSampleFormValues(), supplier: sr.supplier });
            else setSampleOpen(false);
          }}
        />
      </FormProvider>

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
                <td className={TD}>{sr.dataPackageTemplate} - {articleId}: {sr.supplier}</td>
                <td className={TD}>{sr.pdf ? <FileText className="size-4 text-rose-600" /> : "—"}</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-secondary-gary">
            Save builds the PDF from {sheets.length} data sheet(s){sr.includeCoverSheet ? " + cover sheet" : ""} and {attached.length} sample(s), then marks the request ISSUED.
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
