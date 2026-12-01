"use client";

import PickerModal from "@/src/components/admin/StyleWorkspace/shared/PickerModal";
import { Button } from "@/src/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { yupResolver } from "@hookform/resolvers/yup";
import Image from "next/image";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { IArticleItem } from "../data/mockStyleData";
import NewFromStyleForm from "./Form/NewFromStyleForm";
import { NewFromStyleFormType, newFromStyleSchema } from "./Schema";
import { NewFromStyleProps } from "./types";
import { OTHER_SEASON_STYLES, OTHER_SEASONS, toFormValues } from "./utils/newFromStyleData";

const Img = ({ a }: { a: IArticleItem }) =>
  a.image ? <Image src={a.image} alt={a.style} width={48} height={48} className="size-12 rounded object-cover" /> : null;

/** New From Style (pick → configure), Move From and Move to (PDF p.48–50). */
export default function NewFromStyle({ mode, articles, categoryName, departmentName, seasonName, onCreate, onMoveIn, onMoveOut, onClose }: NewFromStyleProps) {
  const [source, setSource] = useState<IArticleItem>();
  const [moving, setMoving] = useState<IArticleItem[]>();
  const [target, setTarget] = useState(OTHER_SEASONS.find((s) => s !== seasonName) ?? OTHER_SEASONS[0]);
  const methods = useForm<NewFromStyleFormType>({ resolver: yupResolver(newFromStyleSchema) });

  const close = () => {
    setSource(undefined);
    setMoving(undefined);
    onClose();
  };

  const columns = [
    { header: "Style", render: (a: IArticleItem) => a.style },
    { header: "Image", render: (a: IArticleItem) => <Img a={a} /> },
    { header: "Style Type", render: () => "Apparel" },
    { header: "Active", render: () => <input type="checkbox" checked readOnly aria-label="Active" /> },
    { header: "Category", render: () => categoryName },
    { header: "Department", render: () => departmentName },
    { header: "Fit", render: (a: IArticleItem) => a.fit },
    { header: "Season", render: () => seasonName },
  ];

  return (
    <>
      {mode === "new" && !source && (
        <PickerModal
          open
          single
          title="New from Style"
          rows={articles}
          rowKey={(a) => a.style}
          searchText={(a) => `${a.style} ${a.fit} ${a.fabric}`}
          columns={columns}
          onSave={([a]) => {
            methods.reset(toFormValues(a));
            setSource(a);
          }}
          onClose={close}
        />
      )}

      <Dialog open={mode === "new" && !!source} onOpenChange={(o) => !o && close()}>
        <DialogContent className="max-h-[92vh] overflow-y-auto bg-white sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>New from Style</DialogTitle>
          </DialogHeader>
          {source && (
            <FormProvider {...methods}>
              <NewFromStyleForm
                source={source}
                onCancel={close}
                onSubmit={(d) => {
                  onCreate(source, d);
                  close();
                }}
              />
            </FormProvider>
          )}
        </DialogContent>
      </Dialog>

      {mode === "move-from" && (
        <PickerModal
          open
          title="Move from"
          rows={OTHER_SEASON_STYLES.filter((o) => !articles.some((a) => a.style === o.style))}
          rowKey={(a) => a.style}
          searchText={(a) => a.style}
          description="Search the style number, tick it and Save — the article moves into this season/category."
          columns={[
            { header: "Style", render: (a: IArticleItem) => a.style },
            { header: "Code", render: (a: IArticleItem) => a.style },
            { header: "Style Type", render: () => "Apparel" },
            { header: "Active", render: () => <input type="checkbox" checked readOnly aria-label="Active" /> },
            { header: "Carry Over", render: () => <input type="checkbox" readOnly checked={false} aria-label="Carry over" /> },
            { header: "Main Class", render: () => categoryName },
          ]}
          onSave={(rows) => {
            onMoveIn(rows);
            close();
          }}
          onClose={close}
        />
      )}

      {mode === "move-to" && !moving && (
        <PickerModal
          open
          title="Move to — select articles"
          rows={articles}
          rowKey={(a) => a.style}
          searchText={(a) => a.style}
          columns={columns}
          saveLabel="Next"
          onSave={setMoving}
          onClose={close}
        />
      )}
      <Dialog open={mode === "move-to" && !!moving} onOpenChange={(o) => !o && close()}>
        <DialogContent className="bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Move {moving?.length} article(s) to</DialogTitle>
          </DialogHeader>
          <label className="grid gap-1 text-sm">
            Season
            <select value={target} onChange={(e) => setTarget(e.target.value)} className="h-11 rounded-md border border-light-dark bg-light px-2">
              {OTHER_SEASONS.filter((s) => s !== seasonName).map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={close}>Cancel</Button>
            <Button
              type="button"
              className="bg-primary text-white hover:bg-primary/90"
              onClick={() => {
                if (moving) onMoveOut(moving, target);
                close();
              }}
            >
              Move
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
