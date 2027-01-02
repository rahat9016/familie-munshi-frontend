"use client";

import { pickedOf, piecesOf } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import { cn } from "@/src/lib/utils";
import { IShopOrder, OutboundStage } from "@/src/types/shopOrder";
import { X } from "lucide-react";
import CellMenu from "../CellMenu";
import PortfolioCard from "../PortfolioCard";
import { OutboundProps, StageRow } from "../types";
import { inReturn, inStage, packageRows, returnKey, returnLabel, STAGE_TITLE, twoDigits } from "../utils/portfolioData";
import StageList from "./StageList";

/**
 * OUTBOUND: an order moves tab to tab with Done — Package → Shipped → Central →
 * Transport → AWB → Customer → Money; returns go Return → Cost → Stow → Pay Back.
 */
export default function Outbound({ orders, onDone, onPrint, onTracking, onItems, onReasons, onReturnDone, onPayBackDone, onPayBackRemove }: OutboundProps) {
  const plain = (stage: OutboundStage) => {
    const list = inStage(orders, stage);
    return (
      <PortfolioCard key={stage} title={STAGE_TITLE[stage]!} count={twoDigits(list.length)} testId={`tab-${stage}`}>
        <StageList
          testId={`list-${stage}`}
          rows={list.map((o): StageRow => {
            const awb = stage === "AWB";
            return {
              key: o.id,
              label: o.orderNumber,
              tone: awb && o.trackingNumber ? "green" : "none",
              extra: awb ? (
                <CellMenu label={`${o.orderNumber} actions`} items={[{ label: "Tracking Number", onSelect: () => onTracking(o) }]} />
              ) : undefined,
              onOpen: () => onItems(o),
              onDone: () => onDone(o),
            };
          })}
        />
      </PortfolioCard>
    );
  };

  const packaged = packageRows(orders);
  const packageCard = (
    <PortfolioCard key="PACKAGE" title="PACKAGE" count={twoDigits(packaged.length)} testId="tab-PACKAGE">
      <StageList
        testId="list-PACKAGE"
        rows={packaged.map((o: IShopOrder): StageRow => {
          const complete = !!o.collectedAt;
          return {
            key: o.id,
            label: o.orderNumber,
            extra: (
              <>
                <span
                  data-testid="package-pieces"
                  title={`${pickedOf(o)} of ${piecesOf(o)} pieces collected`}
                  className={cn(
                    "flex w-10 items-center justify-center border-l border-amber-300 text-sm font-bold",
                    complete ? "text-emerald-600" : "text-red-600"
                  )}
                >
                  {twoDigits(pickedOf(o))}
                </span>
                <button
                  type="button"
                  onClick={() => onPrint(o)}
                  disabled={!complete}
                  title={complete ? "Print the customer's address" : "Collect every piece first"}
                  className="cursor-pointer border-l border-amber-300 bg-emerald-50 px-2 text-xs font-semibold text-secondary-dark hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Print
                </button>
              </>
            ),
            onOpen: () => onItems(o),
            onDone: () => onDone(o),
            doneDisabled: !complete,
            doneHint: complete ? undefined : "Collect every piece first",
          };
        })}
      />
    </PortfolioCard>
  );

  const returns = inReturn(orders, "RETURN");
  const costs = inReturn(orders, "COST");
  const payBacks = inReturn(orders, "PAYBACK");

  const returnCard = (
    <PortfolioCard key="RETURN" title="RETURN" count={twoDigits(returns.length)} countTone="red" testId="tab-RETURN">
      <StageList
        testId="list-RETURN"
        rows={returns.map((t) => ({ key: returnKey(t), label: returnLabel(t), onOpen: () => onReasons(t), onDone: () => onReturnDone(t) }))}
      />
    </PortfolioCard>
  );
  const costCard = (
    <PortfolioCard key="COST" title="COST" count={twoDigits(costs.length)} testId="tab-COST">
      <StageList testId="list-COST" rows={costs.map((t) => ({ key: returnKey(t), label: returnLabel(t), onOpen: () => onReasons(t), onDone: () => onReturnDone(t) }))} />
    </PortfolioCard>
  );
  const payBackCard = (
    <PortfolioCard key="PAYBACK" title="PAY BACK" count={twoDigits(payBacks.length)} testId="tab-PAYBACK">
      <StageList
        testId="list-PAYBACK"
        rows={payBacks.map((t) => ({
          key: returnKey(t),
          label: returnLabel(t),
          tone: t.ret.paidBack ? "green" : "red",
          onOpen: () => onReasons(t),
          extra: t.ret.paidBack ? (
            <button
              type="button"
              aria-label={`Remove ${returnLabel(t)}`}
              onClick={() => onPayBackRemove(t)}
              className="cursor-pointer border-l border-amber-300 px-2 text-red-600 hover:bg-red-100"
            >
              <X className="size-4" />
            </button>
          ) : undefined,
          onDone: t.ret.paidBack ? undefined : () => onPayBackDone(t),
        }))}
      />
    </PortfolioCard>
  );

  return (
    <div data-testid="outbound" className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="space-y-3">
        {plain("CENTRAL")}
        {plain("SHIPPED")}
        {packageCard}
        {payBackCard}
        {costCard}
      </div>
      <div className="space-y-3">
        {plain("TRANSPORT")}
        {plain("AWB")}
        {plain("CUSTOMER")}
        {plain("MONEY")}
        {returnCard}
      </div>
    </div>
  );
}
