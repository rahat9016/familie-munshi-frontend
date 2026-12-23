"use client";

import { cn } from "@/src/lib/utils";
import { ISupplierPo } from "@/src/types/styleWorkspace";
import { ReactNode } from "react";
import DateCell from "../DateCell";
import { orderQtyOf, qtyByColorway } from "../utils/poUtils";

type TextKey = "customerName" | "recipientAddress" | "warehouseLocation" | "contactNumber" | "email";
type DateKey = "targetDate" | "confirmedDate" | "actualTa";

interface PoHeaderProps {
  po: ISupplierPo;
  marketingName: (colorway: string) => string;
  onText: (key: TextKey, value: string) => void;
  onDate: (key: DateKey, value: string) => void;
}

const Box = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex min-h-10 items-center gap-2 rounded-md border border-amber-300 bg-white px-2 py-1">
    <span className="w-40 shrink-0 text-sm text-secondary">{label}</span>
    <div className="flex min-h-8 flex-1 items-center rounded bg-orange-50 px-2">{children}</div>
  </div>
);

const TEXT_FIELDS: { key: TextKey; label: string; type?: string; placeholder?: string }[] = [
  { key: "customerName", label: "Customer Name" },
  { key: "recipientAddress", label: "Recipient Address" },
  { key: "warehouseLocation", label: "Warehouse Location" },
  { key: "contactNumber", label: "Contact Number", type: "tel", placeholder: "+499302756" },
  { key: "email", label: "Email", type: "email" },
];

/** Supplier PO / customer details (left) and Order Qty per colorway (right). */
export default function PoHeader({ po, marketingName, onText, onDate }: PoHeaderProps) {
  const byColorway = Object.entries(qtyByColorway(po));
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-2">
        <Box label="Supplier PO">
          <span className="w-full text-center text-sm font-semibold text-secondary">{po.po}</span>
        </Box>
        <Box label="Customer Number">
          <span className="text-sm text-secondary" title="Given by order: a customer keeps one number in this style">
            {po.customerNumber ?? ""}
          </span>
        </Box>
        {TEXT_FIELDS.map((f) => (
          <Box key={f.key} label={f.label}>
            <input
              // Re-mount when the saved value changes elsewhere (e.g. a website order update).
              key={po[f.key] ?? ""}
              type={f.type ?? "text"}
              aria-label={f.label}
              defaultValue={po[f.key] ?? ""}
              placeholder={f.placeholder}
              maxLength={200}
              onBlur={(e) => {
                const value = e.target.value.trim();
                if (value !== (po[f.key] ?? "")) onText(f.key, value);
              }}
              className="h-8 w-full bg-transparent text-sm text-secondary outline-none"
            />
          </Box>
        ))}
        <Box label="Target Date">
          <DateCell label="Target Date" value={po.targetDate} onChange={(v) => onDate("targetDate", v)} className="w-full" />
        </Box>
        <Box label="Confirmed Date">
          <DateCell label="Confirmed Date" value={po.confirmedDate} onChange={(v) => onDate("confirmedDate", v)} className="w-full" />
        </Box>
        <Box label="Actual TA">
          <DateCell label="Actual TA" value={po.actualTa} onChange={(v) => onDate("actualTa", v)} className="w-full" />
        </Box>
      </div>

      <div className="space-y-2">
        <div className="flex min-h-10 items-center gap-2 rounded-md border border-amber-300 bg-white px-2 py-1">
          <span className="w-28 shrink-0 text-base font-semibold text-secondary">Order Qty</span>
          <span className="flex min-h-8 flex-1 items-center justify-center rounded bg-orange-50 text-base font-bold text-secondary">
            {orderQtyOf(po)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {byColorway.map(([colorway, qty]) => (
            <div key={colorway} className="rounded-md border border-amber-300 bg-white p-1.5 text-center">
              <p className="text-xs font-medium text-emerald-600" title={`Colorway ${colorway}`}>
                {marketingName(colorway)}
              </p>
              <p className="mt-1 rounded bg-orange-50 py-1 text-base font-bold text-secondary">{qty}</p>
            </div>
          ))}
          {!byColorway.length && (
            <p className={cn("col-span-2 rounded-md border border-dashed border-light-dark p-4 text-center text-xs text-secondary-gary")}>
              Type a Total Order Qty below — each colorway&apos;s sum shows here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
