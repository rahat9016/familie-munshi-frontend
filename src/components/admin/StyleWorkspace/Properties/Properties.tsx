"use client";

import { usePlaybookStore } from "@/src/components/admin/DevelopmentPlaybook/hooks/usePlaybookStore";
import { setStyleInProduction } from "@/src/components/home/TeamwearOrders/hooks/useTeamwearOrders";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { useAppSelector } from "@/src/lib/redux/hooks";
import { ICellComment } from "@/src/types/common/cellComment";
import { publishStyle, unpublishStyle } from "@/src/utils/publishedStyles";
import { Lock } from "lucide-react";
import { useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import { useStyleColorways } from "../hooks/useStyleColorways";
import { resolveProperties, useStyleProperties } from "../hooks/useStyleProperties";
import { useStyleRouteNames } from "../hooks/useStyleRouteNames";
import { useStyleSizeSetup } from "../hooks/useStyleSizeSetup";
import { getWorkspace, updateWorkspace, useWorkspace } from "../hooks/useWorkspaceStore";
import { ArticleRouteParams } from "../utils/workspaceUtils";
import { CommentProvider } from "./Cells/CommentBox";
import DeleteStyle from "./DeleteStyle";
import { useStyleMarketing } from "./hooks/useStyleMarketing";
import ImageSets from "./Images/ImageSets";
import MarketingInfo from "./MarketingInfo";
import PdfActions from "./Pdf/PdfActions";
import { buildPropertiesPdf } from "./Pdf/propertiesPdf";
import PropertyGrid from "./PropertyGrid";
import { pprOf } from "./utils/money";
import { hasWebsiteMedia, toPublishedStyle } from "./utils/publish";
import { articleNumber } from "./utils/styleProperties";
import { sizeOptions, sizesText } from "./utils/styleSizes";
import { isInProduction, launchProblem, moveStatus, websiteStage, WorkflowAction } from "./utils/workflow";
import WorkflowActions from "./WorkflowActions";

const yesNo = (value: boolean) => (value ? "Yes" : "No");

/** Style → Properties (spec "Style Properties.pdf", 12.12.26). */
export default function StylePropertiesPage({ route }: { route: ArticleRouteParams }) {
  const { articleId } = route;
  const { p: saved, change, created } = useStyleProperties(articleId);
  const { promoteStatus } = useWorkspace(articleId);
  const names = useStyleRouteNames(route);
  const setup = useStyleSizeSetup(articleId);
  const colorways = useStyleColorways(articleId);
  const marketing = useStyleMarketing(articleId);
  const suppliers = useSupplierList();
  const { sizes: master } = useSizeChartStore();
  const colorItems = useAppSelector((s) => s.colorway.items);
  const { schedules } = usePlaybookStore();

  // Until they are changed, these three follow the folder the style is in.
  const p = useMemo(
    () => ({
      ...saved,
      collection: saved.collection || names.seasonName,
      department: saved.department || names.deptName,
      category: saved.category || names.categoryName,
    }),
    [saved, names.seasonName, names.deptName, names.categoryName]
  );
  // Data Locked = "Yes" freezes every box of this page (client review 20.12.2026).
  const locked = p.approved || p.transferring || p.dataLocked;
  const stage = websiteStage(promoteStatus, p.active);
  const collectionType = schedules.find((s) => s.name === p.timeSchedule)?.collectionType;

  // A style on the website (bulk order or launched) stays up to date there; otherwise it is not shown.
  useEffect(() => {
    if (!stage) return unpublishStyle(articleId);
    publishStyle(
      toPublishedStyle({
        articleId,
        p,
        category: p.category,
        // No sizes defined: the website sells it without a size (client 28.12.2026).
        sizes: setup.defined ? setup.sizes : [],
        marketing,
        colorName: (code) => Object.values(colorItems).find((c) => c.colorway === code)?.name || code,
        status: promoteStatus,
        collectionType,
      })
    );
  }, [stage, promoteStatus, collectionType, articleId, p, setup.defined, setup.sizes, marketing, colorItems]);

  // From "Free For Production" on, customers' team orders of this style are locked.
  const inProduction = isInProduction(promoteStatus);
  useEffect(() => setStyleInProduction(articleId, inProduction), [articleId, inProduction]);

  const move = (step: 1 | -1) => {
    // Read fresh: a box that was just left may have been saved by this very click.
    const ws = getWorkspace(articleId);
    const current = resolveProperties(articleId, ws, created);
    if (step === 1 && ws.promoteStatus === "Free For Website") {
      const problem = launchProblem(current);
      if (problem) return toast.error(problem);
      if (!hasWebsiteMedia(current))
        toast.warning('No picture has a "Website_…" or "Promotional …" label yet, so the website shows the default picture.');
    }
    const { patch, status, created: request } = moveStatus(ws, current, step, {
      articleId,
      colorways,
      baseSize: setup.range?.defaultSize ?? "",
      supplierId: suppliers.find((s) => s.name === current.supplier)?.code ?? "",
    });
    updateWorkspace(articleId, () => patch);
    toast.success(`Style ${articleId} is now "${status}"`);
    if (request) toast.success(`Supplier request "${request}" and its sample were created`);
  };

  const onAction = (action: WorkflowAction) => {
    const current = resolveProperties(articleId, getWorkspace(articleId), created);
    switch (action) {
      case "Promote":
        return void move(1);
      case "Demote":
        return void move(-1);
      case "Cancel":
        if (!current.cancellationReason.trim()) return void toast.error("Write the Cancellation Reason first.");
        change({ cancelled: true, active: false });
        return void toast.success(`Style ${articleId} is cancelled`);
      case "Re-activate":
        change({ cancelled: false, active: true });
        return void toast.success(`Style ${articleId} is active again`);
      case "Transfer":
        return change({ transferring: !current.transferring });
      case "Approve":
        return change({ approved: !current.approved });
    }
  };

  const setComment = (key: string, comment: ICellComment | null) =>
    change((c) => {
      const cellComments = { ...c.cellComments };
      if (comment) cellComments[key] = comment;
      else delete cellComments[key];
      return { cellComments };
    });

  const buildPdf = () => {
    const ppr = pprOf(p.fob, p.retailPrice);
    // Currency codes: the PDF font has no sign for taka or rupee.
    const money = ({ amount, currency }: typeof p.fob) => (amount ? `${amount} ${currency}` : "");
    return buildPropertiesPdf({
      articleId,
      p,
      marketing,
      ppr: ppr === null ? "" : ppr.toFixed(2),
      left: [
        ["Article", articleNumber(p.classification, articleId)],
        ["Promote Status", promoteStatus],
        ["Collection", p.collection],
        ["Promotional Month", p.promotionalMonth],
        ["Time Schedule", p.timeSchedule && Object.keys(p.scheduleDates ?? {}).length ? `${p.timeSchedule} (dates changed for this style)` : p.timeSchedule],
        ["Category", p.category],
        ["Department", p.department],
        ["Fit", p.fit],
        ["Special Comment", p.specialComment],
        ["General Comment", p.generalComment],
        ["Active Colorways", colorways.join(", ")],
        ["Size Chart Template", p.sizeChartTemplate],
        ["Size Range", setup.range?.name ?? ""],
        ["Sizes", sizesText(setup.sizes, sizeOptions(setup.range, master), setup.range)],
        ["Proto Quantity", p.protoQuantity],
        ["SMS Quantity", p.smsQuantity],
      ],
      right: [
        ["Assigned Branch", p.assignedBranch],
        ["Supplier", p.supplier],
        ["Copied From", p.copiedFrom],
        ["Active", yesNo(p.active)],
        ["Cancellation Reason", p.cancellationReason],
        ["Data Locked", yesNo(p.dataLocked)],
        ["Auto Proto Request", yesNo(p.autoProtoRequest)],
        ["Auto SMS Request", yesNo(p.autoSmsRequest)],
        ["Auto FFP Request", yesNo(p.autoFfpRequest)],
        ["Packing Code", p.packingCode],
        ["Packing Comment", p.packingComment],
        ["Transport Mode", p.transportMode],
        ["Sustainability", yesNo(p.sustainability)],
        ["FOB", money(p.fob)],
        ["Retail Price", money(p.retailPrice)],
        ["Virtual Trial", yesNo(p.virtualTrial)],
      ],
    });
  };

  const section = { articleId, p, locked, change };

  return (
    <CommentProvider value={{ comments: p.cellComments, readOnly: locked, setComment }}>
      <div className="space-y-5">
        <ImageSets
          p={p}
          locked={locked}
          change={change}
          colorways={colorways}
          aside={
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <WorkflowActions p={p} status={promoteStatus} onAction={onAction} />
                <div className="flex flex-wrap items-center gap-2">
                  <PdfActions build={buildPdf} fileName={`style-${articleId}.pdf`} />
                  <DeleteStyle route={route} createdAt={created?.createdAt} />
                </div>
              </div>
              {locked && (
                <p className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <Lock className="size-3.5 shrink-0" />
                  {p.approved
                    ? "This style is approved. Click Approve again to make changes."
                    : p.dataLocked
                      ? "Data Locked is on: nothing on this page can be changed. Set Data Locked to No to edit again."
                      : "Transfer is on: change Collection, Promotional Month and Time Schedule, then click Transfer again."}
                </p>
              )}
              <PropertyGrid {...section} status={promoteStatus} setup={setup} colorways={colorways} />
            </div>
          }
        />
        <MarketingInfo {...section} marketing={marketing} />
      </div>
    </CommentProvider>
  );
}
