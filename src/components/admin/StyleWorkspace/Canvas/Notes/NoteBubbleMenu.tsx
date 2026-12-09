"use client";

import { cn } from "@/src/lib/utils";
import { Editor, useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  Baseline,
  Bold,
  Highlighter,
  Italic,
  Link as LinkIcon,
  List,
  ListIndentDecrease,
  ListIndentIncrease,
  ListOrdered,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
  Undo2,
} from "lucide-react";
import { ReactNode, useState } from "react";
import { ColorGrid } from "../ColorPalette";
import { FONT_FAMILIES, FONT_SIZES } from "../utils/canvasDoc";
import { safeLink } from "../utils/textLayout";

// Kept outside the component: new identities would re-register the menu.
const MENU_OPTIONS = { strategy: "fixed" as const, placement: "top" as const, offset: 8, flip: true, shift: { padding: 8 } };
const appendToBody = () => document.body;
const raise = (el: HTMLDivElement | null) => {
  if (el) el.style.zIndex = "60";
};
const shouldShow = ({ editor, from, to }: { editor: Editor; from: number; to: number }) =>
  editor.isEditable && from !== to;

const SELECT = "h-7 rounded border border-light-dark bg-white px-1 text-xs text-secondary";

const Btn = ({
  title,
  active,
  onClick,
  children,
}: {
  title: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    aria-pressed={active}
    // Keep the text selection.
    onMouseDown={(e) => e.preventDefault()}
    onClick={onClick}
    className={cn(
      "inline-flex size-7 items-center justify-center rounded text-secondary [&_svg]:size-4",
      active ? "bg-sky-100 text-sky-700" : "hover:bg-light"
    )}
  >
    {children}
  </button>
);

/** Floating toolbar over marked text in a note. */
export default function NoteBubbleMenu({ editor }: { editor: Editor }) {
  const [panel, setPanel] = useState<"color" | "highlight" | "link">();
  const [url, setUrl] = useState("");
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const style = e.getAttributes("textStyle");
      return {
        bold: e.isActive("bold"),
        italic: e.isActive("italic"),
        underline: e.isActive("underline"),
        strike: e.isActive("strike"),
        bullet: e.isActive("bulletList"),
        ordered: e.isActive("orderedList"),
        link: (e.getAttributes("link").href as string) ?? "",
        family: (style.fontFamily as string) ?? "",
        size: ((style.fontSize as string) ?? "").replace("px", ""),
        color: (style.color as string) ?? "",
        highlight: (style.backgroundColor as string) ?? "",
        heading: (e.getAttributes("heading").level as number) ?? 0,
        center: e.isActive({ textAlign: "center" }),
        right: e.isActive({ textAlign: "right" }),
        justify: e.isActive({ textAlign: "justify" }),
      };
    },
  });

  const run = () => editor.chain().focus();
  const toggle = (next: typeof panel) => setPanel((p) => (p === next ? undefined : next));
  const inList = s.bullet || s.ordered;

  const indent = (delta: 1 | -1) => {
    if (!inList) run().shiftIndent(delta).run();
    else if (delta > 0) run().sinkListItem("listItem").run();
    else run().liftListItem("listItem").run();
  };

  const applyLink = () => {
    const href = safeLink(url);
    if (href) run().extendMarkRange("link").setLink({ href }).run();
    else run().extendMarkRange("link").unsetLink().run();
    setPanel(undefined);
  };

  return (
    <BubbleMenu ref={raise} editor={editor} options={MENU_OPTIONS} appendTo={appendToBody} shouldShow={shouldShow}>
      <div className="w-[22.5rem] rounded-lg border border-light-dark bg-white p-1.5 shadow-lg">
        <div className="flex flex-wrap items-center gap-0.5">
          <Btn title="Bold" active={s.bold} onClick={() => run().toggleBold().run()}><Bold /></Btn>
          <Btn title="Italic" active={s.italic} onClick={() => run().toggleItalic().run()}><Italic /></Btn>
          <Btn title="Underline" active={s.underline} onClick={() => run().toggleUnderline().run()}><Underline /></Btn>
          <Btn title="Strikethrough" active={s.strike} onClick={() => run().toggleStrike().run()}><Strikethrough /></Btn>
          <select
            aria-label="Font family"
            value={s.family}
            onChange={(e) => (e.target.value ? run().setFontFamily(e.target.value).run() : run().unsetFontFamily().run())}
            className={cn(SELECT, "w-24")}
          >
            <option value="">Font</option>
            {FONT_FAMILIES.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <select
            aria-label="Font size"
            value={s.size}
            onChange={(e) => (e.target.value ? run().setFontSize(`${e.target.value}px`).run() : run().unsetFontSize().run())}
            className={cn(SELECT, "w-14")}
          >
            <option value="">Size</option>
            {FONT_SIZES.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>
          <Btn title="Text color" active={panel === "color"} onClick={() => toggle("color")}>
            <Baseline style={{ color: s.color || undefined }} />
          </Btn>
          <Btn title="Highlight" active={panel === "highlight"} onClick={() => toggle("highlight")}>
            <Highlighter style={{ color: s.highlight || undefined }} />
          </Btn>
          <select
            aria-label="Paragraph format"
            value={s.heading}
            onChange={(e) => {
              const level = Number(e.target.value) as 0 | 1 | 2 | 3;
              if (level) run().setHeading({ level }).run();
              else run().setParagraph().run();
            }}
            className={cn(SELECT, "w-24")}
          >
            <option value={0}>Normal text</option>
            <option value={1}>Heading 1</option>
            <option value={2}>Heading 2</option>
            <option value={3}>Heading 3</option>
          </select>
          <Btn title="Clear formatting" onClick={() => run().unsetAllMarks().clearNodes().run()}><RemoveFormatting /></Btn>
          <Btn title="Align left" onClick={() => run().setTextAlign("left").run()}><TextAlignStart /></Btn>
          <Btn title="Align center" active={s.center} onClick={() => run().setTextAlign("center").run()}><TextAlignCenter /></Btn>
          <Btn title="Align right" active={s.right} onClick={() => run().setTextAlign("right").run()}><TextAlignEnd /></Btn>
          <Btn title="Justify" active={s.justify} onClick={() => run().setTextAlign("justify").run()}><TextAlignJustify /></Btn>
          <Btn title="Numbered list" active={s.ordered} onClick={() => run().toggleOrderedList().run()}><ListOrdered /></Btn>
          <Btn title="Bullet list" active={s.bullet} onClick={() => run().toggleBulletList().run()}><List /></Btn>
          <Btn title="Decrease indent" onClick={() => indent(-1)}><ListIndentDecrease /></Btn>
          <Btn title="Increase indent" onClick={() => indent(1)}><ListIndentIncrease /></Btn>
          <Btn
            title="Link"
            active={!!s.link || panel === "link"}
            onClick={() => {
              setUrl(s.link);
              toggle("link");
            }}
          >
            <LinkIcon />
          </Btn>
          <Btn title="Undo" onClick={() => run().undo().run()}><Undo2 /></Btn>
          <Btn title="Redo" onClick={() => run().redo().run()}><Redo2 /></Btn>
        </div>

        {(panel === "color" || panel === "highlight") && (
          <div className="mt-1.5 border-t border-light-dark pt-2">
            <ColorGrid
              key={panel}
              allowNone
              value={panel === "color" ? s.color : s.highlight}
              onPick={(c) => {
                if (panel === "color") {
                  if (c === "none") run().unsetColor().run();
                  else run().setColor(c).run();
                } else if (c === "none") run().unsetBackgroundColor().run();
                else run().setBackgroundColor(c).run();
                setPanel(undefined);
              }}
            />
          </div>
        )}
        {panel === "link" && (
          <div className="mt-1.5 flex gap-1 border-t border-light-dark pt-2">
            <input
              autoFocus
              value={url}
              placeholder="https://…"
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                applyLink();
              }}
              className="h-7 min-w-0 flex-1 rounded border border-light-dark px-2 text-xs outline-none focus:border-sky-500"
            />
            <button type="button" onClick={applyLink} className="rounded bg-sky-600 px-2 text-xs text-white hover:bg-sky-700">
              {url.trim() || !s.link ? "Apply" : "Remove"}
            </button>
          </div>
        )}
      </div>
    </BubbleMenu>
  );
}
