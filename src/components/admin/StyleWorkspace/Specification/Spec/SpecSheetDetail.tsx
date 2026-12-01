"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { readImageFile } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/src/components/ui/dropdown-menu";
import { ISpecItem, ISpecSection, ISpecSheet } from "@/src/types/styleWorkspace";
import { newLocalId } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowLeft, ChevronDown, Copy, ImagePlus, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { WASH_SPEC_ITEMS, WASH_TEST_SECTIONS } from "../../data/mockSpecificationData";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import SpecItemForm from "./Form/SpecItemForm";
import { SpecItemFormType, specItemSchema } from "./Schema";
import { emptyItem, seamTwistingPct, shrinkage } from "./utils/specUtils";

const TH = "border-b border-r border-light-dark px-2 py-2 text-left text-[11px] font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-r border-light-dark/60 p-0.5 text-xs text-secondary";

type WashField = "testResult" | "before" | "after" | "requirement" | "comment" | "compleLength" | "seamTwisting" | "description";

/** One spec data sheet: sections of stitching items or wash tests (PDF p.44–46). */
export default function SpecSheetDetail({ sheet, onChange, onBack }: { sheet: ISpecSheet; onChange: (p: Partial<ISpecSheet>) => void; onBack: () => void }) {
  const wash = sheet.specType === "Wash Test";
  const [pickSections, setPickSections] = useState(false);
  const [specialFor, setSpecialFor] = useState<string>();
  const [fromItemFor, setFromItemFor] = useState<string>();
  const methods = useForm<SpecItemFormType>({ resolver: yupResolver(specItemSchema), defaultValues: { specItem: "", code: "", description: "" } });

  const setSections = (sections: ISpecSection[]) => onChange({ sections });
  const patchSection = (id: string, items: ISpecItem[]) => setSections(sheet.sections.map((s) => (s.id === id ? { ...s, items } : s)));
  const patchItem = (sec: ISpecSection, id: string, p: Partial<ISpecItem>) => patchSection(sec.id, sec.items.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const sectionOptions = wash ? WASH_TEST_SECTIONS : ["Stitching Items"];
  const washCols: { key: WashField; label: string }[] = [
    { key: "testResult", label: "Test Result" },
    { key: "before", label: "Before Process" },
    { key: "after", label: "After Process" },
  ];
  const washCols2: { key: WashField; label: string }[] = [
    { key: "requirement", label: "Shrinkage Requirement" },
    { key: "comment", label: "Comment" },
    { key: "compleLength", label: "Comple length (cm)" },
    { key: "seamTwisting", label: "Seam Twisting" },
  ];
  const colCount = wash ? 12 : 13;

  const uploadImage = async (sec: ISpecSection, item: ISpecItem, file?: File) => {
    if (!file) return;
    try {
      patchItem(sec, item.id, { image: await readImageFile(file, 240) });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const cell = (sec: ISpecSection, item: ISpecItem, key: WashField, numeric = false) => (
    <td key={key} className={TD}>
      <InlineTextCell
        value={item[key]}
        numeric={numeric}
        align={numeric ? "center" : "left"}
        maxLength={numeric ? 10 : 200}
        className="min-w-20 text-xs"
        onCommit={(v) => patchItem(sec, item.id, { [key]: v })}
      />
    </td>
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to spec data sheets" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <div>
          <p className="text-xs uppercase tracking-wide text-secondary-gary">{sheet.specType}</p>
          <h2 className="text-lg font-semibold text-secondary">{sheet.name}</h2>
        </div>
      </div>

      <SectionCard
        actions={
          <button type="button" onClick={() => setPickSections(true)} className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700">
            <Plus className="size-3.5" /> Select Spec Section
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead className="bg-[#E3E8F2]">
              <tr>
                <th className={TH}>Spec Item</th>
                {wash ? (
                  <>
                    {washCols.map((c) => <th key={c.key} className={TH}>{c.label}</th>)}
                    <th className={TH}>Shrinkage</th>
                    {washCols2.map((c) => <th key={c.key} className={TH}>{c.label}</th>)}
                    <th className={TH}>Seam Twisting %</th>
                    <th className={TH}>Description</th>
                  </>
                ) : (
                  <>
                    <th className={TH}>Image</th>
                    {Array.from({ length: 10 }, (_, i) => <th key={i} className={TH}>Stitch Comment {i + 1}</th>)}
                  </>
                )}
                <th className={TH}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sheet.sections.length === 0 && (
                <tr>
                  <td colSpan={colCount} className="p-12 text-center">
                    <p className="text-sm font-semibold text-secondary">No Results Found</p>
                    <p className="text-xs text-secondary-gary">To get started use “Select Spec Section” to add a section.</p>
                  </td>
                </tr>
              )}
              {sheet.sections.map((sec) => [
                <tr key={sec.id} className="bg-light/70">
                  <td colSpan={colCount - 1} className="px-2 py-1.5 text-xs font-semibold text-secondary">
                    {sec.name} ({sec.items.length})
                  </td>
                  <td className="px-2 text-right">
                    <button type="button" title="Remove section" onClick={() => setSections(sheet.sections.filter((s) => s.id !== sec.id))} className="text-rose-500">
                      <X className="size-4" />
                    </button>
                  </td>
                </tr>,
                ...sec.items.map((item) => (
                  <tr key={item.id}>
                    <td className={TD}>
                      <InlineTextCell value={item.specItem} className="min-w-28 text-xs text-primary" onCommit={(specItem) => patchItem(sec, item.id, { specItem })} />
                    </td>
                    {wash ? (
                      <>
                        {washCols.map((c) => cell(sec, item, c.key, c.key !== "testResult"))}
                        <td className={`${TD} px-2 text-right`}>{shrinkage(item)}</td>
                        {washCols2.map((c) => cell(sec, item, c.key, c.key === "compleLength" || c.key === "seamTwisting"))}
                        <td className={`${TD} px-2 text-right`}>{seamTwistingPct(item)}</td>
                        {cell(sec, item, "description")}
                      </>
                    ) : (
                      <>
                        <td className={`${TD} text-center`}>
                          <label className="inline-flex size-9 cursor-pointer items-center justify-center overflow-hidden rounded border border-light-dark bg-light" title="Add picture">
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image} alt="" className="size-full object-cover" />
                            ) : (
                              <ImagePlus className="size-4 text-secondary-gary" />
                            )}
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => void uploadImage(sec, item, e.target.files?.[0])} />
                          </label>
                        </td>
                        {item.comments.map((c, i) => (
                          <td key={i} className={TD}>
                            <InlineTextCell
                              value={c}
                              maxLength={80}
                              className="min-w-24 text-xs"
                              ariaLabel={`Stitch comment ${i + 1}`}
                              onCommit={(v) => patchItem(sec, item.id, { comments: item.comments.map((x, n) => (n === i ? v : x)) })}
                            />
                          </td>
                        ))}
                      </>
                    )}
                    <td className="border-b border-light-dark/60 px-2">
                      <div className="flex gap-1">
                        <button type="button" title="Reset values" onClick={() => patchItem(sec, item.id, { ...emptyItem(item.specItem, item.code, item.description), id: item.id, image: item.image })} className="text-secondary-gary hover:text-primary"><RotateCcw className="size-3.5" /></button>
                        <button type="button" title="Copy" onClick={() => patchSection(sec.id, [...sec.items, { ...item, id: newLocalId("si") }])} className="text-secondary-gary hover:text-primary"><Copy className="size-3.5" /></button>
                        <button type="button" title="Delete" onClick={() => patchSection(sec.id, sec.items.filter((i) => i.id !== item.id))} className="text-rose-500"><Trash2 className="size-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                )),
                <tr key={`${sec.id}-add`}>
                  <td colSpan={colCount} className="px-2 py-1">
                    <div className="inline-flex">
                      <button type="button" title="Add empty row" onClick={() => patchSection(sec.id, [...sec.items, emptyItem()])} className="inline-flex h-6 items-center rounded-l border border-light-dark px-1.5 text-secondary hover:border-primary hover:text-primary">
                        <Plus className="size-3" />
                      </button>
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <button type="button" aria-label="More add options" className="inline-flex h-6 items-center rounded-r border border-l-0 border-light-dark px-1 text-secondary hover:text-primary">
                            <ChevronDown className="size-3" />
                          </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-white">
                          <DropdownMenuItem
                            onSelect={() => {
                              methods.reset({ specItem: "", code: "", description: "" });
                              setSpecialFor(sec.id);
                            }}
                          >
                            New Special
                          </DropdownMenuItem>
                          {wash && <DropdownMenuItem onSelect={() => setFromItemFor(sec.id)}>New from Spec Item</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>,
              ])}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {pickSections && (
        <PickerModal
          open
          title="Select Spec Section"
          rows={sectionOptions}
          rowKey={(s) => s}
          initialSelected={sheet.sections.map((s) => s.name)}
          columns={[
            { header: "Spec Section Definition", render: (s) => s },
            { header: "Description", render: () => "" },
            { header: "Spec Type", render: () => sheet.specType },
            { header: "Active", render: () => <input type="checkbox" checked readOnly aria-label="Active" /> },
          ]}
          onSave={(rows) => {
            const keep = sheet.sections.filter((s) => rows.includes(s.name));
            const added = rows.filter((r) => !keep.some((s) => s.name === r)).map((name) => ({ id: newLocalId("sec"), name, items: [] }));
            setSections([...keep, ...added]);
            setPickSections(false);
          }}
          onClose={() => setPickSections(false)}
        />
      )}

      {fromItemFor && (
        <PickerModal
          open
          title="New from Spec Item"
          rows={WASH_SPEC_ITEMS}
          rowKey={(s) => s}
          columns={[
            { header: "Spec Item", render: (s) => s },
            { header: "Code", render: () => "" },
            { header: "Spec Type", render: () => "Wash Test" },
          ]}
          onSave={(rows) => {
            const sec = sheet.sections.find((s) => s.id === fromItemFor);
            if (sec) patchSection(sec.id, [...sec.items, ...rows.map((r) => emptyItem(r))]);
            setFromItemFor(undefined);
          }}
          onClose={() => setFromItemFor(undefined)}
        />
      )}

      <Dialog open={!!specialFor} onOpenChange={(o) => !o && setSpecialFor(undefined)}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New Special</DialogTitle>
          </DialogHeader>
          <FormProvider {...methods}>
            <SpecItemForm
              specType={sheet.specType}
              onCancel={() => setSpecialFor(undefined)}
              onSubmit={(d, andNew) => {
                const sec = sheet.sections.find((s) => s.id === specialFor);
                if (sec) patchSection(sec.id, [...sec.items, emptyItem(d.specItem.trim(), d.code.trim(), d.description.trim())]);
                toast.success(`"${d.specItem}" added`);
                if (andNew) methods.reset({ specItem: "", code: "", description: "" });
                else setSpecialFor(undefined);
              }}
            />
          </FormProvider>
        </DialogContent>
      </Dialog>
    </div>
  );
}
