"use client";

import { Crop, FlipHorizontal2, FlipVertical2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { ProductDesigner } from "../hooks/useProductDesigner";
import { DesignImage } from "../types";
import { fromInches, toInches } from "../utils/designElements";
import { paletteOf, removeBackground, replaceColor } from "../utils/designImage";
import { ColorPick, CommonTools, NumberBox, PanelFooter, PanelShell, RotationRow, Row, Toggle, ToolButton, UndoRedo } from "./PanelControls";

const CROP_SIDES = ["Top", "Right", "Bottom", "Left"] as const;

/** Edit Upload: size, colours, background, crop, flip, rotation (client p.8). */
export default function EditUploadPanel({ el, designer, onChangeProduct }: { el: DesignImage; designer: ProductDesigner; onChangeProduct: () => void }) {
  const [palette, setPalette] = useState<string[]>([]);
  const [cropping, setCropping] = useState(false);
  const [busy, setBusy] = useState(false);
  const recolor = useRef<{ from: string } | null>(null);
  const colorInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    paletteOf(el.src, 4)
      .then((p) => alive && setPalette(p))
      .catch(() => alive && setPalette([]));
    return () => {
      alive = false;
    };
  }, [el.src]);

  const ratio = el.w / el.h;
  const run = async (task: () => Promise<Partial<DesignImage>>) => {
    setBusy(true);
    try {
      designer.patch(el.id, await task());
    } catch {
      toast.error("This picture can't be changed here");
    } finally {
      setBusy(false);
    }
  };

  return (
    <PanelShell title="Edit Upload" onClose={() => designer.setPanel(null)} footer={<PanelFooter designer={designer} onChangeProduct={onChangeProduct} />}>
      <Row label="Upload Size" hint="Width × Height">
        <NumberBox label="Width in inches" unit="in" value={toInches(el.w)} onChange={(v) => v > 0 && designer.patch(el.id, { w: fromInches(v), h: fromInches(v) / ratio })} />
        <span className="text-xs text-gray-400">×</span>
        <NumberBox label="Height in inches" unit="in" value={toInches(el.h)} onChange={(v) => v > 0 && designer.patch(el.id, { h: fromInches(v), w: fromInches(v) * ratio })} />
      </Row>
      <Row label="Edit Colors" hint={el.oneColor ? "Off while the picture is one colour" : "Click a colour to change it"}>
        {palette.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Change colour ${c}`}
            disabled={busy || !!el.oneColor}
            onClick={() => {
              recolor.current = { from: c };
              colorInput.current?.click();
            }}
            style={{ background: c }}
            className="size-5 rounded-full border border-gray-300 disabled:opacity-40"
          />
        ))}
        <input
          ref={colorInput}
          type="color"
          className="sr-only"
          aria-hidden
          tabIndex={-1}
          onChange={(e) => {
            const from = recolor.current?.from;
            const to = e.target.value;
            if (from) void run(async () => ({ src: await replaceColor(el.src, from, to) }));
          }}
        />
      </Row>
      <Row label="Make One Color">
        {el.oneColor && <ColorPick label="One colour" value={el.oneColor} onChange={(c) => designer.patch(el.id, { oneColor: c })} />}
        <Toggle label="Make One Color" on={!!el.oneColor} onChange={(on) => designer.patch(el.id, { oneColor: on ? "#111111" : "" })} />
      </Row>
      <Row label="Remove Background Color">
        <Toggle
          label="Remove Background Color"
          on={el.removeBg}
          onChange={(on) => void run(async () => (on ? { removeBg: true, src: await removeBackground(el.src) } : { removeBg: false, src: el.original }))}
        />
      </Row>
      <div className="flex items-start justify-between gap-2 py-3">
        <div className="flex flex-wrap items-start gap-3">
          <CommonTools el={el} designer={designer} />
          <div className="flex flex-col items-center gap-0.5">
            <div className="flex gap-1">
              <ToolButton label="Flip horizontal" active={el.flipX} onClick={() => designer.patch(el.id, { flipX: !el.flipX })}>
                <FlipHorizontal2 size={15} />
              </ToolButton>
              <ToolButton label="Flip vertical" active={el.flipY} onClick={() => designer.patch(el.id, { flipY: !el.flipY })}>
                <FlipVertical2 size={15} />
              </ToolButton>
            </div>
            <span className="text-[10px] text-gray-500">Flip</span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <ToolButton label="Crop" active={cropping} onClick={() => setCropping((c) => !c)}>
              <Crop size={15} />
            </ToolButton>
            <span className="text-[10px] text-gray-500">Crop</span>
          </div>
        </div>
        <UndoRedo designer={designer} />
      </div>
      {cropping && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 py-2">
          {CROP_SIDES.map((side, i) => (
            <label key={side} className="flex items-center gap-2 text-[11px] text-gray-600">
              <span className="w-10">{side}</span>
              <input
                type="range"
                min={0}
                max={45}
                value={el.crop[i]}
                aria-label={`Crop ${side}`}
                onPointerDown={() => designer.patch(el.id, { crop: [...el.crop] as DesignImage["crop"] })}
                onChange={(e) => {
                  const crop = [...el.crop] as DesignImage["crop"];
                  crop[i] = Number(e.target.value);
                  designer.patch(el.id, { crop }, true);
                }}
                className="flex-1 accent-primary"
              />
            </label>
          ))}
        </div>
      )}
      <RotationRow el={el} designer={designer} />
    </PanelShell>
  );
}
