"use client";

import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import { Checkbox } from "@/src/components/ui/checkbox";
import { IBranch } from "@/src/types/branch";
import { ISupplierQuote } from "@/src/types/styleWorkspace";
import OptionCell, { ApiOptionCell } from "../../../Properties/Cells/OptionCell";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import DateCell from "../../Orders/DateCell";
import { costTotals } from "../utils/costingUtils";

const BRANCH_SOURCE = { endpoint: "/branches", queryKey: ["branches"], params: { isActive: true }, getName: (b: IBranch) => b.name };

type NumKey = "fabricProdDyeing" | "garmentProd" | "fabricTransit" | "transitDays";
type TextKey = "countryOfOrigin" | "shippingPort" | "priceComment";
type DateKey = "plannedHandoverDate" | "calcBlockDateGreige" | "calcBlockDateColor";

/** Defaults the summary showed before these were editable. */
const NUM_DEFAULT: Record<NumKey, number> = { fabricProdDyeing: 50, garmentProd: 45, fabricTransit: 0, transitDays: 0 };

interface CostSummaryProps {
  quote: ISupplierQuote;
  totals: ReturnType<typeof costTotals>;
  readOnly: boolean;
  /** Supplier page → Factory column. */
  factories: string[];
  /** Currency of the factory (Supplier page). */
  currency: string;
  bomName?: string;
  onOpenBom: () => void;
  onChange: (patch: Partial<ISupplierQuote>) => void;
}

/** Summary of a cost scenario; edits here show in the quotes chart at once. */
export default function CostSummary({ quote, totals, readOnly, factories, currency, bomName, onOpenBom, onChange }: CostSummaryProps) {
  const num = (key: NumKey, label: string) => (
    <InlineTextCell
      numeric
      ariaLabel={label}
      disabled={readOnly}
      value={String(quote[key] ?? NUM_DEFAULT[key])}
      onCommit={(v) => {
        const n = Number(v.replace(",", "."));
        onChange({ [key]: Number.isFinite(n) ? n : 0 });
      }}
    />
  );
  const text = (key: TextKey, label: string, placeholder = "—") => (
    <InlineTextCell
      multiline
      ariaLabel={label}
      disabled={readOnly}
      placeholder={readOnly ? "" : placeholder}
      maxLength={key === "priceComment" ? 500 : 200}
      value={quote[key]}
      onCommit={(v) => onChange({ [key]: v })}
    />
  );
  const date = (key: DateKey, label: string) => (
    <DateCell label={label} disabled={readOnly} value={quote[key]} onChange={(v) => onChange({ [key]: v })} className="w-full text-sm" />
  );

  return (
    <SectionCard title="Summary" bodyClassName="p-4">
      <InfoGrid
        rows={[
          { label: "Quote Status", value: quote.quoteStatus },
          { label: "Fabric Prod. Dyeing", value: num("fabricProdDyeing", "Fabric Prod. Dyeing") },
          { label: "Operation Total", value: totals.operationTotal.toFixed(2) },
          { label: "Colors", value: quote.colors },
          { label: "Garment Prod.", value: num("garmentProd", "Garment Prod.") },
          { label: "Material Total", value: totals.materialTotal.toFixed(2) },
          {
            label: "Branch",
            value: (
              <ApiOptionCell
                label="Branch"
                value={quote.branch}
                disabled={readOnly}
                clearable={false}
                source={BRANCH_SOURCE}
                onChange={(branch) => onChange({ branch })}
              />
            ),
          },
          { label: "Country of Origin", value: text("countryOfOrigin", "Country of Origin") },
          { label: "Calculated Purchase Price", value: totals.calculated.toFixed(2) },
          { label: "Supplier", value: quote.supplier },
          { label: "Shipping Port", value: text("shippingPort", "Shipping Port") },
          { label: "Offered Price", value: quote.offeredPrice.toFixed(2) },
          {
            label: "Factory",
            value: (
              <OptionCell
                label="Factory"
                value={quote.factory}
                options={factories}
                disabled={readOnly}
                emptyMessage="No factories on the Supplier page yet."
                onChange={(factory) => onChange({ factory })}
              />
            ),
          },
          { label: "Transit Times", value: num("transitDays", "Transit Times") },
          {
            label: "Use Offered Price",
            value: (
              <Checkbox
                checked={quote.useOfferedPrice}
                disabled={readOnly}
                onCheckedChange={(c) => onChange({ useOfferedPrice: c === true })}
                aria-label="Use offered price"
              />
            ),
          },
          { label: "Minimum Qty per Color", value: String(quote.minQtyPerColor) },
          { label: "Planned Handover Date", value: date("plannedHandoverDate", "Planned Handover Date") },
          { label: "Purchase Price", value: <b className="text-secondary">{totals.purchasePrice.toFixed(2)}</b> },
          { label: "Minimum Qty per Order", value: String(quote.minQtyPerOrder) },
          { label: "Calc. Block Date Greige", value: date("calcBlockDateGreige", "Calc. Block Date Greige") },
          { label: "Operation Total %", value: totals.operationPct },
          { label: "Fabric Transit", value: num("fabricTransit", "Fabric Transit") },
          { label: "Calc. Block Date Color", value: date("calcBlockDateColor", "Calc. Block Date Color") },
          { label: "Material Total %", value: totals.materialPct },
          { label: "Purchase Currency", value: currency },
          { label: "Price Comment", value: text("priceComment", "Price Comment", "Add comment") },
          {
            label: "BOM",
            value: bomName ? (
              <button type="button" onClick={onOpenBom} title="Open this BOM's TDS" className="text-left text-primary hover:underline">
                {bomName}
              </button>
            ) : (
              "No BOM yet"
            ),
          },
        ]}
      />
    </SectionCard>
  );
}
