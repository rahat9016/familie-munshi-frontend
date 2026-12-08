/** "Colors" row of the Edit Comment popup (PDF p.2); "" = no highlight. */
export const COMMENT_COLORS = [
  { value: "", label: "None" },
  { value: "#DBEAFE", label: "Blue" },
  { value: "#CCFBF1", label: "Teal" },
  { value: "#DCFCE7", label: "Green" },
  { value: "#FBF0C7", label: "Yellow" },
  { value: "#FFE4CC", label: "Orange" },
  { value: "#FAD7D2", label: "Red" },
  { value: "#FBDDEB", label: "Pink" },
  { value: "#D5D9E0", label: "Gray" },
];

/** Strip tags to check whether a rich-text comment has any text. */
export const commentText = (html: string) =>
  html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
