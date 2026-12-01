"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { yupResolver } from "@hookform/resolvers/yup";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import SectionCard from "../../StyleWorkspace/shared/SectionCard";
import { careLabelActions, useCareLabelStore } from "../hooks/useCareLabelStore";
import GeneralInfoForm from "./Form/GeneralInfoForm";
import { GeneralInfoFormType, generalInfoSchema } from "./Schema";
import { DEFAULT_INFO_TYPES, toFormValues, toGeneralInfo } from "./utils/generalInfoFormData";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-3 py-1.5 text-xs text-secondary";

/** Care Label Info → General Info: reusable label texts (origin, address …) (PDF p.59–60). */
export default function GeneralInfoPage() {
  const { general } = useCareLabelStore();
  const [open, setOpen] = useState(false);
  const methods = useForm<GeneralInfoFormType>({ resolver: yupResolver(generalInfoSchema), defaultValues: toFormValues() });
  const types = [...new Set([...DEFAULT_INFO_TYPES, ...general.map((g) => g.infoType)])];

  return (
    <SectionCard
      title="Select General Info"
      actions={
        <button
          type="button"
          onClick={() => {
            methods.reset(toFormValues());
            setOpen(true);
          }}
          className="inline-flex h-9 items-center gap-1 rounded-md bg-primary/10 px-3 text-sm font-semibold text-primary hover:bg-primary/20"
        >
          <Plus className="size-4" /> Create New Info
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["General", "Info Type", "Type", "Purpose", "Code", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {general.length === 0 && <tr><td colSpan={6} className="p-10 text-center text-sm text-secondary-gary">No general info yet.</td></tr>}
            {general.map((g) => (
              <tr key={g.id}>
                <td className="border-b border-light-dark/60 p-1"><InlineTextCell value={g.name} maxLength={160} onCommit={(name) => careLabelActions.updateGeneral(g.id, { name })} /></td>
                <td className={TD}>{g.infoType}</td>
                <td className={TD}>General Info</td>
                <td className={TD}>{g.purpose}</td>
                <td className={TD}>{g.code}</td>
                <td className={TD}>
                  <button type="button" title="Delete" onClick={() => careLabelActions.deleteGeneral(g.id)} className="text-secondary-gary hover:text-rose-500">
                    <Trash2 className="size-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New General Info</DialogTitle>
          </DialogHeader>
          <FormProvider {...methods}>
            <GeneralInfoForm
              typeSuggestions={types}
              onCancel={() => setOpen(false)}
              onSubmit={(d) => {
                careLabelActions.addGeneral(toGeneralInfo(d));
                toast.success("General info added");
                setOpen(false);
              }}
            />
          </FormProvider>
        </DialogContent>
      </Dialog>
    </SectionCard>
  );
}
