"use client";

import { useAppSelector } from "@/src/lib/redux/hooks";
import { ICanvasNote } from "@/src/types/styleWorkspace";
import { newLocalId, nowIso } from "@/src/utils/createLocalStore";
import { useState } from "react";
import CanvasNote from "./CanvasNote";

interface CanvasNotesProps {
  notes: ICanvasNote[];
  pageNumber: number;
  readOnly: boolean;
  /** No notes on this page: only a narrow strip with the add button. */
  collapsed: boolean;
  /** `record` false = live typing (call `onCommit` when done). */
  onChange: (update: (notes: ICanvasNote[]) => ICanvasNote[], record: boolean) => void;
  onCommit: () => void;
}

/** Notes column beside the page. */
export default function CanvasNotes({ notes, pageNumber, readOnly, collapsed, onChange, onCommit }: CanvasNotesProps) {
  const { firstName, lastName } = useAppSelector((s) => s.auth.userInformation);
  const [newId, setNewId] = useState<string>();

  const add = () => {
    const note: ICanvasNote = {
      id: newLocalId("note"),
      text: "",
      author: [firstName, lastName].filter(Boolean).join(" "),
      createdAt: nowIso(),
    };
    onChange((list) => [...list, note], true);
    setNewId(note.id);
  };

  if (collapsed)
    return (
      <button
        type="button"
        onClick={add}
        title="Add a note to this page"
        className="flex h-full w-full items-start justify-center border-l border-light-dark bg-[#F8FAFC] pt-3 text-xs font-medium text-sky-700 hover:bg-sky-50"
      >
        <span className="[writing-mode:vertical-rl]">+ Add Note</span>
      </button>
    );

  return (
    <div className="h-full overflow-y-auto bg-[#F8FAFC] p-2">
      <p className="mb-2 text-xs font-semibold text-secondary">Notes · page {pageNumber}</p>
      {notes.map((n) => (
        <CanvasNote
          key={n.id}
          note={n}
          readOnly={readOnly}
          autoFocus={n.id === newId}
          onChange={(text) => onChange((list) => list.map((x) => (x.id === n.id ? { ...x, text } : x)), false)}
          onBlur={onCommit}
          onRemove={() => {
            onCommit();
            onChange((list) => list.filter((x) => x.id !== n.id), true);
          }}
        />
      ))}
      {!readOnly && (
        <button type="button" onClick={add} className="text-xs font-medium text-sky-700 hover:underline">
          + Add Note
        </button>
      )}
    </div>
  );
}
