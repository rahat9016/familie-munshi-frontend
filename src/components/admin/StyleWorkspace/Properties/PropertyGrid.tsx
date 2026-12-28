"use client";

import { usePlaybookStore } from "@/src/components/admin/DevelopmentPlaybook/hooks/usePlaybookStore";
import { useSizeChartStore } from "@/src/components/admin/SizeChart/hooks/useSizeChartStore";
import { monthOptions } from "@/src/components/admin/Styles/Schema/articleSchema";
import { useSupplierList } from "@/src/components/admin/Suppliers/hooks/useSupplierList";
import { IBranch } from "@/src/types/branch";
import { IDepartment } from "@/src/types/department";
import { ISeason } from "@/src/types/season";
import { IStyleProperties } from "@/src/types/styleProperties";
import { IStyleCategory } from "@/src/types/styleCategory";
import { PromoteStatus } from "@/src/types/styleWorkspace";
import { useState } from "react";
import { StyleSizeSetup } from "../hooks/useStyleSizeSetup";
import CommentBox from "./Cells/CommentBox";
import { MoneyCell, NumberCell, TextCell } from "./Cells/InputCells";
import OptionCell, { ApiOptionCell, YesNoCell } from "./Cells/OptionCell";
import StyleScheduleModal from "./Schedule/StyleScheduleModal";
import TimeScheduleCell from "./Schedule/TimeScheduleCell";
import SizesCell from "./Sizes/SizesCell";
import { PropertyRow, PropertySectionProps } from "./types";
import { articleNumber } from "./utils/styleProperties";

const MONTHS = monthOptions.map((m) => m.value);
const SEASON_SOURCE = { endpoint: "/seasons", queryKey: ["seasons"], getName: (s: ISeason) => s.season };
const BRANCH_SOURCE = { endpoint: "/branches", queryKey: ["branches"], params: { isActive: true }, getName: (b: IBranch) => b.name };
const DEPARTMENT_SOURCE = { endpoint: "/departments", queryKey: ["departments"], getName: (d: IDepartment) => d.name };
const CATEGORY_SOURCE = { endpoint: "/categories", queryKey: ["style-categories"], getName: (c: IStyleCategory) => c.name };

type Key = keyof IStyleProperties;
type TextKey = { [K in Key]: IStyleProperties[K] extends string ? K : never }[Key];
type FlagKey = { [K in Key]: IStyleProperties[K] extends boolean ? K : never }[Key];

interface PropertyGridProps extends PropertySectionProps {
  status: PromoteStatus;
  setup: StyleSizeSetup;
  colorways: string[];
}

/** Article | Assigned Branch sheet: every box is edited in place. */
export default function PropertyGrid({ articleId, p, locked, change, status, setup, colorways }: PropertyGridProps) {
  const { options, schedules } = usePlaybookStore();
  const { templates, ranges, sizes: master } = useSizeChartStore();
  const suppliers = useSupplierList();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const schedule = schedules.find((s) => s.name === p.timeSchedule);

  const set = (key: TextKey) => (value: string) => change({ [key]: value });
  // Collection, month and schedule only change while "Transfer" is on.
  const transfer = {
    disabled: p.approved || p.dataLocked || !p.transferring,
    hint: p.transferring || p.approved || p.dataLocked ? undefined : "Click Transfer to change this",
    clearable: false,
  };
  const playbook = (type: string) =>
    options.filter((o) => o.type.trim().toLowerCase().startsWith(type.toLowerCase())).map((o) => o.name);

  const text = (key: TextKey, label: string): PropertyRow => ({
    key,
    label,
    cell: <TextCell label={label} value={p[key]} disabled={locked} onChange={set(key)} className="pr-4" />,
  });
  const number = (key: TextKey, label: string): PropertyRow => ({
    key,
    label,
    cell: <NumberCell label={label} value={p[key]} disabled={locked} onChange={set(key)} />,
  });
  const flag = (key: FlagKey, label: string, hint?: string, disabled = locked): PropertyRow => ({
    key,
    label,
    cell: <YesNoCell label={label} value={p[key]} disabled={disabled || !!hint} hint={hint} onChange={(v) => change({ [key]: v })} />,
  });
  const pick = (key: TextKey, label: string, list: string[], emptyMessage?: string, extra?: object): PropertyRow => ({
    key,
    label,
    cell: <OptionCell label={label} value={p[key]} options={list} disabled={locked} emptyMessage={emptyMessage} onChange={set(key)} {...extra} />,
  });
  const fixed = (key: string, label: string, value: string, strong = false): PropertyRow => ({
    key,
    label,
    cell: <span className={`block px-2 py-2 text-xs text-secondary ${strong ? "font-semibold" : ""}`}>{value || "–"}</span>,
  });

  const left: PropertyRow[] = [
    fixed("article", "Article", articleNumber(p.classification, articleId), true),
    {
      key: "promoteStatus",
      label: "Promote Status",
      cell: <span className="m-1.5 inline-block rounded bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">{status}</span>,
    },
    { key: "collection", label: "Collection", cell: <ApiOptionCell label="Collection" value={p.collection} source={SEASON_SOURCE} onChange={set("collection")} {...transfer} /> },
    pick("promotionalMonth", "Promotional Month", MONTHS, undefined, transfer),
    {
      key: "timeSchedule",
      label: "Time Schedule",
      cell: (
        <TimeScheduleCell
          value={p.timeSchedule}
          options={schedules.map((s) => s.name)}
          canPick={!transfer.disabled}
          hint={transfer.hint}
          changedCount={Object.keys(p.scheduleDates ?? {}).length}
          approved={!!p.scheduleApproved}
          // Another schedule brings its own dates; this style's changes were for the old one.
          onPick={(timeSchedule) => change({ timeSchedule, scheduleDates: {}, scheduleApproved: false })}
          onOpen={() => (schedule ? setScheduleOpen(true) : undefined)}
        />
      ),
    },
    { key: "category", label: "Category", cell: <ApiOptionCell label="Category" value={p.category} source={CATEGORY_SOURCE} disabled={locked} onChange={set("category")} /> },
    { key: "department", label: "Department", cell: <ApiOptionCell label="Department" value={p.department} source={DEPARTMENT_SOURCE} disabled={locked} onChange={set("department")} /> },
    pick("fit", "Fit", playbook("Fit"), 'Add a "Fit" list in Development Playbook → Others.'),
    text("specialComment", "Special Comment"),
    text("generalComment", "General Comment"),
    fixed("activeColorways", "Active Colorways", colorways.join(", ")),
    {
      key: "sizeChartTemplate",
      label: "Size Chart Template",
      cell: (
        <OptionCell
          label="Size Chart Template"
          value={p.sizeChartTemplate}
          options={templates.map((t) => t.name)}
          disabled={locked}
          onChange={(name) =>
            // The template brings its size range and that range's sizes along.
            change({
              sizeChartTemplate: name,
              ...(name && { sizeRangeId: templates.find((t) => t.name === name)?.sizeRangeId ?? "", sizes: null }),
            })
          }
        />
      ),
    },
    {
      key: "sizeRange",
      label: "Size Range",
      cell: (
        <OptionCell
          label="Size Range"
          value={setup.range?.name ?? ""}
          options={ranges.map((r) => r.name)}
          disabled={locked}
          clearable={false}
          onChange={(name) => change({ sizeRangeId: ranges.find((r) => r.name === name)?.id ?? "", sizes: null })}
        />
      ),
    },
    { key: "sizes", label: "Sizes", cell: <SizesCell range={setup.range} master={master} sizes={setup.sizes} locked={locked} onChange={(sizes) => change({ sizes })} /> },
    number("protoQuantity", "Proto Quantity"),
    number("smsQuantity", "SMS Quantity"),
  ];

  const right: PropertyRow[] = [
    { key: "assignedBranch", label: "Assigned Branch", cell: <ApiOptionCell label="Assigned Branch" value={p.assignedBranch} source={BRANCH_SOURCE} disabled={locked} onChange={set("assignedBranch")} /> },
    pick("supplier", "Supplier", suppliers.map((s) => s.name)),
    fixed("copiedFrom", "Copied From", p.copiedFrom),
    flag("active", "Active", p.cancelled ? "The style is cancelled. Re-activate it first." : undefined),
    text("cancellationReason", "Cancellation Reason"),
    // Stays switchable while it is the only lock, so the page can be unlocked.
    flag("dataLocked", "Data Locked", undefined, p.approved || p.transferring),
    flag("autoProtoRequest", "Auto Proto Request"),
    flag("autoSmsRequest", "Auto SMS Request"),
    flag("autoFfpRequest", "Auto FFP Request"),
    pick("packingCode", "Packing Code", playbook("Packing"), 'Add a "Packing Code" list in Development Playbook → Others.'),
    text("packingComment", "Packing Comment"),
    pick("transportMode", "Transport Mode", playbook("Transport"), 'Add a "Transport Mode" list in Development Playbook → Others.'),
    flag("sustainability", "Sustainability"),
    { key: "fob", label: "FOB", cell: <MoneyCell label="FOB" value={p.fob} disabled={locked} onChange={(fob) => change({ fob })} /> },
    { key: "retailPrice", label: "Retail Price", cell: <MoneyCell label="Retail Price" value={p.retailPrice} disabled={locked} onChange={(retailPrice) => change({ retailPrice })} /> },
    flag("virtualTrial", "Virtual Trial"),
  ];

  const cells = (row: PropertyRow) => (
    <>
      <th scope="row" className="w-[19%] border-r border-light-dark bg-light px-3 py-2 text-left align-top font-semibold text-secondary-dark">
        {row.label}
      </th>
      {/* h-px lets the colored box fill the whole cell */}
      <td className="h-px w-[31%] border-r border-light-dark p-0 align-top last:border-r-0">
        <CommentBox id={row.key} label={row.label} className="h-full">{row.cell}</CommentBox>
      </td>
    </>
  );

  return (
    <div className="overflow-x-auto rounded-lg border border-light-dark bg-white shadow-sm">
      {scheduleOpen && schedule && (
        <StyleScheduleModal
          articleId={articleId}
          schedule={schedule}
          overrides={p.scheduleDates ?? {}}
          // Transfer is not needed for dates; only approval or Data Locked freeze them.
          readOnly={p.approved || p.dataLocked}
          approved={!!p.scheduleApproved}
          onSave={(scheduleDates) => change({ scheduleDates })}
          onApprove={(scheduleApproved, scheduleDates) => change({ scheduleApproved, ...(scheduleDates ? { scheduleDates } : {}) })}
          onClose={() => setScheduleOpen(false)}
        />
      )}
      <table className="w-full min-w-[44rem] table-fixed border-collapse text-xs">
        <tbody>
          {left.map((row, i) => (
            <tr key={row.key} className="border-b border-light-dark last:border-b-0">
              {cells(row)}
              {cells(right[i])}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
