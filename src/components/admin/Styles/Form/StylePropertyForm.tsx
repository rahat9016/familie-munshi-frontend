import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import ControlledPaginatedSelectField from "@/src/components/shared/FromController/ControlledPaginatedSelectField";
import { IBranch } from "@/src/types/branch";
import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { monthOptions } from "../Schema/articleSchema";
import {
  propertyCollectionTypeOptions,
  propertyStyleTypeOptions,
  StylePropertyFormValues,
} from "../Schema/stylePropertySchema";
import StyleClassificationField from "./StyleClassificationField";

const getBranchOption = (b: IBranch) => ({ value: b.name, label: b.name });

export default function StylePropertyForm({
  onSubmit,
  onCancel,
}: {
  onSubmit: (data: StylePropertyFormValues) => void;
  onCancel: () => void;
}) {
  const { templates } = useSizeChartStore();
  const suppliers = useSupplierList();
  const { handleSubmit } = useFormContext<StylePropertyFormValues>();

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4 mt-2">
      <div>
        <InputLabel label="Style Type" required className="text-sm font-semibold text-secondary-dark" />
        <ControlledSelectField
          name="styleType"
          options={propertyStyleTypeOptions}
          placeholder="Select style type"
          className="bg-white shadow-none"
        />
      </div>

      <StyleClassificationField />

      <div>
        <InputLabel label="Size Chart Template" className="text-sm font-semibold text-secondary-dark" />
        <ControlledSelectField
          name="sizeChartTemplate"
          options={templates.map((t) => ({ label: t.name, value: t.name }))}
          placeholder="Select size chart template"
          className="bg-white shadow-none"
        />
      </div>

      <div>
        <InputLabel label="Delivery Month" required className="text-sm font-semibold text-secondary-dark" />
        <ControlledSelectField
          name="deliveryMonth"
          options={monthOptions}
          placeholder="Select delivery month"
          className="bg-white shadow-none"
        />
      </div>

      <div>
        <InputLabel label="Collection Type" required className="text-sm font-semibold text-secondary-dark" />
        <ControlledSelectField
          name="collectionType"
          options={propertyCollectionTypeOptions}
          placeholder="Select collection type"
          className="bg-white shadow-none"
        />
      </div>

      <div>
        <InputLabel label="Supplier" className="text-sm font-semibold text-secondary-dark" />
        <ControlledSelectField
          name="supplierId"
          options={suppliers.map((x) => ({ label: x.name, value: x.name }))}
          placeholder="Select supplier"
          className="bg-white shadow-none"
        />
      </div>

      <div>
        <InputLabel label="Assigned Branch" className="text-sm font-semibold text-secondary-dark" />
        <ControlledPaginatedSelectField<IBranch>
          name="assignedBranchName"
          endpoint="/branches"
          queryKey={["branches"]}
          params={{ isActive: true }}
          getOption={getBranchOption}
          placeholder="Select branch"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <ControlledCheckField name="carryOver" label="Carry Over" />
        <ControlledCheckField name="autoProtoSr" label="Auto Proto SR" />
        <ControlledCheckField name="autoSmsSr" label="Auto SMS SR" />
        <ControlledCheckField name="autoFfpSr" label="Auto FFP SR" />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          onClick={onCancel}
          className="text-secondary-foreground bg-transparent hover:bg-transparent border shadow-none cursor-pointer"
        >
          Cancel
        </Button>
        <SubmitButton label="Save" />
      </div>
    </form>
  );
}
