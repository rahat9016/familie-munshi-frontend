const escapeHtml = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] ?? c);

export type PrintContent = { images: string[] } | { text: string };

/** Page that prints pictures (one per sheet) or text, fitted to the paper. */
const printPage = (content: PrintContent, title: string) =>
  `<!doctype html><html><head><title>${escapeHtml(title)}</title><style>
    @page { margin: 10mm; } html, body { margin: 0; }
    img { display: block; max-width: 100%; max-height: 98vh; margin: 0 auto; object-fit: contain; break-after: page; }
    img:last-child { break-after: auto; }
    pre { white-space: pre-wrap; word-break: break-word; font: 11pt/1.4 ui-monospace, monospace; }
  </style></head><body>${
    "images" in content
      ? content.images.map((src) => `<img src="${src}" alt="">`).join("")
      : `<pre>${escapeHtml(content.text)}</pre>`
  }</body></html>`;

/**
 * Print through a hidden same-origin frame (PDF pages are pictures from
 * pdf.js, so no browser PDF reader and nothing downloaded).
 */
export const printFile = (content: PrintContent, title = "Document") =>
  new Promise<void>((resolve, reject) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden";
    frame.onload = () => {
      const win = frame.contentWindow;
      const images = Array.from(win?.document.images ?? []);
      // Wait until every picture is decoded before the print dialog.
      Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => {
        try {
          win?.focus();
          win?.print();
          resolve();
        } catch (e) {
          reject(e as Error);
        }
        setTimeout(() => frame.remove(), 60_000);
      });
    };
    frame.srcdoc = printPage(content, title);
    document.body.appendChild(frame);
  });
