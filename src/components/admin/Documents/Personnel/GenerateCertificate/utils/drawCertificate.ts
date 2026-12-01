import { CertificateContent } from "../types";
import { CERTIFICATE_WORDING, CertificateType } from "./certificateFormData";

/** A4 landscape at ~170 dpi. */
export const CERTIFICATE_WIDTH = 2000;
export const CERTIFICATE_HEIGHT = 1414;

const NAVY = "#1F2A44";
const ORANGE = "#F07A1C";
const GRAY = "#4B5563";
const MUTED = "#8A8F98";
const PAPER = "#FFFDF8";

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Helvetica Neue', Arial, sans-serif";

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

const text = (
  ctx: Ctx,
  value: string,
  x: number,
  y: number,
  font: string,
  color: string,
  { align = "center", spacing = "0px", maxWidth }: {
    align?: CanvasTextAlign;
    spacing?: string;
    maxWidth?: number;
  } = {}
) => {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.letterSpacing = spacing;
  ctx.fillText(value, x, y, maxWidth);
  ctx.letterSpacing = "0px";
};

/** Greedy word wrap, capped at `maxLines` (last line gets an ellipsis). */
const wrap = (ctx: Ctx, value: string, maxWidth: number, maxLines: number) => {
  const lines: string[] = [];
  let line = "";
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/\s+\S*$/, "")}…`;
  }
  return lines;
};

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

const corner = (ctx: Ctx, x: number, y: number, dx: number, dy: number) => {
  ctx.beginPath();
  ctx.moveTo(x, y + dy * 90);
  ctx.lineTo(x, y);
  ctx.lineTo(x + dx * 90, y);
  ctx.stroke();
};

/** Draw the full certificate onto a CERTIFICATE_WIDTH × CERTIFICATE_HEIGHT canvas. */
export function drawCertificate(canvas: HTMLCanvasElement, c: CertificateContent) {
  canvas.width = CERTIFICATE_WIDTH;
  canvas.height = CERTIFICATE_HEIGHT;
  const ctx = canvas.getContext("2d") as Ctx | null;
  if (!ctx) return;
  const W = CERTIFICATE_WIDTH;
  const H = CERTIFICATE_HEIGHT;
  const cx = W / 2;

  // Paper + frame
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 10;
  ctx.strokeRect(40, 40, W - 80, H - 80);
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 70, W - 140, H - 140);
  ctx.lineWidth = 8;
  corner(ctx, 95, 95, 1, 1);
  corner(ctx, W - 95, 95, -1, 1);
  corner(ctx, 95, H - 95, 1, -1);
  corner(ctx, W - 95, H - 95, -1, -1);

  // Heading
  text(ctx, c.organization.toUpperCase(), cx, 200, `700 38px ${SANS}`, ORANGE, {
    spacing: "10px",
    maxWidth: W - 400,
  });
  text(ctx, "CERTIFICATE", cx, 340, `700 128px ${SERIF}`, NAVY, { spacing: "14px" });
  const wording =
    CERTIFICATE_WORDING[c.certificateType as CertificateType] ??
    CERTIFICATE_WORDING["Training Certificate"];
  text(ctx, wording.subtitle.toUpperCase(), cx, 420, `600 38px ${SANS}`, MUTED, {
    spacing: "12px",
  });

  // Recipient
  text(ctx, "This is to certify that", cx, 535, `italic 40px ${SERIF}`, GRAY);
  text(ctx, c.personName, cx, 670, `italic 700 108px ${SERIF}`, NAVY, {
    maxWidth: W - 360,
  });
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 520, 715);
  ctx.lineTo(cx + 520, 715);
  ctx.stroke();

  text(ctx, wording.lead, cx, 800, `36px ${SANS}`, GRAY);
  text(ctx, c.title, cx, 885, `700 58px ${SANS}`, ORANGE, { maxWidth: W - 360 });

  if (c.description) {
    ctx.font = `30px ${SANS}`;
    wrap(ctx, c.description, 1300, 3).forEach((line, i) =>
      text(ctx, line, cx, 960 + i * 44, `30px ${SANS}`, GRAY)
    );
  }

  // Footer: date · seal · signature
  ctx.strokeStyle = NAVY;
  ctx.lineWidth = 2;
  const footY = 1185;
  [
    [260, 720],
    [W - 720, W - 260],
  ].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(a, footY);
    ctx.lineTo(b, footY);
    ctx.stroke();
  });

  text(ctx, c.issueDate || "—", 490, footY - 22, `36px ${SERIF}`, NAVY);
  text(ctx, "DATE OF ISSUE", 490, footY + 48, `600 24px ${SANS}`, MUTED, {
    spacing: "4px",
  });

  if (c.issuedBy) {
    text(ctx, c.issuedBy, W - 490, footY - 22, `italic 48px ${SERIF}`, NAVY, {
      maxWidth: 440,
    });
  }
  text(
    ctx,
    (c.designation ? `${c.issuedBy || "Signature"}, ${c.designation}` : c.issuedBy || "SIGNATURE").toUpperCase(),
    W - 490,
    footY + 48,
    `600 24px ${SANS}`,
    MUTED,
    { spacing: "3px", maxWidth: 480 }
  );

  // Seal
  ctx.fillStyle = ORANGE;
  ctx.beginPath();
  ctx.arc(cx, 1170, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, 1170, 76, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textBaseline = "middle";
  text(ctx, initials(c.organization) || "FM", cx, 1172, `700 64px ${SERIF}`, PAPER);
  ctx.textBaseline = "alphabetic";

  text(ctx, `Certificate No. ${c.certificateNo}`, cx, 1318, `24px ${SANS}`, MUTED, {
    spacing: "2px",
  });
}

/** Downscaled copy for the portal's Image column. */
export const certificateThumbnail = (source: HTMLCanvasElement, width = 360) => {
  const thumb = document.createElement("canvas");
  thumb.width = width;
  thumb.height = Math.round((width * source.height) / source.width);
  thumb.getContext("2d")?.drawImage(source, 0, 0, thumb.width, thumb.height);
  return thumb.toDataURL("image/webp", 0.85);
};
