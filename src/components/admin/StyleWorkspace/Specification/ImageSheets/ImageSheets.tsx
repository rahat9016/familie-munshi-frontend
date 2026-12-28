"use client";

import { useUrlParam } from "@/src/hooks/useUrlParam";
import { IImageDataSheet } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso, patchById } from "@/src/utils/createLocalStore";
import { CheckCircle2, Copy, Plus, X } from "lucide-react";
import { toast } from "react-toastify";
import { useStyleProperties } from "../../hooks/useStyleProperties";
import { updateWorkspace, useWorkspace } from "../../hooks/useWorkspaceStore";
import { labeledImages } from "../../Properties/utils/imageSets";
import SectionCard from "../../shared/SectionCard";
import StatusPill from "../../shared/StatusPill";
import { dateTime } from "../../utils/workspaceUtils";
import ImageSheetViewer from "./ImageSheetViewer";

const TH = "border-b border-light-dark px-3 py-2 text-left text-xs font-semibold text-secondary whitespace-nowrap";
const TD = "border-b border-light-dark/60 px-3 py-2 text-xs text-secondary align-top";
const USER = "Md Shah Miran Munshi";

/** Specification → Image (PDF p.33). */
export default function ImageSheetsPage({ articleId }: { articleId: string }) {
  const { imageSheets } = useWorkspace(articleId);
  const { p } = useStyleProperties(articleId);
  const [openId, setOpenId] = useUrlParam("sheet");
  const patch = (id: string, p: Partial<IImageDataSheet>) =>
    updateWorkspace(articleId, (ws) => ({ imageSheets: patchById(ws.imageSheets, id, { ...p, modifiedAt: nowIso(), modifiedBy: USER }) }));

  const open = imageSheets.find((s) => s.id === openId);
  if (open) return <ImageSheetViewer sheet={open} onChange={(images) => patch(open.id, { images })} onBack={() => setOpenId(undefined)} />;

  const create = () => {
    if (!labeledImages(p.imageSets).length) toast.info("No picture has a label yet. Give one with the Label button in Design → Properties.");
    const sheet: IImageDataSheet = {
      id: newLocalId("img"),
      name: `Image Data Sheet ${imageSheets.length + 1}`,
      description: "",
      phase: "Sample",
      state: "DRAFT",
      images: labeledImages(p.imageSets),
      modifiedAt: nowIso(),
      modifiedBy: USER,
    };
    updateWorkspace(articleId, (ws) => ({ imageSheets: [...ws.imageSheets, sheet] }));
    toast.success("Image data sheet created from the Properties images");
  };

  return (
    <SectionCard
      title="Image Data Sheets"
      actions={
        <button type="button" onClick={create} className="inline-flex h-9 items-center gap-1 rounded-md bg-primary px-3 text-xs font-semibold text-white hover:bg-primary/90">
          <Plus className="size-3.5" /> New Image Data Sheet
        </button>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[60rem] border-collapse">
          <thead className="bg-[#E3E8F2]">
            <tr>{["Image Data Sheet", "Description", "Labeled Images", "Phase", "State", "Modified", "Modified By", "Actions"].map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {imageSheets.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-sm text-secondary-gary">No image data sheets yet.</td></tr>}
            {imageSheets.map((s) => (
              <tr key={s.id}>
                <td className={TD}><button type="button" onClick={() => setOpenId(s.id)} className="text-primary hover:underline">{s.name}</button></td>
                <td className={TD}>{s.description}</td>
                <td className={TD}>
                  <div className="flex max-w-80 flex-wrap gap-1">
                    {s.images.map((im, n) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={im.src + n} src={im.src} alt={im.label} title={im.label} className="size-12 rounded border border-light-dark object-cover" />
                    ))}
                  </div>
                </td>
                <td className={TD}>{s.phase}</td>
                <td className={TD}><StatusPill value={s.state} /></td>
                <td className={TD}>{dateTime(s.modifiedAt)}</td>
                <td className={`${TD} text-primary`}>{s.modifiedBy}</td>
                <td className={TD}>
                  <div className="flex gap-1">
                    <button type="button" title="Approve" onClick={() => patch(s.id, { state: "APPROVED" })} className="text-secondary-gary hover:text-emerald-600"><CheckCircle2 className="size-4" /></button>
                    <button type="button" title="Copy" onClick={() => updateWorkspace(articleId, (ws) => ({ imageSheets: [...ws.imageSheets, { ...s, id: newLocalId("img"), name: `${s.name} (copy)`, state: "DRAFT" }] }))} className="text-secondary-gary hover:text-primary"><Copy className="size-4" /></button>
                    <button type="button" title="Delete" onClick={() => updateWorkspace(articleId, (ws) => ({ imageSheets: ws.imageSheets.filter((x) => x.id !== s.id) }))} className="text-rose-500 hover:text-rose-700"><X className="size-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
