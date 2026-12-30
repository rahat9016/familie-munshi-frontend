import { DesignElement, DesignImage, DesignText } from "../types";
import { sizeOf, textBox } from "./designElements";

const BROWSER_IMAGE = /^image\/(png|jpe?g|gif|webp|svg\+xml|avif|bmp)$/;

const escapeXml = (s: string) => s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load the picture"));
    img.src = src;
  });

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(blob);
  });

/** A tile with the file name, for files a browser can't show (AI, EPS, PDF …). */
const fileTile = (name: string) => {
  const ext = (name.split(".").pop() ?? "FILE").toUpperCase().slice(0, 4);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect x="4" y="4" width="392" height="292" rx="18" fill="#FFF7ED" stroke="#F97316" stroke-width="6" stroke-dasharray="16 10"/><text x="200" y="150" font-family="Arial" font-size="84" font-weight="bold" fill="#F97316" text-anchor="middle">${escapeXml(ext)}</text><text x="200" y="215" font-family="Arial" font-size="24" fill="#7C2D12" text-anchor="middle">${escapeXml(name.slice(0, 28))}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

/** Uploaded / pasted / dropped file → picture + its width/height ratio. */
export const readPicture = async (file: File) => {
  const src = BROWSER_IMAGE.test(file.type) ? await readAsDataUrl(file) : fileTile(file.name);
  const img = await loadImage(src);
  return { src, name: file.name, ratio: img.naturalWidth / img.naturalHeight || 1 };
};

/** A picture from another page or a chat (URL) as a data URL, so it can be edited and saved. */
export const readPictureUrl = async (url: string) => {
  const src = url.startsWith("data:") ? url : await readAsDataUrl(await (await fetch(url)).blob());
  const img = await loadImage(src);
  return { src, name: url.split("/").pop()?.split("?")[0] || "picture", ratio: img.naturalWidth / img.naturalHeight || 1 };
};

const pixels = async (src: string) => {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  return { canvas, ctx, data: ctx.getImageData(0, 0, canvas.width, canvas.height) };
};

const hexRgb = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
const near = (d: Uint8ClampedArray, i: number, [r, g, b]: number[], tolerance: number) =>
  Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) <= tolerance;

/** "Remove Background Color": the corner colour becomes see-through. */
export const removeBackground = async (src: string, tolerance = 60) => {
  const { canvas, ctx, data } = await pixels(src);
  const d = data.data;
  const bg = [d[0], d[1], d[2]];
  for (let i = 0; i < d.length; i += 4) if (near(d, i, bg, tolerance)) d[i + 3] = 0;
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/png");
};

/** Main colours of a picture, most used first (see-through pixels ignored). */
export const paletteOf = async (src: string, count = 5) => {
  const { data } = await pixels(src);
  const d = data.data;
  const tally = new Map<string, number>();
  const step = Math.max(4, Math.floor(d.length / 4 / 20000) * 4);
  for (let i = 0; i < d.length; i += step) {
    if (d[i + 3] < 128) continue;
    const key = toHex(d[i] & 0xe0, d[i + 1] & 0xe0, d[i + 2] & 0xe0);
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }
  return [...tally].sort((a, b) => b[1] - a[1]).slice(0, count).map(([hex]) => hex);
};

/** "Edit Colors": every pixel close to `from` takes `to`. */
export const replaceColor = async (src: string, from: string, to: string, tolerance = 110) => {
  const { canvas, ctx, data } = await pixels(src);
  const d = data.data;
  const [fr, fg, fb] = hexRgb(from);
  const [tr, tg, tb] = hexRgb(to);
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 16 || !near(d, i, [fr, fg, fb], tolerance)) continue;
    d[i] = tr;
    d[i + 1] = tg;
    d[i + 2] = tb;
  }
  ctx.putImageData(data, 0, 0);
  return canvas.toDataURL("image/png");
};

/** Text as SVG (units: 1000 = picture width), the same on screen and in a saved picture. */
export const textSvg = (t: DesignText) => {
  const box = textBox(t);
  const [w, h] = [box.w * 1000, box.h * 1000];
  const size = t.size * 1000;
  const paint = `fill="${t.color}" font-family="${escapeXml(t.font)}" font-size="${size}" font-weight="bold"${
    t.outline && t.outlineWidth ? ` stroke="${t.outline}" stroke-width="${t.outlineWidth * 1000 * 2}" paint-order="stroke" stroke-linejoin="round"` : ""
  }`;
  let body: string;
  if (t.shape === "straight") {
    const x = t.align === "left" ? 0 : t.align === "right" ? w : w / 2;
    const anchor = t.align === "left" ? "start" : t.align === "right" ? "end" : "middle";
    body = (t.text || " ")
      .split("\n")
      .map((line, i) => `<text x="${x}" y="${size * (0.95 + i * 1.2)}" text-anchor="${anchor}" ${paint}>${escapeXml(line)}</text>`)
      .join("");
  } else {
    const d = t.shape === "arch" ? `M 0 ${h * 0.92} Q ${w / 2} ${-h * 0.2} ${w} ${h * 0.92}` : `M 0 ${size * 0.95} Q ${w / 2} ${h * 1.25} ${w} ${size * 0.95}`;
    body = `<path id="p" d="${d}" fill="none"/><text ${paint}><textPath href="#p" startOffset="50%" text-anchor="middle">${escapeXml(t.text.replace(/\n/g, " "))}</textPath></text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="100%" height="100%" overflow="visible">${body}</svg>`;
};

/** One element drawn on the canvas, centred at (cx, cy), `scale` px per picture width. */
const drawElement = async (ctx: CanvasRenderingContext2D, el: DesignElement, scale: number) => {
  const { w, h } = sizeOf(el);
  const [pw, ph] = [w * scale, h * scale];
  ctx.save();
  ctx.translate(el.x * scale, el.y * scale);
  ctx.rotate((el.rotation * Math.PI) / 180);
  ctx.scale(el.flipX ? -1 : 1, el.flipY ? -1 : 1);
  if (el.kind === "text") {
    const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(textSvg(el).replace('width="100%" height="100%"', `width="${pw}" height="${ph}"`))}`);
    ctx.drawImage(img, -pw / 2, -ph / 2, pw, ph);
  } else {
    await drawPicture(ctx, el, pw, ph);
  }
  ctx.restore();
};

const drawPicture = async (ctx: CanvasRenderingContext2D, el: DesignImage, pw: number, ph: number) => {
  const img = await loadImage(el.src);
  const [t, r, b, l] = el.crop.map((c) => c / 100);
  const [sw, sh] = [img.naturalWidth, img.naturalHeight];
  const src = [l * sw, t * sh, sw * (1 - l - r), sh * (1 - t - b)] as const;
  const dst = [-pw / 2 + l * pw, -ph / 2 + t * ph, pw * (1 - l - r), ph * (1 - t - b)] as const;
  if (!el.oneColor) return ctx.drawImage(img, ...src, ...dst);
  const tmp = document.createElement("canvas");
  tmp.width = Math.max(1, Math.round(dst[2]));
  tmp.height = Math.max(1, Math.round(dst[3]));
  const c = tmp.getContext("2d")!;
  c.drawImage(img, ...src, 0, 0, tmp.width, tmp.height);
  c.globalCompositeOperation = "source-in";
  c.fillStyle = el.oneColor;
  c.fillRect(0, 0, tmp.width, tmp.height);
  ctx.drawImage(tmp, dst[0], dst[1], dst[2], dst[3]);
};

/** The product picture with the design on it, as a PNG data URL. */
export const renderDesign = async (base: string, elements: DesignElement[], view: number) => {
  const baseSrc = base.startsWith("data:") || base.startsWith("/") ? base : await readPictureUrl(base).then((p) => p.src);
  const photo = await loadImage(baseSrc);
  const scale = Math.min(1600, photo.naturalWidth);
  const canvas = document.createElement("canvas");
  canvas.width = scale;
  canvas.height = Math.round((photo.naturalHeight / photo.naturalWidth) * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  for (const el of elements.filter((e) => e.view === view)) await drawElement(ctx, el, scale);
  return canvas.toDataURL("image/png");
};

export const dataUrlToFile = async (dataUrl: string, name: string) => new File([await (await fetch(dataUrl)).blob()], name, { type: "image/png" });
