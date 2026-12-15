"use client";

import { useUrlTab } from "@/src/hooks/useUrlParam";
import { Checkbox } from "@/src/components/ui/checkbox";
import { cn } from "@/src/lib/utils";
import { IDataSheetRef, ISupplierRequest } from "@/src/types/styleWorkspace";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useState } from "react";
import PickerModal from "../../../shared/PickerModal";
import SectionCard, { InfoGrid } from "../../../shared/SectionCard";
import StatusPill from "../../../shared/StatusPill";
import { dateTime } from "../../../utils/workspaceUtils";
import { DISCLAIMER } from "../utils/supplierRequestFormData";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary";

const PACKAGE_TABS = ["Data Package", "Cover Sheet"] as const;

/** Data Package (data sheets to print) + Cover Sheet (message, disclaimer). */
export default function DataPackage({
  articleId,
  sr,
  dataSheets,
  onChange,
  onBack,
}: {
  articleId: string;
  sr: ISupplierRequest;
  dataSheets: IDataSheetRef[];
  onChange: (p: Partial<ISupplierRequest>) => void;
  onBack: () => void;
}) {
  const [tab, setTab] = useUrlTab("packageTab", PACKAGE_TABS);
  const [picking, setPicking] = useState(false);
  const selected = dataSheets.filter((d) => sr.dataSheetIds.includes(d.id));
  const packageName = `${sr.dataPackageTemplate} - ${articleId}: ${sr.supplier}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to setup" className="inline-flex size-9 items-center justify-center rounded-lg border border-light-dark bg-white text-secondary-gary hover:text-primary">
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex gap-4 border-b border-light-dark">
          {PACKAGE_TABS.map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)} className={cn("-mb-px border-b-2 px-2 py-2 text-sm font-semibold", tab === t ? "border-sky-600 text-sky-700" : "border-transparent text-secondary-gary")}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "Data Package" ? (
        <>
          <SectionCard title="Properties" bodyClassName="p-4">
            <InfoGrid
              cols={2}
              rows={[
                { label: "Data Package", value: packageName },
                {
                  label: "Include Cover Sheet",
                  value: <Checkbox checked={sr.includeCoverSheet} onCheckedChange={(c) => onChange({ includeCoverSheet: c === true })} aria-label="Include cover sheet" />,
                },
                { label: "Template", value: sr.dataPackageTemplate },
                { label: "Cover Sheet View", value: "Default HQ - WS coversheet" },
              ]}
            />
          </SectionCard>
          <SectionCard
            title="Data Sheets"
            actions={
              <button type="button" onClick={() => setPicking(true)} className="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700">
                <Plus className="size-3.5" /> Select Data Sheets
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[52rem] border-collapse">
                <thead className="bg-[#E3E8F2]">
                  <tr>{["Data Sheet", "Type", "Description", "Phase", "State", "State Modified Date", "State Modified By", "Product", ""].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {selected.length === 0 && (
                    <tr><td colSpan={9} className="p-8 text-center text-sm text-secondary-gary">No data sheets — the PDF will only contain the cover sheet and samples.</td></tr>
                  )}
                  {selected.map((d) => (
                    <tr key={d.id}>
                      <td className={`${TD} text-primary`}>{d.name}</td>
                      <td className={TD}>{d.type}</td>
                      <td className={TD}>{d.description}</td>
                      <td className={TD}>{d.phase}</td>
                      <td className={TD}><StatusPill value={d.state} /></td>
                      <td className={TD}>{dateTime(d.modifiedAt)}</td>
                      <td className={TD}>{d.modifiedBy}</td>
                      <td className={TD}>{articleId}</td>
                      <td className={`${TD} w-8`}>
                        <button type="button" aria-label={`Remove ${d.name}`} onClick={() => onChange({ dataSheetIds: sr.dataSheetIds.filter((x) => x !== d.id) })} className="text-rose-500 hover:text-rose-700">
                          <X className="size-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </>
      ) : (
        <SectionCard bodyClassName="space-y-4 p-5">
          <div className="grid gap-2 rounded-md bg-light p-3 text-sm md:grid-cols-2">
            <b className="text-secondary">{articleId}</b>
            <b className="text-secondary">{packageName}</b>
            <span className="text-secondary-gary">Data Package: {packageName}</span>
            <span className="text-secondary-gary">Description: {sr.name}</span>
          </div>
          <div>
            <h3 className="mb-1 text-base font-semibold text-secondary">Message</h3>
            <textarea
              value={sr.coverMessage}
              onChange={(e) => onChange({ coverMessage: e.target.value })}
              placeholder="Message"
              maxLength={1000}
              className="h-28 w-full rounded-md border border-light-dark bg-light p-3 text-sm outline-none focus:border-primary"
            />
          </div>
          <div>
            <h3 className="mb-1 text-base font-semibold text-secondary">Disclaimer Text</h3>
            {DISCLAIMER.map((p) => <p key={p} className="text-sm italic text-secondary-gary">{p}</p>)}
          </div>
        </SectionCard>
      )}

      {picking && (
        <PickerModal
          open
          title="Select Data Sheets"
          rows={dataSheets}
          rowKey={(d) => d.id}
          initialSelected={sr.dataSheetIds}
          searchText={(d) => `${d.name} ${d.type} ${d.description}`}
          columns={[
            { header: "Data Sheet", render: (d) => d.name },
            { header: "Description", render: (d) => d.description },
            { header: "Type", render: (d) => d.type },
            { header: "Phase", render: (d) => d.phase },
            { header: "State", render: (d) => <StatusPill value={d.state} /> },
            { header: "State Modified Date", render: (d) => dateTime(d.modifiedAt) },
            { header: "State Modified By", render: (d) => d.modifiedBy },
          ]}
          onSave={(rows) => {
            onChange({ dataSheetIds: rows.map((r) => r.id) });
            setPicking(false);
          }}
          onClose={() => setPicking(false)}
        />
      )}
    </div>
  );
}
