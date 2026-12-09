import DOMPurify from "dompurify";

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Note content as safe HTML; notes saved before rich text are plain text. */
export const noteHtml = (text: string) => {
  if (!text) return "";
  if (/^\s*<[a-z]/i.test(text)) return DOMPurify.sanitize(text);
  return text
    .split("\n")
    .map((line) => `<p>${escape(line)}</p>`)
    .join("");
};

/** Note content as plain text (tech pack PDF). */
export const noteText = (text: string) => {
  const div = document.createElement("div");
  div.innerHTML = noteHtml(text).replace(/<\/(p|li|h[1-6])>/g, "$&\n");
  return (div.textContent ?? "").trim();
};
