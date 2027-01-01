"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { ReactNode } from "react";
import SearchCheckSelect from "../../shared/SearchCheckSelect";
import EditableDefaultText from "./EditableDefaultText";
import { ContractDetailsProps } from "./types";

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[10rem_minmax(0,1fr)] gap-3 py-1.5 text-sm">
    <span className="font-medium text-secondary">{label}</span>
    <div className="min-w-0 text-secondary-gary">{children}</div>
  </div>
);

const Lines = ({ text }: { text: string }) =>
  text.trim() ? (
    <div className="whitespace-pre-line">{text}</div>
  ) : (
    <span className="text-secondary-gary/60">—</span>
  );

const Hint = ({ children }: { children: ReactNode }) => <p className="text-[11px] text-amber-700">{children}</p>;

/** Left part of the Sales Contract: parties, terms, PO numbers, shipment. */
export default function ContractDetails({
  articleId,
  contract: c,
  parties,
  noFactory,
  defaults,
  poOptions,
  currency,
  onPatch,
  onDefault,
}: ContractDetailsProps) {
  return (
    <div data-testid="contract-details" className="space-y-1">
      <Row label="Branch">
        <Lines text={parties.branch} />
        {!parties.branch && <Hint>Set Assigned Branch on Properties.</Hint>}
      </Row>
      <Row label="Supplier Address">
        <InlineTextCell
          multiline
          value={parties.supplierAddress}
          placeholder="Add the supplier address"
          maxLength={500}
          ariaLabel="Supplier Address"
          className="px-0 hover:px-2 focus:px-2"
          onCommit={(text) => onPatch({ supplierAddress: text })}
        />
        {parties.addressEdited && (
          <p className="text-[11px]">
            Edited for this contract only.{" "}
            <button type="button" className="cursor-pointer font-medium text-primary hover:underline" onClick={() => onPatch({ supplierAddress: undefined })}>
              Use the factory&apos;s address
            </button>
          </p>
        )}
        {noFactory && <Hint>Pick the factory in Properties → Supplier.</Hint>}
      </Row>
      <Row label="Principal">
        <Lines text={parties.principal} />
      </Row>
      <Row label="Tax">
        <EditableDefaultText
          label="Tax"
          value={parties.tax}
          savedDefault={defaults.tax}
          onCommit={(text) => onPatch({ tax: text || undefined })}
          onSetDefault={() => onDefault("tax", parties.tax)}
          onCancelDefault={() => onDefault("tax", null)}
        />
      </Row>
      {parties.bank.map((b) => (
        <Row key={b.label} label={b.label}>
          <span data-testid={`bank-${b.label}`}>{b.value || "—"}</span>
        </Row>
      ))}
      <Row label="Terms of payment">
        <InlineTextCell
          value={parties.paymentTerms}
          placeholder="Add terms of payment"
          maxLength={200}
          ariaLabel="Terms of payment"
          className="px-0 hover:px-2 focus:px-2"
          onCommit={(text) => onPatch({ paymentTerms: text })}
        />
      </Row>
      <Row label="Special terms">
        <InlineTextCell
          value={c.specialTerms}
          placeholder="Add special terms"
          maxLength={300}
          className="px-0 hover:px-2 focus:px-2"
          onCommit={(specialTerms) => onPatch({ specialTerms })}
        />
      </Row>
      <Row label="Style-ID / PO-No.">
        <div className="flex items-start gap-2">
          <span className="shrink-0 py-0.5">{articleId} /</span>
          <div className="min-w-0 flex-1">
            <SearchCheckSelect
              label="PO-No."
              allLabel="All"
              placeholder="Select PO numbers"
              value={c.poNumbers ?? []}
              options={poOptions}
              onChange={(poNumbers) => onPatch({ poNumbers: poOptions.filter((o) => poNumbers.includes(o)) })}
            />
          </div>
        </div>
        {!poOptions.length && <Hint>No Supplier POs on Sourcing → Orders yet.</Hint>}
      </Row>
      <Row label="PO-Date">
        <input type="date" value={c.poDate} onChange={(e) => onPatch({ poDate: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs" />
      </Row>
      <Row label={`Unit price (${currency})`}>
        <InlineTextCell numeric value={String(c.unitPrice)} className="w-24" onCommit={(v) => onPatch({ unitPrice: Number(v.replace(",", ".")) || 0 })} />
      </Row>
      <Row label="Handover / Shipment">
        <div className="flex gap-2">
          <input type="date" value={c.handoverDate} onChange={(e) => onPatch({ handoverDate: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs" />
          <select value={c.shipmentMode} onChange={(e) => onPatch({ shipmentMode: e.target.value })} className="h-8 rounded border border-light-dark px-2 text-xs">
            {["SEA", "AIR", "SEA-AIR", "ROAD"].map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </Row>
      <Row label="Shipping Port">
        <InlineTextCell
          multiline
          value={c.shippingPort ?? ""}
          placeholder="Add the shipping port name / address"
          maxLength={500}
          ariaLabel="Shipping Port"
          className="px-0 hover:px-2 focus:px-2"
          onCommit={(shippingPort) => onPatch({ shippingPort })}
        />
      </Row>
      <Row label="Legal/Guarantee">
        <EditableDefaultText
          label="Legal/Guarantee"
          value={parties.legal}
          savedDefault={defaults.legal}
          onCommit={(text) => onPatch({ legal: text || undefined })}
          onSetDefault={() => onDefault("legal", parties.legal)}
          onCancelDefault={() => onDefault("legal", null)}
        />
      </Row>
    </div>
  );
}
