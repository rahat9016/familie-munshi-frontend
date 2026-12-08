import { ISupplier, SupplierState } from "@/src/types/supplier";
import { FactoryFormType } from "../Schema";

export const SUPPLIER_ROUTE = "/admin/product-development/supplier";
export const supplierRoute = (id: string) => `${SUPPLIER_ROUTE}/${id}`;

export const toFormValues = (item?: ISupplier): FactoryFormType => ({
  name: item?.name ?? "",
  email: item?.email ?? "",
  isEdit: !!item,
  contactNumber: item?.contactNumber ?? "",
  address: item?.address ?? "",
  state: item?.state ?? "PENDING",
  country: item?.country ?? "",
  portOfOrigin: item?.portOfOrigin ?? "",
  typeOfProduct: item?.typeOfProduct ?? "",
  compliant: item?.compliant ?? true,
  commission: item?.commission ?? "",
  minOrderQuantity: item?.minOrderQuantity ?? "",
  minOrderSurcharge: item?.minOrderSurcharge ?? "",
  paymentTerms: item?.paymentTerms ?? "",
  volumeCapacity: item?.volumeCapacity ?? "",
  leadTime: item?.leadTime ?? "",
  initialMoq: item?.initialMoq ?? "",
  reorderMoq: item?.reorderMoq ?? "",
});

/** Form → supplier patch (edit). */
export const toSupplierPatch = (d: FactoryFormType): Partial<ISupplier> => {
  const { isEdit: _isEdit, ...rest } = d;
  void _isEdit;
  return {
    ...rest,
    name: d.name.trim(),
    email: d.email.trim(),
    state: d.state as SupplierState,
    commission: d.commission ? Number(d.commission).toFixed(2) : "0.00",
  };
};

export const isDuplicateName = (list: ISupplier[], name: string, ignoreId?: string) =>
  list.some((s) => s.id !== ignoreId && s.name.trim().toLowerCase() === name.trim().toLowerCase());

export const STATE_TONE: Record<SupplierState, string> = {
  APPROVED: "bg-emerald-100 text-emerald-700",
  PENDING: "bg-amber-100 text-amber-700",
  INACTIVE: "bg-slate-100 text-slate-600",
};
