"use client";

import { ICanvasNote } from "@/src/types/styleWorkspace";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyleKit } from "@tiptap/extension-text-style";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { X } from "lucide-react";
import { MouseEvent, useEffect } from "react";
import { dateTime } from "../../utils/workspaceUtils";
import { noteHtml } from "../utils/noteHtml";
import { BlockIndent } from "./blockIndent";
import "./notes.css";
import NoteBubbleMenu from "./NoteBubbleMenu";

interface CanvasNoteProps {
  note: ICanvasNote;
  readOnly: boolean;
  /** Focus as soon as it appears (just added). */
  autoFocus?: boolean;
  onChange: (html: string) => void;
  onBlur: () => void;
  onRemove: () => void;
}

const EXTENSIONS = [
  StarterKit.configure({ trailingNode: false, link: { openOnClick: false, autolink: true } }),
  TextStyleKit,
  TextAlign.configure({ types: ["paragraph", "heading"] }),
  Placeholder.configure({ placeholder: "Write a note…" }),
  BlockIndent,
];

/** One note: author + time, rich text, × on hover. */
export default function CanvasNote({ note, readOnly, autoFocus = false, onChange, onBlur, onRemove }: CanvasNoteProps) {
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: noteHtml(note.text),
    editable: !readOnly,
    autofocus: autoFocus ? "end" : false,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    onBlur,
  });

  useEffect(() => {
    editor?.setEditable(!readOnly, false);
  }, [editor, readOnly]);

  // Canvas undo / redo changed the note from outside.
  useEffect(() => {
    if (!editor || editor.isFocused) return;
    const next = noteHtml(note.text);
    if ((editor.isEmpty ? "" : editor.getHTML()) !== next)
      editor.commands.setContent(next, { emitUpdate: false });
  }, [editor, note.text]);

  // Right-click selects the word under the mouse, which opens the toolbar.
  const onContextMenu = (e: MouseEvent) => {
    if (!editor || readOnly) return;
    e.preventDefault();
    if (!editor.state.selection.empty) {
      editor.commands.focus();
      return;
    }
    const at = editor.view.posAtCoords({ left: e.clientX, top: e.clientY });
    if (!at) return;
    const $pos = editor.state.doc.resolve(at.pos);
    const text = $pos.parent.textContent;
    let from = $pos.parentOffset;
    let to = from;
    while (from > 0 && /\S/.test(text[from - 1])) from--;
    while (to < text.length && /\S/.test(text[to])) to++;
    const base = $pos.start();
    editor.chain().focus().setTextSelection({ from: base + from, to: base + to }).run();
  };

  return (
    <article className="group/note relative mb-2 rounded-md border border-light-dark bg-white shadow-sm focus-within:border-sky-500">
      <header className="flex flex-wrap items-baseline gap-x-2 border-b border-light-dark/70 px-2 py-1 pr-7 text-[11px]">
        <span className="font-semibold text-secondary">{note.author || "Note"}</span>
        <time className="text-secondary-gary">{dateTime(note.createdAt)}</time>
      </header>
      {!readOnly && (
        <button
          type="button"
          title="Delete note"
          aria-label="Delete note"
          onClick={onRemove}
          className="absolute right-1 top-1 inline-flex size-5 items-center justify-center rounded bg-rose-50 text-rose-600 opacity-0 transition-opacity hover:bg-rose-100 focus-visible:opacity-100 group-hover/note:opacity-100"
        >
          <X className="size-3.5" />
        </button>
      )}
      <div onContextMenu={onContextMenu} className="canvas-note px-2 py-1.5 text-xs text-secondary">
        <EditorContent editor={editor} />
      </div>
      {editor && !readOnly && <NoteBubbleMenu editor={editor} />}
    </article>
  );
}
