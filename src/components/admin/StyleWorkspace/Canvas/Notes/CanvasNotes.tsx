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
  /** `record` false = live typing (call `onCommit` when done). */
  onChange: (update: (notes: ICanvasNote[]) => ICanvasNote[], record: boolean) => void;
  onCommit: () => void;
}

/** Notes column beside the page. */
export default function CanvasNotes({ notes, pageNumber, readOnly, onChange, onCommit }: CanvasNotesProps) {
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
      {readOnly && notes.length === 0 && <p className="text-xs text-secondary-gary">No notes on this page.</p>}
      {!readOnly && (
        <button type="button" onClick={add} className="text-xs font-medium text-sky-700 hover:underline">
          + Add Note
        </button>
      )}
    </div>
  );
}
