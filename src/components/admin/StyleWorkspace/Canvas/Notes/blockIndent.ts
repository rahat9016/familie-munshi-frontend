import { Extension } from "@tiptap/react";

const TYPES = ["paragraph", "heading"];
const STEP = 24;
const MAX = 8;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    blockIndent: {
      /** Indent (+1) or outdent (-1) the selected paragraphs. */
      shiftIndent: (delta: number) => ReturnType;
    };
  }
}

/** Indentation for paragraphs and headings (lists nest on their own). */
export const BlockIndent = Extension.create({
  name: "blockIndent",

  addGlobalAttributes() {
    return [
      {
        types: TYPES,
        attributes: {
          indent: {
            default: 0,
            parseHTML: (el) =>
              Math.min(MAX, Math.round((parseInt(el.style.marginLeft, 10) || 0) / STEP)),
            renderHTML: ({ indent }) =>
              indent ? { style: `margin-left: ${indent * STEP}px` } : {},
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      shiftIndent:
        (delta) =>
        ({ state, tr, dispatch }) => {
          state.doc.nodesBetween(state.selection.from, state.selection.to, (node, pos) => {
            if (!TYPES.includes(node.type.name)) return;
            const indent = Math.max(0, Math.min(MAX, (node.attrs.indent ?? 0) + delta));
            tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent });
          });
          dispatch?.(tr);
          return true;
        },
    };
  },
});
