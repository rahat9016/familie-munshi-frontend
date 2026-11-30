import ErrorMessage from "@/src/components/shared/Errors/ErrorMessage";
import { ControlledCheckField } from "@/src/components/shared/FromController/ControlledCheckField";
import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import ControlledTextareaField from "@/src/components/shared/FromController/ControlledTextareaField";
import InputLabel from "@/src/components/shared/InputLabel";
import SubmitButton from "@/src/components/shared/SubmitButton";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import { ColorwayFormType } from "../Schema";
import { ColorwayFormProps } from "../types";
import { toStandardOptions } from "../utils/colorwayFormData";
import ColorwayHexField from "./ColorwayHexField";
import ColorwayImagesField from "./ColorwayImagesField";

const FLAGS: { name: keyof ColorwayFormType; label: string }[] = [
  { name: "active", label: "Active" },
  { name: "inTheme", label: "In Theme" },
  { name: "sustainabilityLabel", label: "Sustainability Label" },
  { name: "planSms", label: "Plan SMS" },
  { name: "plan3dSms", label: "Plan 3D SMS" },
  { name: "actualSms", label: "Actual SMS" },
];

export default function ColorwayForm({
  onSubmit,
  onCancel,
  isEditMode = false,
  error,
  isPending = false,
  currentStandard,
  images,
}: ColorwayFormProps) {
  const methods = useFormContext<ColorwayFormType>();

  const nameFields = (
    <>
      <div>
        <InputLabel label="Color Marketing Name" required />
        <ControlledInputField
          className="bg-light"
          name="marketingName"
          placeholder="e.g. Midnight Navy"
        />
      </div>

      <div>
        <InputLabel label="Colorway" required />
        <ControlledInputField
          className="bg-light"
          name="name"
          placeholder="e.g. Navy/White"
        />
      </div>
    </>
  );

  return (
    <form
      onSubmit={methods.handleSubmit(onSubmit)}
      className="w-full space-y-4 mt-2"
    >
      {isEditMode ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[16rem_1fr]">
          {images && <ColorwayImagesField {...images} />}

          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {nameFields}

              <div>
                <InputLabel label="Color Specification" />
                <ControlledInputField
                  className="bg-light"
                  name="colorSpecification"
                  placeholder="e.g. Solid dyed"
                />
              </div>

              <div>
                <InputLabel label="Color Standard" />
                <ControlledSelectField
                  className="bg-light"
                  name="colorStandard"
                  placeholder="Select standard"
                  options={toStandardOptions(currentStandard)}
                />
              </div>

              <div>
                <InputLabel label="Color Reference" />
                <ControlledInputField
                  className="bg-light"
                  name="colorReference"
                  placeholder="e.g. 19-4052 TCX"
                />
              </div>

              <div>
                <InputLabel label="Color Hex" />
                <ColorwayHexField />
              </div>
            </div>

            <div>
              <InputLabel label="Description" />
              <ControlledTextareaField
                className="h-24 bg-light"
                name="description"
                placeholder="Description"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-md border border-light-dark p-3 sm:grid-cols-3">
              {FLAGS.map((flag) => (
                <ControlledCheckField
                  key={flag.name}
                  name={flag.name}
                  label={flag.label}
                />
              ))}
            </div>
          </div>
        </div>
      ) : (
        nameFields
      )}

      <ErrorMessage error={error} />

      <div className="flex items-center justify-end gap-4 pt-2">
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="text-secondary-foreground bg-transparent hover:bg-transparent border shadow-none cursor-pointer"
        >
          Cancel
        </Button>
        <SubmitButton
          label={isEditMode ? "Update" : "Save"}
          isLoading={isPending}
        />
      </div>
    </form>
  );
}
