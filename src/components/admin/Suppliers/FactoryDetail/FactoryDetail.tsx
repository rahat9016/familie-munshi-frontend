"use client";

import { DetailFieldColumn, DetailRow } from "@/src/components/admin/shared/DetailFields";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { cn } from "@/src/lib/utils";
import {
  BUSINESS_PARTNER_TYPES,
  CURRENCIES,
  ISupplier,
  PAYMENT_TERMS,
  SUPPLIER_STATES,
  SupplierState,
} from "@/src/types/supplier";
import { format } from "date-fns";
import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { useUrlTab } from "@/src/hooks/useUrlParam";
import { supplierActions, useSupplierList } from "../hooks/useSupplierList";
import { STATE_TONE, SUPPLIER_ROUTE } from "../utils/supplierFormData";
import AccountInfo from "./AccountInfo/AccountInfo";
import FactoryDocuments from "./Documents/FactoryDocuments";

type TextField = {
  [K in keyof ISupplier]-?: ISupplier[K] extends string ? K : never;
}[keyof ISupplier];
type FlagField = "hasPlmAccess" | "isAgent" | "isSupplier" | "compliant";
type Row = DetailRow<TextField, FlagField>;

const FACTORY_TABS = ["Properties", "Document"] as const;

const PRODUCT_TYPES = ["Fabric", "Garment", "Yarn", "Denim", "Trims", "Accessories", "Labelling", "Packing", "Interlining", "Footwear"];

const when = (iso: string) => {
  try {
    return format(new Date(iso), "M/d/yyyy, h:mm a");
  } catch {
    return "";
  }
};

/** Factory page: Properties (edited in place) + Document (PDF p.2–3). */
export default function FactoryDetail({ supplierId }: { supplierId: string }) {
  const suppliers = useSupplierList();
  const supplier = suppliers.find((s) => s.id === supplierId);
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const me = [firstName, lastName].filter(Boolean).join(" ") || "Super Admin";
  // In the URL so the document reader's Back returns to the Document tab.
  const [tab, setTab] = useUrlTab("tab", FACTORY_TABS);

  if (!supplier) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-light-dark bg-white p-16 text-center">
        <SearchX className="size-10 text-secondary-gary" />
        <p className="text-secondary">Factory not found.</p>
        <Link href={SUPPLIER_ROUTE} className="text-sm text-primary underline">
          Back to suppliers
        </Link>
      </div>
    );
  }

  const onText = (field: TextField, value: string) => {
    if (field === "name" && !value.trim()) return false;
    supplierActions.update(supplier.id, { [field]: field === "state" ? (value as SupplierState) : value });
  };
  const onFlag = (field: FlagField, value: boolean) => supplierActions.update(supplier.id, { [field]: value });

  const general: Row[] = [
    { kind: "text", label: "Factory", field: "name" },
    { kind: "readonly", label: "Supplier ID", value: supplier.code },
    { kind: "text", label: "Address", field: "address", multiline: true },
    { kind: "text", label: "Address 1", field: "address1", multiline: true },
    { kind: "text", label: "Contact Number", field: "contactNumber" },
    { kind: "text", label: "Email", field: "email" },
    { kind: "multiselect", label: "Type of Product", field: "typeOfProduct", options: PRODUCT_TYPES },
    { kind: "select", label: "Business Partner Type", field: "businessPartnerType", options: BUSINESS_PARTNER_TYPES },
    { kind: "flag", label: "Has PLM Access", field: "hasPlmAccess" },
    { kind: "flag", label: "Is Agent", field: "isAgent" },
    { kind: "flag", label: "Is Supplier", field: "isSupplier" },
    { kind: "select", label: "State", field: "state", options: SUPPLIER_STATES },
    { kind: "text", label: "Branch", field: "branch" },
    { kind: "text", label: "Country", field: "country" },
    { kind: "select", label: "Currency", field: "currency", options: CURRENCIES },
    { kind: "readonly", label: "Supplier", value: supplier.name },
    { kind: "readonly", label: "Factories", value: supplier.name },
    { kind: "readonly", label: "Modified", value: when(supplier.modifiedAt) },
    { kind: "readonly", label: "Created", value: when(supplier.createdAt) },
    { kind: "readonly", label: "Created By", value: supplier.createdBy },
  ];

  const commercial: Row[] = [
    { kind: "flag", label: "Compliant", field: "compliant" },
    { kind: "text", label: "Commission %", field: "commission", type: "number" },
    { kind: "text", label: "Min Order Quantity", field: "minOrderQuantity", type: "number" },
    { kind: "text", label: "Min Order Surcharge", field: "minOrderSurcharge", type: "number" },
    { kind: "select", label: "Payment Term", field: "paymentTerms", options: PAYMENT_TERMS },
    { kind: "text", label: "Volume Capacity", field: "volumeCapacity", type: "number" },
    { kind: "text", label: "Lead Time", field: "leadTime" },
    { kind: "text", label: "Initial MOQ", field: "initialMoq", type: "number" },
    { kind: "text", label: "Re-Order MOQ", field: "reorderMoq", type: "number" },
    { kind: "text", label: "Port of Origin", field: "portOfOrigin" },
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-light-dark bg-white px-5 py-4">
        <Link
          href={SUPPLIER_ROUTE}
          aria-label="Back to suppliers"
          className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark text-secondary-gary hover:text-primary"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wide text-secondary-gary">Factory · {supplier.code}</p>
          <h1 className="truncate text-xl font-semibold text-secondary-dark">{supplier.name}</h1>
        </div>
        <span className={cn("ml-auto rounded-md px-3 py-1 text-sm font-bold", STATE_TONE[supplier.state])}>{supplier.state}</span>
      </div>

      <div className="flex gap-4 border-b border-light-dark">
        {FACTORY_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "-mb-px border-b-2 px-1 pb-2 text-sm font-semibold",
              tab === t ? "border-primary text-primary" : "border-transparent text-secondary-dark hover:text-primary"
            )}
          >
            {t}
            {t === "Document" && supplier.documents.length > 0 && ` (${supplier.documents.length})`}
          </button>
        ))}
      </div>

      {tab === "Properties" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <DetailFieldColumn rows={general} record={supplier} onText={onText} onFlag={onFlag} />
          <div className="space-y-4">
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-secondary-dark">Commercial terms</h2>
              <DetailFieldColumn rows={commercial} record={supplier} onText={onText} onFlag={onFlag} />
            </div>
            <AccountInfo key={supplier.id} supplier={supplier} savedBy={me} />
          </div>
        </div>
      ) : (
        <FactoryDocuments supplier={supplier} addedBy={me} />
      )}
    </div>
  );
}
