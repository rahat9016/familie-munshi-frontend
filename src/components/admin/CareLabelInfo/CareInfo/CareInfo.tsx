"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import PreviewThumb from "@/src/components/shared/ImagePreviewModal/PreviewThumb";
import {
  CARE_TYPES,
  careLabelLanguages,
  EXTRA_CARE_LANGUAGES,
  ICareLabel,
} from "@/src/types/careLabel";
import { yupResolver } from "@hookform/resolvers/yup";
import { ChevronDown, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import SectionCard from "../../StyleWorkspace/shared/SectionCard";
import { careLabelActions, useCareLabelStore } from "../hooks/useCareLabelStore";
import CareSymbol from "../shared/CareSymbol";
import CareInfoFormModal from "./CareInfoFormModal";
import { CareInfoFormType, careInfoSchema } from "./Schema";
import { CareInfoFormState } from "./types";
import { toCareLabel, toFormValues } from "./utils/careInfoFormData";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-3 py-1.5 text-xs text-secondary";

/** Care Label Info → Care Info: the care label catalog grouped by type (PDF p.59). */
export default function CareInfoPage() {
  const { labels } = useCareLabelStore();
  const [formState, setFormState] = useState<CareInfoFormState>({ open: false });
  const [deleting, setDeleting] = useState<ICareLabel>();
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const methods = useForm<CareInfoFormType>({ resolver: yupResolver(careInfoSchema), defaultValues: toFormValues() });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return labels.filter(
      (l) =>
        !q ||
        `${l.name} ${l.german} ${l.english} ${l.code} ${Object.values(l.translations ?? {}).join(" ")}`
          .toLowerCase()
          .includes(q)
    );
  }, [labels, search]);

  // German + English always; other languages once any label uses them.
  const extraLanguages = useMemo(
    () =>
      EXTRA_CARE_LANGUAGES.filter((lang) =>
        labels.some((l) => careLabelLanguages(l).includes(lang))
      ),
    [labels]
  );
  const headers = [
    "Care Label",
    "Image",
    "Care Type",
    "Type",
    "Purpose",
    "Code",
    "German",
    "English",
    ...extraLanguages,
    "",
  ];

  const openForm = (item?: ICareLabel) => {
    methods.reset(toFormValues(item));
    setFormState({ open: true, item });
  };

  const onSubmit = (d: CareInfoFormType) => {
    const data = toCareLabel(d);
    if (formState.item) {
      careLabelActions.updateLabel(formState.item.id, data);
      toast.success(`"${data.name}" updated`);
    } else {
      careLabelActions.addLabel(data);
      setOpen((s) => new Set(s).add(data.careType));
      toast.success(`"${data.name}" added to ${data.careType}`);
    }
    setFormState({ open: false });
  };

  const toggle = (t: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n;
    });

  return (
    <SectionCard
      title="Select Care Labels"
      actions={
        <>
          <label className="flex h-9 items-center gap-2 rounded-md border border-light-dark px-2">
            <Search className="size-4 text-secondary-gary" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="w-40 bg-transparent text-sm outline-none" />
          </label>
          <button type="button" onClick={() => openForm()} className="inline-flex h-9 items-center gap-1 rounded-md bg-primary/10 px-3 text-sm font-semibold text-primary hover:bg-primary/20">
            <Plus className="size-4" /> Create New Info
          </button>
        </>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{headers.map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {CARE_TYPES.map((type) => {
              const rows = filtered.filter((l) => l.careType === type);
              const isOpen = open.has(type) || !!search;
              return [
                <tr key={type} className="bg-light/60">
                  <td colSpan={headers.length} className="px-3 py-1.5">
                    <button type="button" onClick={() => toggle(type)} className="flex items-center gap-1 text-xs font-semibold text-secondary">
                      {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />} {type} ({rows.length})
                    </button>
                  </td>
                </tr>,
                ...(isOpen
                  ? rows.map((l) => (
                      <tr key={l.id} className="hover:bg-light/30">
                        <td className="border-b border-light-dark/60 p-1"><InlineTextCell value={l.name} maxLength={80} onCommit={(name) => careLabelActions.updateLabel(l.id, { name })} /></td>
                        <td className={TD}>
                          {l.image ? (
                            <PreviewThumb src={l.image} alt={l.name} title={`Care label · ${l.name}`} className="size-10" />
                          ) : l.purpose === "Icon" ? (
                            <CareSymbol careType={l.careType} symbol={l.symbol} className="size-9" />
                          ) : null}
                        </td>
                        <td className={TD}>{l.careType}</td>
                        <td className={TD}>Care Label</td>
                        <td className={TD}>{l.purpose}</td>
                        <td className={TD}>{l.code}</td>
                        <td className="border-b border-light-dark/60 p-1"><InlineTextCell value={l.german} maxLength={120} placeholder="German" onCommit={(german) => careLabelActions.updateLabel(l.id, { german })} /></td>
                        <td className="border-b border-light-dark/60 p-1"><InlineTextCell value={l.english} maxLength={120} placeholder="English" onCommit={(english) => careLabelActions.updateLabel(l.id, { english })} /></td>
                        {extraLanguages.map((lang) => (
                          <td key={lang} className="border-b border-light-dark/60 p-1">
                            {careLabelLanguages(l).includes(lang) ? (
                              <InlineTextCell
                                value={l.translations?.[lang] ?? ""}
                                maxLength={120}
                                placeholder={lang}
                                onCommit={(text) =>
                                  careLabelActions.updateLabel(l.id, {
                                    translations: { ...l.translations, [lang]: text },
                                  })
                                }
                              />
                            ) : (
                              <span className="block px-2 text-xs text-secondary-gary/50" title={`${lang} not selected for this label`}>—</span>
                            )}
                          </td>
                        ))}
                        <td className={TD}>
                          <div className="flex gap-1">
                            <button type="button" title="Edit" onClick={() => openForm(l)} className="text-secondary-gary hover:text-primary"><Pencil className="size-3.5" /></button>
                            <button type="button" title="Delete" onClick={() => setDeleting(l)} className="text-secondary-gary hover:text-rose-500"><Trash2 className="size-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    ))
                  : []),
              ];
            })}
          </tbody>
        </table>
      </div>
      <p className="border-t border-light-dark px-4 py-2 text-xs text-secondary-gary">
        Displaying {CARE_TYPES.length} groups containing {filtered.length} results
      </p>

      <FormProvider {...methods}>
        <CareInfoFormModal isOpen={formState.open} isEdit={!!formState.item} onSubmit={onSubmit} onCancel={() => setFormState({ open: false })} />
      </FormProvider>
      <DeleteConfirmDialog
        isOpen={!!deleting}
        onClose={() => setDeleting(undefined)}
        onConfirm={() => {
          if (deleting) careLabelActions.deleteLabel(deleting.id);
          setDeleting(undefined);
        }}
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="BOMs that use this care label will no longer show it."
      />
    </SectionCard>
  );
}
