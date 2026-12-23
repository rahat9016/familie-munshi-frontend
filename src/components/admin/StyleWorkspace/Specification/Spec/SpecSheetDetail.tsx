"use client";

import CommentGrid from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import { readImageFile } from "@/src/components/admin/SizeChart/utils/sizeChartUtils";
import { commentText } from "@/src/components/shared/CellComment/commentColors";
import CommentModal from "@/src/components/shared/CellComment/CommentModal";
import ImagePreviewModal from "@/src/components/shared/ImagePreviewModal/ImagePreviewModal";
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
import { ArrowLeft, ChevronDown, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { WASH_SPEC_ITEMS, WASH_TEST_SECTIONS } from "../../data/mockSpecificationData";
import PdfButtons from "../../shared/PdfButtons";
import PickerModal from "../../shared/PickerModal";
import SectionCard from "../../shared/SectionCard";
import { moveIds, withComment } from "../Bom/utils/bomUtils";
import SpecItemForm from "./Form/SpecItemForm";
import { SpecItemFormType, specItemSchema } from "./Schema";
import { GetSpecItemColumns } from "./TableColumns/SpecItemColumns";
import { CommentTarget, SpecRow } from "./types";
import { buildSpecSheetPdf } from "./utils/specPdf";
import { emptyItem } from "./utils/specUtils";

/** Longest edge kept for spec pictures: sharp enough to zoom in. */
const PICTURE_PX = 1200;

/**
 * One spec data sheet: sections of stitching items or wash tests (PDF p.44–46),
 * as a grid with filters, row drag, cell comments and resizable columns
 * (review of Spec 10.12.26).
 */
export default function SpecSheetDetail({
  articleId,
  sheet,
  onChange,
  onBack,
}: {
  articleId: string;
  sheet: ISpecSheet;
  onChange: (p: Partial<ISpecSheet>) => void;
  onBack: () => void;
}) {
  const wash = sheet.specType === "Wash Test";
  const [pickSections, setPickSections] = useState(false);
  const [specialFor, setSpecialFor] = useState<string>();
  const [fromItemFor, setFromItemFor] = useState<string>();
  const [commenting, setCommenting] = useState<CommentTarget>();
  const [preview, setPreview] = useState<SpecRow>();
  const imageFor = useRef<SpecRow | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const methods = useForm<SpecItemFormType>({ resolver: yupResolver(specItemSchema), defaultValues: { specItem: "", code: "", description: "" } });

  const rows: SpecRow[] = sheet.sections.flatMap((sec) => sec.items.map((i) => ({ ...i, sectionId: sec.id })));
  const setSections = (sections: ISpecSection[]) => onChange({ sections });
  const patchSection = (id: string, items: ISpecItem[]) => setSections(sheet.sections.map((s) => (s.id === id ? { ...s, items } : s)));
  const sectionOf = (row: SpecRow) => sheet.sections.find((s) => s.id === row.sectionId);
  const patchItem = (row: SpecRow, p: Partial<ISpecItem>) => {
    const sec = sectionOf(row);
    if (sec) patchSection(sec.id, sec.items.map((i) => (i.id === row.id ? { ...i, ...p } : i)));
  };
  const strip = (row: SpecRow): ISpecItem => {
    const item: Partial<SpecRow> = { ...row };
    delete item.sectionId;
    return item as ISpecItem;
  };

  const sectionOptions = wash ? WASH_TEST_SECTIONS : ["Stitching Items"];

  const pickImage = (row: SpecRow) => {
    imageFor.current = row;
    fileInput.current?.click();
  };
  const uploadImage = async (file?: File) => {
    const row = imageFor.current;
    if (!file || !row) return;
    try {
      patchItem(row, { image: await readImageFile(file, PICTURE_PX) });
      toast.success("Picture added");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  // Rows dropped on another section's row join that section.
  const move = (ids: string[], targetId: string, after: boolean) => {
    const target = rows.find((r) => r.id === targetId);
    if (!target) return;
    const moved = moveIds(
      rows.map((r) => (ids.includes(r.id) ? { ...r, sectionId: target.sectionId } : r)),
      ids,
      targetId,
      after
    );
    setSections(sheet.sections.map((s) => ({ ...s, items: moved.filter((r) => r.sectionId === s.id).map(strip) })));
  };

  const columns = GetSpecItemColumns(sheet, {
    onPatch: patchItem,
    onPreview: setPreview,
    onPickImage: pickImage,
    onRemoveImage: (r) => patchItem(r, { image: undefined }),
    onReset: (r) => patchItem(r, { ...emptyItem(r.specItem, r.code, r.description), id: r.id, image: r.image, cellComments: r.cellComments }),
    onCopy: (r) => {
      const sec = sectionOf(r);
      if (sec) patchSection(sec.id, [...sec.items, { ...strip(r), id: newLocalId("si"), cellComments: undefined }]);
    },
    onDelete: (r) => {
      const sec = sectionOf(r);
      if (sec) patchSection(sec.id, sec.items.filter((i) => i.id !== r.id));
    },
  });
  const commented = rows.find((r) => r.id === commenting?.id);

  const addButtons = (sec: ISpecSection) => (
    <div className="inline-flex">
      <button type="button" title="Add empty row" aria-label={`Add row to ${sec.name}`} onClick={() => patchSection(sec.id, [...sec.items, emptyItem()])} className="inline-flex h-6 items-center rounded-l border border-light-dark px-1.5 text-secondary hover:border-primary hover:text-primary">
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
        title={sheet.specType === "Wash Test" ? "Wash Test" : "Stitching Chart"}
        actions={
          <div className="flex items-center gap-2">
            <PdfButtons
              build={() => buildSpecSheetPdf(sheet, articleId)}
              fileName={`${sheet.name} - ${articleId}.pdf`}
            />
            <button type="button" onClick={() => setPickSections(true)} className="inline-flex h-11 items-center gap-1 rounded-md bg-sky-600 px-3 text-sm font-semibold text-white hover:bg-sky-700">
              <Plus className="size-4" /> Select Spec Section
            </button>
          </div>
        }
      >
        <input ref={fileInput} type="file" accept="image/*" className="hidden" aria-label="Picture file" onChange={(e) => { void uploadImage(e.target.files?.[0]); e.target.value = ""; }} />
        <CommentGrid
          columns={columns}
          rows={rows}
          frozen={1}
          emptyMessage="No Results Found. To get started use “Select Spec Section” to add a section."
          groups={sheet.sections.map((sec) => ({
            key: sec.id,
            label: sec.name,
            actions: (
              <button type="button" title="Remove section" aria-label={`Remove section ${sec.name}`} onClick={() => setSections(sheet.sections.filter((s) => s.id !== sec.id))} className="text-rose-500 hover:text-rose-700">
                <X className="size-3.5" />
              </button>
            ),
            footer: addButtons(sec),
          }))}
          groupOf={(r) => r.sectionId}
          onMove={move}
          onEditComment={(row, column) => setCommenting({ id: row.id, key: column.key, header: column.header })}
          onResetComment={(row, column) => patchItem(row, { cellComments: withComment(row.cellComments, column.key, null) })}
        />
      </SectionCard>

      {commenting && commented && (
        <CommentModal
          key={`${commenting.id}-${commenting.key}`}
          context={`${commenting.header} · ${commented.specItem || "row"}`}
          initial={commented.cellComments?.[commenting.key]}
          onSave={(c) => {
            patchItem(commented, { cellComments: withComment(commented.cellComments, commenting.key, commentText(c.html) || c.color ? c : null) });
            setCommenting(undefined);
          }}
          onClose={() => setCommenting(undefined)}
        />
      )}

      <ImagePreviewModal
        open={!!preview?.image}
        images={preview?.image ? [{ id: preview.id, url: preview.image }] : []}
        title={preview?.specItem || "Picture"}
        alt={preview?.specItem}
        size="large"
        onClose={() => setPreview(undefined)}
      />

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
