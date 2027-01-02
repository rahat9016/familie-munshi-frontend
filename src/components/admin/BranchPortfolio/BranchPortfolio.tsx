"use client";

import { BRANCHES_QUERY_KEY } from "@/src/components/admin/Branches/utils/branchFormData";
import BoxViewModal from "@/src/components/admin/BranchBoxes/BoxViewModal";
import { moveStock, useAllBoxes, useBranchBoxes } from "@/src/components/admin/BranchBoxes/hooks/useBoxStore";
import { StockMoveFormType, stockMoveSchema } from "@/src/components/admin/BranchBoxes/Schema";
import StockMoveFormModal from "@/src/components/admin/BranchBoxes/StockMoveFormModal";
import { toStockMoveValues } from "@/src/components/admin/BranchBoxes/utils/boxFormData";
import { moveReturn, moveToStage, patchReturn, returnsOf, saveTracking, updateShopOrder, useShopOrders } from "@/src/components/home/MyOrders/hooks/useShopOrders";
import DeleteConfirmDialog from "@/src/components/shared/DeleteConfirmDialog";
import { useGet } from "@/src/hooks/useGet";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { IBranch } from "@/src/types/branch";
import { IBranchBox, LineSide } from "@/src/types/branchBox";
import { IBranchLine, IReceivedPo, IStowRow } from "@/src/types/branchPortfolio";
import { IShopOrder } from "@/src/types/shopOrder";
import { nowIso } from "@/src/utils/createLocalStore";
import { yupResolver } from "@hookform/resolvers/yup";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, Resolver, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import BoxSearchModal from "./BoxSearchModal";
import OrderItemsModal from "./OrderItemsModal";
import {
  addColumn,
  addLine,
  addReceived,
  collectItem,
  deleteColumn,
  deleteLine,
  deleteReceived,
  editReceived,
  ensureFirstLine,
  finishStowPo,
  lineBoxes,
  poLabel,
  refreshColumn,
  setStowWorking,
  usePortfolio,
} from "./hooks/usePortfolioStore";
import ActualTa from "./Inbound/ActualTa";
import LineGrid from "./Inbound/LineGrid";
import StoreChart from "./Inbound/StoreChart";
import StowTab from "./Inbound/StowTab";
import Outbound from "./Outbound/Outbound";
import PackageAddressModal from "./PackageAddressModal";
import ReceivedPoFormModal from "./ReceivedPoFormModal";
import ReceivedQtyFormModal from "./ReceivedQtyFormModal";
import ReturnReasonModal from "./ReturnReasonModal";
import {
  ReceivedPoFormType,
  receivedPoSchema,
  ReceivedQtyFormType,
  receivedQtySchema,
  TrackingFormType,
  trackingSchema,
} from "./Schema";
import StoreOrdersModal from "./StoreOrdersModal";
import TrackingFormModal from "./TrackingFormModal";
import { BoxAction } from "./types";
import { NEXT_STAGE, ordersOfBranch, ReturnRef, storeChart, stowRows } from "./utils/portfolioData";

type Confirm = { title: string; description: string; label: string; run: () => string | undefined | void };

/**
 * Branches → a branch's name: its Portfolio (review 31.12.2026). INBOUND holds
 * the lines and Boxes, STORE, Actual TA and Stow; OUTBOUND takes each shop
 * order from Package to Money, and returns back through Cost, Stow and Pay Back.
 */
export default function BranchPortfolioPage({ branchId }: { branchId: string }) {
  const router = useRouter();
  const { data } = useGet<IBranch>(`/branches/${branchId}`, [BRANCHES_QUERY_KEY, "detail", branchId]);
  const branch = data?.data;
  // Orders no Box held go to the first branch of the list.
  const { data: first } = useGet<IBranch[]>("/branches", [BRANCHES_QUERY_KEY, "first"], { page: 1, size: 1 });
  const firstBranchId = first?.data?.[0]?.id;

  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const user = [firstName, lastName].filter(Boolean).join(" ") || "Super Admin";

  const { lines, received, stow } = usePortfolio(branchId);
  const boxes = useBranchBoxes(branchId);
  const allBoxes = useAllBoxes();
  const shopOrders = useShopOrders();
  const orders = useMemo(() => ordersOfBranch(shopOrders, branchId, firstBranchId), [shopOrders, branchId, firstBranchId]);
  const chart = useMemo(() => storeChart(orders, lines, boxes), [orders, lines, boxes]);

  useEffect(() => {
    if (branch?.name) ensureFirstLine(branchId, branch.name);
  }, [branchId, branch?.name]);

  const [moving, setMoving] = useState<{ box?: IBranchBox }>({});
  const [viewing, setViewing] = useState<string>();
  const [searching, setSearching] = useState<IBranchLine>();
  const [storeLine, setStoreLine] = useState<IBranchLine>();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<IReceivedPo>();
  const [printing, setPrinting] = useState<IShopOrder>();
  const [tracking, setTracking] = useState<IShopOrder>();
  const [reasons, setReasons] = useState<ReturnRef>();
  const [itemsOf, setItemsOf] = useState<IShopOrder>();
  const [confirm, setConfirm] = useState<Confirm>();

  const moveMethods = useForm<StockMoveFormType>({ resolver: yupResolver(stockMoveSchema), defaultValues: toStockMoveValues() });
  const poMethods = useForm<ReceivedPoFormType>({
    resolver: yupResolver(receivedPoSchema) as Resolver<ReceivedPoFormType>,
    defaultValues: { articleId: "", po: "", qty: undefined },
  });
  const qtyMethods = useForm<ReceivedQtyFormType>({ resolver: yupResolver(receivedQtySchema) });
  const trackingMethods = useForm<TrackingFormType>({ resolver: yupResolver(trackingSchema), defaultValues: { trackingNumber: "" } });

  // ── Inbound: lines and Boxes ─────────────────────────────────────────
  const onBoxAction = (box: IBranchBox, action: BoxAction) => {
    if (action === "VIEW") return setViewing(box.id);
    moveMethods.reset(toStockMoveValues(action));
    setMoving({ box });
  };

  const onMove = (form: StockMoveFormType) => {
    if (!moving.box) return;
    const error = moveStock({ ...form, boxId: moving.box.id, by: user });
    if (error) return moveMethods.setError("qty", { message: error });
    const sign = form.reason === "PUT_IN" || form.reason === "RETURN" ? "+" : "−";
    toast.success(`${sign}${form.qty} × ${form.articleId} ${form.colorway} / ${form.size} · ${moving.box.code}`);
    setMoving({});
  };

  const column = (side: LineSide, n: number) => `${side}${String(n).padStart(3, "0")}`;

  const lineActions = {
    onAddColumn: (line: IBranchLine, side: LineSide) => addColumn(line, side, user),
    onRefreshColumn: (line: IBranchLine, side: LineSide, n: number) =>
      setConfirm({
        title: `Refresh column ${column(side, n)} of line ${line.name}?`,
        description: "Every Box of this column is emptied: what is in it is taken out and its quantity becomes 0.",
        label: "Refresh",
        run: () => refreshColumn(line, side, n, user),
      }),
    onDeleteColumn: (line: IBranchLine, side: LineSide, n: number) =>
      setConfirm({
        title: `Delete column ${column(side, n)} of line ${line.name}?`,
        description: "Its four Boxes are removed. Only empty Boxes can be deleted — Refresh first.",
        label: "Delete",
        run: () => deleteColumn(line, side, n),
      }),
    onDeleteLine: (line: IBranchLine) =>
      setConfirm({
        title: `Delete line ${line.name}?`,
        description: "The line and all its Boxes are removed. Only a line with empty Boxes can be deleted.",
        label: "Delete",
        run: () => deleteLine(line),
      }),
    onBoxAction,
    onSearch: setSearching,
    onManage: (line: IBranchLine) => router.push(`/admin/branches/${branchId}/boxes?search=${encodeURIComponent(line.branchName + line.name)}`),
  };

  // ── Actual TA / Stow ─────────────────────────────────────────────────
  const onAddPo = (form: ReceivedPoFormType) => {
    addReceived({ branchId, articleId: form.articleId, po: form.po, qty: form.qty, by: user });
    toast.success(`${poLabel(form)} received · ${form.qty} pcs`);
    setAdding(false);
  };

  // ── Store → Package ──────────────────────────────────────────────────
  const onCollect = (orderId: string, index: number, box: IBranchBox) => {
    const error = collectItem(orderId, index, box, user);
    if (error) toast.error(error);
    return !error;
  };

  const onDone = (o: IShopOrder) => {
    const next = NEXT_STAGE[o.stage];
    if (next) moveToStage(o.id, next);
  };

  const onReturnDone = ({ order, ret }: ReturnRef) => moveReturn(order.id, ret.id, ret.stage === "RETURN" ? "COST" : "STOW");

  // Stow row of a returned order → its Reasons.
  const stowReturn = (row: IStowRow): ReturnRef | undefined => {
    const order = orders.find((o) => o.id === row.refId);
    const ret = order && returnsOf(order).find((r) => r.id === row.retId);
    return order && ret ? { order, ret } : undefined;
  };

  return (
    <div className="space-y-4 pb-6">
      <h1 data-testid="portfolio-title" className="mx-auto w-fit rounded-xl border-2 border-amber-400 bg-[#FBE3D6] px-10 py-1.5 text-2xl font-bold text-secondary-dark">
        {branch?.name ?? "Branch"}
      </h1>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:divide-x-2 xl:divide-dashed xl:divide-emerald-600">
        <section data-testid="inbound" className="space-y-3 xl:pr-4">
          <h2 className="text-center text-lg font-bold tracking-wide text-secondary-dark">INBOUND</h2>
          <LineGrid lines={lines} boxes={boxes} onAddLine={() => branch?.name && addLine(branchId, branch.name)} {...lineActions} />
          <StoreChart lines={lines} chart={chart} onOpen={setStoreLine} />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <ActualTa
              received={received}
              onAdd={() => {
                poMethods.reset({ articleId: "", po: "", qty: undefined });
                setAdding(true);
              }}
              onEdit={(r) => {
                qtyMethods.reset({ qty: r.qty });
                setEditing(r);
              }}
              onDelete={(r) =>
                setConfirm({
                  title: `Delete ${poLabel(r)}?`,
                  description: "The PO leaves Actual TA (and Stow, if it was not put away yet).",
                  label: "Delete",
                  run: () => deleteReceived(r.id),
                })
              }
            />
            <StowTab
              rows={stowRows(stow, orders)}
              onWorking={(row, working) => (row.kind === "PO" ? setStowWorking(row.refId, working) : patchReturn(row.refId, row.retId ?? "", { working }))}
              onDone={(row) => (row.kind === "PO" ? finishStowPo(row.refId) : moveReturn(row.refId, row.retId ?? "", "PAYBACK", { working: false }))}
              onOpen={(row) => setReasons(stowReturn(row))}
            />
          </div>
        </section>

        <section className="space-y-3 xl:pl-4">
          <h2 className="text-center text-lg font-bold tracking-wide text-secondary-dark">OUTBOUND</h2>
          <Outbound
            orders={orders}
            onDone={onDone}
            onPrint={setPrinting}
            onTracking={(o) => {
              trackingMethods.reset({ trackingNumber: o.trackingNumber ?? "" });
              setTracking(o);
            }}
            onItems={setItemsOf}
            onReasons={setReasons}
            onReturnDone={onReturnDone}
            onPayBackDone={({ order, ret }) => patchReturn(order.id, ret.id, { paidBack: true })}
            onPayBackRemove={({ order, ret }) => moveReturn(order.id, ret.id, "CLOSED")}
          />
        </section>
      </div>

      <FormProvider {...moveMethods}>
        <StockMoveFormModal box={allBoxes.find((b) => b.id === moving.box?.id)} onSubmit={onMove} onCancel={() => setMoving({})} />
      </FormProvider>
      <BoxViewModal box={allBoxes.find((b) => b.id === viewing)} onClose={() => setViewing(undefined)} />
      <BoxSearchModal line={searching} boxes={searching ? lineBoxes(boxes, searching.id) : []} onAction={onBoxAction} onClose={() => setSearching(undefined)} />

      <StoreOrdersModal line={storeLine} orders={storeLine ? (chart[storeLine.id] ?? []) : []} onCollect={onCollect} onClose={() => setStoreLine(undefined)} />

      <FormProvider {...poMethods}>
        <ReceivedPoFormModal isOpen={adding} onSubmit={onAddPo} onCancel={() => setAdding(false)} />
      </FormProvider>
      <FormProvider {...qtyMethods}>
        <ReceivedQtyFormModal
          item={editing}
          onSubmit={(form) => {
            if (editing) editReceived(editing.id, form.qty);
            setEditing(undefined);
          }}
          onCancel={() => setEditing(undefined)}
        />
      </FormProvider>

      <PackageAddressModal
        order={printing}
        onPrinted={(o) => updateShopOrder(o.id, () => ({ printedAt: nowIso() }))}
        onClose={() => setPrinting(undefined)}
      />
      <FormProvider {...trackingMethods}>
        <TrackingFormModal
          order={tracking}
          onSubmit={(form) => {
            if (tracking) saveTracking(tracking.id, form.trackingNumber);
            toast.success(`Tracking number saved · ${tracking?.orderNumber}`);
            setTracking(undefined);
          }}
          onCancel={() => setTracking(undefined)}
        />
      </FormProvider>
      <ReturnReasonModal target={reasons} onClose={() => setReasons(undefined)} />
      <OrderItemsModal order={itemsOf} onClose={() => setItemsOf(undefined)} />

      <DeleteConfirmDialog
        isOpen={!!confirm}
        onClose={() => setConfirm(undefined)}
        onConfirm={() => {
          const error = confirm?.run();
          if (error) toast.error(error);
          setConfirm(undefined);
        }}
        title={confirm?.title}
        description={confirm?.description}
        confirmLabel={confirm?.label}
      />
    </div>
  );
}
