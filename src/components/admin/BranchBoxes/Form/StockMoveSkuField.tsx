"use client";

import { useAllStyles } from "@/src/components/admin/StyleWorkspace/hooks/useAllStyles";
import { useWorkspacesOf } from "@/src/components/admin/StyleWorkspace/hooks/useWorkspaceStore";
import ControlledSelectField from "@/src/components/shared/FromController/ControlledSelectField";
import InputLabel from "@/src/components/shared/InputLabel";
import { IBranchBox, STOCK_MOVE_SIGN } from "@/src/types/branchBox";
import { useEffect, useRef } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { StockMoveFormType } from "../Schema";

const uniq = (list: string[]) => [...new Set(list)];
const opts = (list: string[]) => list.map((v) => ({ label: v, value: v }));

/**
 * Style → Colorway → Size. Putting in offers the style's SKUs; taking out
 * offers only what the Box holds (with the pieces in it).
 */
export default function StockMoveSkuField({ box }: { box: IBranchBox }) {
  const { control, setValue } = useFormContext<StockMoveFormType>();
  const [reason, rawArticle, rawColorway] = useWatch({ control, name: ["reason", "articleId", "colorway"] });
  // The shared select turns "212632" / "5001" into numbers; codes are text here.
  const articleId = String(rawArticle ?? "");
  const colorway = String(rawColorway ?? "");
  const out = STOCK_MOVE_SIGN[reason] < 0;

  const styles = useAllStyles();
  const [selected] = useWorkspacesOf(articleId ? [articleId] : []);
  const skus = out
    ? box.items.map((i) => ({ ...i, active: true }))
    : (selected?.ws.styleSkus ?? []).map((s) => ({ ...s, articleId }));

  const styleOptions = out ? uniq(box.items.map((i) => i.articleId)) : styles.map((s) => s.style);
  const ofStyle = skus.filter((s) => String(s.articleId) === articleId && s.active);
  const colorways = uniq(ofStyle.map((s) => s.colorway));
  const sizes = ofStyle.filter((s) => String(s.colorway) === colorway);
  const held = (size: string) =>
    box.items.find((i) => i.articleId === articleId && i.colorway === colorway && i.size === String(size))?.qty ?? 0;

  // A new movement, style or colorway clears the choices below it.
  const prev = useRef({ reason, articleId, colorway });
  useEffect(() => {
    const was = prev.current;
    prev.current = { reason, articleId, colorway };
    if (was.reason !== reason) (["articleId", "colorway", "size"] as const).forEach((n) => setValue(n, ""));
    else if (was.articleId !== articleId) (["colorway", "size"] as const).forEach((n) => setValue(n, ""));
    else if (was.colorway !== colorway) setValue("size", "");
  }, [reason, articleId, colorway, setValue]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div>
        <InputLabel label="Style" required />
        <ControlledSelectField name="articleId" placeholder={styleOptions.length ? "Pick a style" : "Box is empty"} options={opts(styleOptions)} className="bg-light" />
      </div>
      <div>
        <InputLabel label="Colorway" required />
        <ControlledSelectField
          name="colorway"
          placeholder={articleId && !colorways.length ? "Style has no active SKUs" : "Pick a colorway"}
          options={opts(colorways)}
          className="bg-light"
        />
      </div>
      <div>
        <InputLabel label="Size" required />
        <ControlledSelectField
          name="size"
          placeholder="Pick a size"
          options={sizes.map((s) => ({ label: `${s.size} · ${held(s.size)} in box`, value: s.size }))}
          className="bg-light"
        />
      </div>
    </div>
  );
}
