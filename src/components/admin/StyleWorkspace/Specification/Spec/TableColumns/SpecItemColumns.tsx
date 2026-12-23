import { CommentGridColumn } from "@/src/components/admin/shared/CommentGrid/CommentGrid";
import InlineTextCell from "@/src/components/admin/SizeChart/shared/InlineTextCell";
import RowActionsMenu from "@/src/components/shared/RowActionsMenu/RowActionsMenu";
import { ISpecItem, ISpecSheet } from "@/src/types/styleWorkspace";
import { Copy, ImageMinus, ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { SpecRow } from "../types";
import { IMAGE_KEY, specFieldsOf } from "../utils/specFields";

type Column = CommentGridColumn<SpecRow>;

export interface SpecItemActions {
  onPatch: (row: SpecRow, patch: Partial<ISpecItem>) => void;
  onPreview: (row: SpecRow) => void;
  onPickImage: (row: SpecRow) => void;
  onRemoveImage: (row: SpecRow) => void;
  onReset: (row: SpecRow) => void;
  onCopy: (row: SpecRow) => void;
  onDelete: (row: SpecRow) => void;
}

/** Spec sheet rows: Spec Item, (Image), data columns, Actions (review of Spec 10.12.26). */
export const GetSpecItemColumns = (sheet: ISpecSheet, a: SpecItemActions): Column[] => {
  const wash = sheet.specType === "Wash Test";

  const specItem: Column = {
    key: "specItem",
    header: "Spec Item",
    minWidth: "min-w-40",
    filterValue: (r) => r.specItem,
    render: (r) => (
      <InlineTextCell
        multiline
        value={r.specItem}
        maxLength={200}
        className="text-xs text-primary"
        ariaLabel="Spec item"
        onCommit={(specItem) => a.onPatch(r, { specItem })}
      />
    ),
  };

  const image: Column = {
    key: IMAGE_KEY,
    header: "Image",
    align: "center",
    minWidth: "min-w-32",
    noPadding: true,
    filterValue: (r) => (r.image ? "With picture" : "No picture"),
    render: (r) =>
      r.image ? (
        <button
          type="button"
          title="Click to enlarge"
          aria-label={`Enlarge picture of ${r.specItem || "row"}`}
          onClick={() => a.onPreview(r)}
          className="block size-full min-h-24 cursor-zoom-in bg-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.image} alt={r.specItem} className="size-full max-h-40 min-h-24 object-contain" />
        </button>
      ) : (
        <button
          type="button"
          title="Add picture"
          aria-label={`Add picture to ${r.specItem || "row"}`}
          onClick={() => a.onPickImage(r)}
          className="flex size-full min-h-12 items-center justify-center text-secondary-gary/60 hover:text-primary"
        >
          <ImagePlus className="size-5" />
        </button>
      ),
  };

  const data: Column[] = specFieldsOf(sheet).map((f) => {
    const edit = f.edit;
    return {
      key: f.key,
      header: f.header,
      align: edit ? undefined : "right",
      minWidth: f.numeric || !edit ? "min-w-24" : "min-w-36",
      filterValue: f.value,
      render: (r) =>
        edit ? (
          <InlineTextCell
            multiline={!f.numeric}
            numeric={f.numeric}
            align={f.numeric ? "center" : "left"}
            value={f.value(r)}
            maxLength={f.numeric ? 10 : 1000}
            placeholder=""
            className="text-xs"
            ariaLabel={`${f.header} · ${r.specItem}`}
            onCommit={(v) =>
              a.onPatch(
                r,
                "field" in edit
                  ? { [edit.field]: v }
                  : { comments: r.comments.map((x, n) => (n === edit.comment ? v : x)) }
              )
            }
          />
        ) : (
          <span className="block px-2 py-1.5 text-xs text-secondary">{f.value(r)}</span>
        ),
    };
  });

  const actions: Column = {
    key: "actions",
    header: "Actions",
    align: "right",
    commentable: false,
    render: (r) => (
      <RowActionsMenu
        label={`Actions for ${r.specItem || "row"}`}
        actions={[
          { key: "picture", label: r.image ? "Change picture" : "Add picture", icon: ImagePlus, onSelect: () => a.onPickImage(r), hidden: wash },
          { key: "removePicture", label: "Remove picture", icon: ImageMinus, onSelect: () => a.onRemoveImage(r), hidden: wash || !r.image },
          { key: "reset", label: "Reset values", icon: RotateCcw, onSelect: () => a.onReset(r) },
          { key: "copy", label: "Copy", icon: Copy, onSelect: () => a.onCopy(r) },
          { key: "delete", label: "Delete", icon: Trash2, onSelect: () => a.onDelete(r), variant: "danger" },
        ]}
      />
    ),
  };

  return [specItem, ...(wash ? [] : [image]), ...data, actions];
};
