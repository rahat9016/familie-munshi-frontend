"use client";

import { productSections } from "@/src/components/home/data/homeData";
import { getMegaMenu } from "@/src/components/layout/rootLayout/Header/megaMenuData";
import { COMMENT_COLORS } from "@/src/components/shared/CellComment/commentColors";
import { cn } from "@/src/lib/utils";
import { IDetailAnswer, IStyleProperties } from "@/src/types/styleProperties";
import { textColorOn } from "@/src/utils/hexColor";
import { ReactNode } from "react";
import MultiSelectCell from "../shared/MultiSelectCell";
import CommentBox from "./Cells/CommentBox";
import HexColorField from "./Cells/HexColorField";
import { TextCell } from "./Cells/InputCells";
import LinkedStylesCell from "./Cells/LinkedStylesCell";
import OptionCell, { YesNoCell } from "./Cells/OptionCell";
import { IStyleMarketing } from "./hooks/useStyleMarketing";
import { PropertySectionProps } from "./types";
import { pprOf, pprTone } from "./utils/money";

const menuNames = (menu: string) => [...new Set(getMegaMenu(menu).columns.flatMap((c) => c.items.map((i) => i.label)))];
const TEAMWEAR = menuNames("Custom-Teamwear");
const RENT_A_DRESS = menuNames("Rent-a-Dress");
/** Product rows of the website's front page. */
const PROMOTIONAL_HEADERS = productSections.map((s) => s.title);

const PPR_TONES = { red: "bg-red-100 text-red-700", yellow: "bg-yellow-100 text-yellow-800", green: "bg-emerald-100 text-emerald-700" };

const Row = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="flex border-b border-light-dark">
    <span className="w-2/5 shrink-0 border-r border-light-dark bg-light px-3 py-2 font-semibold text-secondary-dark">{label}</span>
    <CommentBox id={id} label={label} className="min-w-0 flex-1">{children}</CommentBox>
  </div>
);

const Automatic = ({ lines, hint }: { lines: string[]; hint: string }) => (
  <div className="space-y-1 px-2 py-2 text-secondary">
    {lines.length ? lines.map((l) => <p key={l}>{l}</p>) : <p className="text-secondary-gary/70">{hint}</p>}
  </div>
);

export default function MarketingInfo({ articleId, p, locked, change, marketing }: PropertySectionProps & { marketing: IStyleMarketing }) {
  const ppr = pprOf(p.fob, p.retailPrice);

  const text = (key: "handfeel" | "fabricStability", label: string) => (
    <Row id={key} label={label}>
      <TextCell label={label} value={p[key]} disabled={locked} onChange={(v) => change({ [key]: v })} className="pr-4" />
    </Row>
  );
  const styles = (key: "variations" | "betterTogether" | "recommendations", label: string) => (
    <Row id={key} label={label}>
      <LinkedStylesCell articleId={articleId} label={label} value={p[key]} locked={locked} onChange={(v) => change({ [key]: v })} />
    </Row>
  );
  const several = (key: "customTeamwear" | "rentADress", label: string, options: string[]) => (
    <Row id={key} label={label}>
      {locked ? <p className="px-2 py-2 text-secondary">{p[key] || "–"}</p> : <MultiSelectCell label={label} value={p[key]} options={options} onChange={(v) => change({ [key]: v })} />}
    </Row>
  );
  const detail = (id: string, patch: Partial<IDetailAnswer>) =>
    change((c: IStyleProperties) => ({ details: c.details.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));

  return (
    <section className="overflow-hidden rounded-lg border border-light-dark bg-white shadow-sm">
      <h3 className="border-b border-light-dark bg-[#FEF9E7] px-4 py-3 text-lg font-bold text-secondary-dark">Marketing Info</h3>
      <div className="grid grid-cols-1 text-xs md:grid-cols-2">
        <div className="border-light-dark md:border-r">
          <Row id="fabricDescription" label="Fabric Description">
            <Automatic lines={marketing.fabricDescription} hint="Filled from the BOM rows with a Key Material Title" />
          </Row>
          <Row id="fabricComposition" label="Fabric Composition">
            <Automatic lines={marketing.fabricComposition} hint="Filled from the BOM rows with a Key Material Title" />
          </Row>
          {text("handfeel", "Handfeel")}
          {text("fabricStability", "Fabric Stability")}

          <div className="border-b border-light-dark px-3 py-2">
            <p className="font-semibold text-secondary-dark">Care Instructions:</p>
            {marketing.careByLanguage.length ? (
              <div className="mt-1 space-y-1 text-secondary">
                {marketing.careByLanguage.map((c) => (
                  <p key={c.language}>
                    <span className="font-semibold">{c.language}:</span> {c.text}
                  </p>
                ))}
              </div>
            ) : (
              <p className="mt-1 text-secondary-gary/70">Filled from the care labels of the BOM</p>
            )}
          </div>

          <div className="px-3 py-2">
            <p className="text-sm font-semibold text-secondary-dark">Details:</p>
            <ol className="mt-1 space-y-3">
              {p.details.map((d, i) => (
                <li key={d.id} className="space-y-1">
                  <div className="flex items-start gap-1">
                    <span className="py-1.5 font-semibold text-secondary">{i + 1}.</span>
                    <TextCell label={`Question ${i + 1}`} value={d.question} disabled={locked} onChange={(question) => detail(d.id, { question })} className="font-semibold" />
                  </div>
                  <div className="ml-4 rounded border border-light-dark" style={{ background: d.color || undefined }}>
                    <TextCell
                      label={`Answer ${i + 1}`}
                      value={d.answer}
                      disabled={locked}
                      placeholder="Write the answer…"
                      onChange={(answer) => detail(d.id, { answer })}
                      className={cn("min-h-12", textColorOn(d.color) && "text-white placeholder:text-white/60 focus:bg-black/10")}
                    />
                    {!locked && (
                      <div className="flex flex-wrap items-center justify-end gap-1 px-2 pb-1.5">
                        {COMMENT_COLORS.map((c) => (
                          <button
                            key={c.label}
                            type="button"
                            title={`Color: ${c.label}`}
                            aria-label={`Answer ${i + 1} color ${c.label}`}
                            aria-pressed={d.color === c.value}
                            onClick={() => detail(d.id, { color: c.value })}
                            style={{ background: c.value || "#FFFFFF" }}
                            className={cn("size-4 rounded-sm border", d.color === c.value ? "border-sky-600 ring-1 ring-sky-400" : "border-gray-300")}
                          />
                        ))}
                        {/* Own color (hex) — the website shows it too. */}
                        <span className="ml-1 border-l border-gray-300 pl-1.5">
                          <HexColorField label={`Answer ${i + 1} color`} value={d.color} onChange={(color) => detail(d.id, { color })} />
                        </span>
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div>
          {styles("variations", "Variations of this style")}
          {styles("betterTogether", "Better Together")}
          {styles("recommendations", "Recommendations")}
          {several("customTeamwear", "Custom-Teamwear", TEAMWEAR)}
          {several("rentADress", "Rent-a-Dress", RENT_A_DRESS)}
          <Row id="ppr" label="PPR">
            <span title="FOB ÷ Retail Price, both converted to US dollars" className="inline-block px-2 py-1.5">
              {ppr === null ? (
                <span className="text-secondary-gary/70">Needs FOB and Retail Price</span>
              ) : (
                <b className={cn("rounded px-2.5 py-0.5", PPR_TONES[pprTone(ppr)])}>{ppr.toFixed(2)}</b>
              )}
            </span>
          </Row>
          <Row id="goldenDraw" label="Golden-Draw">
            <YesNoCell label="Golden-Draw" value={p.goldenDraw} disabled={locked} onChange={(goldenDraw) => change({ goldenDraw })} />
          </Row>
          <Row id="promotionalHeader" label="Promotional Header">
            <OptionCell label="Promotional Header" value={p.promotionalHeader} options={PROMOTIONAL_HEADERS} disabled={locked} onChange={(promotionalHeader) => change({ promotionalHeader })} />
          </Row>
          <p className="px-3 pt-3 font-semibold text-secondary-dark">Print on Care Label</p>
          {(
            [
              ["designedIn", "Designed in"],
              ["address", "Address"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex px-3 py-1">
              <span className="w-28 shrink-0 py-1.5 pl-3 font-semibold text-secondary-dark">{label}</span>
              <CommentBox id={key} label={label} className="flex-1">
                <TextCell label={label} value={p[key]} disabled={locked} onChange={(v) => change({ [key]: v })} className="pr-4" />
              </CommentBox>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
