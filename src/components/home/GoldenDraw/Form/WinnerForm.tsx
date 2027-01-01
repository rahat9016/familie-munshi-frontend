"use client";

import ControlledInputField from "@/src/components/shared/FromController/ControlledInputField";
import { Button } from "@/src/components/ui/button";
import { useFormContext } from "react-hook-form";
import type { WinnerFormType } from "../Schema";
import type { WinnerFormProps } from "../types";

/** Winner's name (guests only; a logged-in customer's name is taken from the account). */
export default function WinnerForm({ onSubmit }: WinnerFormProps) {
  const methods = useFormContext<WinnerFormType>();
  return (
    <form data-testid="winner-form" onSubmit={methods.handleSubmit(onSubmit)} className="space-y-2">
      <p className="text-sm font-semibold text-secondary">Winner · your name</p>
      <ControlledInputField name="name" placeholder="e.g. Alexander Weiß" />
      <Button type="submit" className="h-9 w-full cursor-pointer">
        Get my discount code
      </Button>
    </form>
  );
}
