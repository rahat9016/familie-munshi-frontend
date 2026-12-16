"use client";

import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import ChipMultiField from "@/src/components/admin/StyleWorkspace/shared/ChipMultiField";
import { toOptions } from "@/src/components/admin/StyleWorkspace/utils/workspaceUtils";
import { useFormContext } from "react-hook-form";
import { propertyCollectionTypeOptions } from "../../Schema/stylePropertySchema";
import { NewFromStyleFormType } from "../Schema";
import { NewFromStyleFormProps } from "../types";
import {
  AGENTS,
  colorwaysOf,
  COPY_TEMPLATES,
  DATA_SHEETS,
  DELIVERY_MONTHS,
  GENERAL_DATA,
  REVISION_BEHAVIORS,
  STYLE_DATA,
} from "../utils/newFromStyleData";
import CheckListField from "./CheckListField";

const Row = ({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) => (
  <div className="grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-2">
    <InputLabel label={label} required={required} className="mb-0 text-sm" />
    {children}
  </div>
);

/** Second step of "New From Style": what to copy into the new article (PDF p.49–50). */
export default function NewFromStyleForm({ source, onSubmit, onCancel }: NewFromStyleFormProps) {
  const methods = useFormContext<NewFromStyleFormType>();
  const { templates } = useSizeChartStore();
  const suppliers = useSupplierList();
  return (
    <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-3">
      <Row label="Templates" required><ControlledSelectField name="template" options={toOptions(COPY_TEMPLATES)} className="bg-light" /></Row>
      <Row label="From Style"><Input value={source.style} disabled className="h-11 bg-light" /></Row>
      <Row label="Style Type" required><Input value="Apparel" disabled className="h-11 bg-light" /></Row>
      <Row label="Colorways"><ChipMultiField name="colorways" options={colorwaysOf(source)} emptyText="Source style has no active colorways" /></Row>
      <Row label="Size Chart Template">
        <ControlledSelectField name="sizeChartTemplate" options={toOptions(templates.map((t) => t.name))} placeholder="Select template" className="bg-light" />
      </Row>
      <Row label="Delivery Month" required><ControlledSelectField name="deliveryMonth" options={toOptions(DELIVERY_MONTHS)} placeholder="Select month" className="bg-light" /></Row>
      <Row label="Collection Type" required><ControlledSelectField name="collectionType" options={propertyCollectionTypeOptions} className="bg-light" /></Row>
      <Row label="Style Sub Class"><ControlledSelectField name="styleSubClass" options={toOptions(["Basic", "Fashion", "Premium"])} placeholder="Select" className="bg-light" /></Row>
      <div className="grid gap-1 pl-[9.5rem]">
        <ControlledCheckField name="carryOver" label="Carry Over" />
        <ControlledCheckField name="autoProtoSr" label="Auto Proto SR" />
        <ControlledCheckField name="autoSmsSr" label="Auto SMS SR" />
        <ControlledCheckField name="autoFfpSr" label="Auto FFP SR" />
      </div>
      <Row label="Supplier"><ControlledSelectField name="supplier" options={toOptions(suppliers.map((s) => s.name))} className="bg-light" /></Row>
      <Row label="Assigned Agents"><ControlledSelectField name="assignedAgent" options={toOptions(AGENTS)} className="bg-light" /></Row>
      <Row label="Revision Behavior"><ControlledSelectField name="revisionBehavior" options={toOptions(REVISION_BEHAVIORS)} className="bg-light" /></Row>
      <CheckListField name="generalData" label="General Data" options={GENERAL_DATA} defaultOpen />
      <CheckListField name="styleData" label="Style" options={STYLE_DATA} />
      <CheckListField name="dataSheets" label="Data Sheets" options={DATA_SHEETS} />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" className="bg-primary text-white hover:bg-primary/90">Save</Button>
      </div>
    </form>
  );
}
