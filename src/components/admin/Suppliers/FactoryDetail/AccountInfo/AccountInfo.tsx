"use client";

import { cn } from "@/src/lib/utils";
import { nowIso } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { format } from "date-fns";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { supplierActions } from "../../hooks/useSupplierList";
import AccountInfoForm from "./Form/AccountInfoForm";
import { AccountInfoFormType, accountInfoSchema } from "./Schema";
import { AccountInfoProps } from "./types";
import { toAccountPayload, toFormValues } from "./utils/accountInfoFormData";

/**
 * Factory → Properties → Account Information: bank details under Commercial
 * terms. Edit → Save; a saved box turns light green.
 */
export default function AccountInfo({ supplier, savedBy }: AccountInfoProps) {
  const account = supplier.accountInfo;
  const [editing, setEditing] = useState(false);
  const methods = useForm<AccountInfoFormType>({
    resolver: yupResolver(accountInfoSchema),
    defaultValues: toFormValues(account),
  });

  const onSubmit = (data: AccountInfoFormType) => {
    const saved = toAccountPayload(data, savedBy, nowIso());
    supplierActions.update(supplier.id, { accountInfo: saved });
    methods.reset(toFormValues(saved));
    setEditing(false);
    toast.success("Account information saved");
  };

  const cancel = () => {
    methods.reset(toFormValues(account));
    setEditing(false);
  };

  const saved = !!account?.savedAt && !editing;

  return (
    <section
      aria-label="Account Information"
      className={cn(
        "overflow-hidden rounded-lg border transition-colors",
        saved ? "border-emerald-300 bg-emerald-50" : editing ? "border-primary/60 bg-white" : "border-light-dark bg-white"
      )}
    >
      <header className="flex items-center justify-between gap-2 border-b border-inherit px-4 py-2.5">
        <h2 className="text-sm font-semibold text-secondary-dark">Account Information</h2>
        {saved && account?.savedAt && (
          <span className="flex items-center gap-1 text-xs text-emerald-700">
            <CheckCircle2 className="size-3.5" />
            Saved {format(new Date(account.savedAt), "dd MMM yyyy, HH:mm")}
            {account.savedBy && ` · ${account.savedBy}`}
          </span>
        )}
      </header>
      <FormProvider {...methods}>
        <AccountInfoForm editing={editing} onSubmit={onSubmit} onEdit={() => setEditing(true)} onCancel={cancel} />
      </FormProvider>
    </section>
  );
}
