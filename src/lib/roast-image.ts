import type { Analysis } from "./analyze.functions";

export const ROAST_FORMATS = {
  square: { label: "Square post", width: 1080, height: 1080 },
  story: { label: "Story", width: 1080, height: 1920 },
} as const;
export type RoastFormat = keyof typeof ROAST_FORMATS;

const PAD = 80;
const DISPLAY = '"Space Grotesk", sans-serif';
const BODY = '"Manrope", sans-serif';

/** Draws the shareable roast card. Bubble widths are the real effort split. */
export async function drawRoast(canvas: HTMLCanvasElement, data: Analysis, format: RoastFormat): Promise<Blob> {
  // Canvas text does not wait for web fonts on its own.
  await Promise.all([document.fonts.load(`600 80px ${DISPLAY}`), document.fonts.load(`600 32px ${BODY}`)]);

  const { width: W, height: H } = ROAST_FORMATS[format];
  const story = format === "story";
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available.");

  const css = getComputedStyle(document.documentElement);
  const color = (name: string) => css.getPropertyValue(`--${name}`).trim();
  const inner = W - PAD * 2;

  ctx.fillStyle = color("background");
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  // Stories have app controls over the top and bottom edges.
  const top = story ? 270 : PAD;
  const bottom = story ? H - 300 : H - PAD;

  ctx.font = `600 34px ${DISPLAY}`;
  ctx.fillStyle = color("foreground");
  ctx.fillText("Subtext Studio", PAD, top + 28);
  ctx.textAlign = "right";
  ctx.fillStyle = color("muted-foreground");
  ctx.fillText("Roast my chat", W - PAD, top + 28);
  ctx.textAlign = "left";

  const scoreBase = bottom - 6;
  const bubbleH = story ? 124 : 100;
  const bubblesTop = scoreBase - (story ? 330 : 220) - bubbleH * 2 - 20;

  // Roast: the largest size that fits the space between the title row and the bubbles.
  const areaTop = top + 90;
  const areaH = bubblesTop - 60 - areaTop;
  let size = story ? 124 : 96;
  let lines: string[] = [];
  for (; size >= 36; size -= 4) {
    ctx.font = `600 ${size}px ${DISPLAY}`;
    lines = wrap(ctx, data.roast, inner);
    const fits = lines.length * size * 1.12 <= areaH && lines.every((l) => ctx.measureText(l).width <= inner);
    if (fits) break;
  }
  ctx.fillStyle = color("foreground");
  const lineH = size * 1.12;
  const textTop = areaTop + (areaH - lines.length * lineH) / 2;
  lines.forEach((l, i) => ctx.fillText(l, PAD, textTop + size * 0.88 + i * lineH));

  const { userEffortPct, counterpartEffortPct } = data.engagementImbalance;
  const total = userEffortPct + counterpartEffortPct || 1;
  bubble("You", userEffortPct, "primary", bubblesTop, true);
  bubble("Them", counterpartEffortPct, "accent", bubblesTop + bubbleH + 20, false);

  // Score on the left, top flags on the right.
  const s = data.interestScore;
  const scoreText = String(s);
  ctx.font = `600 ${story ? 220 : 170}px ${DISPLAY}`;
  ctx.fillStyle = color(s < 40 ? "destructive" : s < 70 ? "warning" : "success");
  ctx.fillText(scoreText, PAD - 6, scoreBase);
  const scoreW = ctx.measureText(scoreText).width;
  ctx.font = `600 32px ${BODY}`;
  ctx.fillStyle = color("muted-foreground");
  ctx.fillText("/ 100", PAD + scoreW + 14, scoreBase - 44);
  ctx.fillText("interest", PAD + scoreW + 14, scoreBase - 4);

  const flags = data.flags.slice(0, 3);
  ctx.textAlign = "right";
  flags.forEach((f, i) => {
    const y = scoreBase - 4 - (flags.length - 1 - i) * 52;
    const x = W - PAD - 40;
    ctx.fillStyle = color("foreground");
    ctx.fillText(f.label, x, y, inner - scoreW - 230);
    ctx.fillStyle = color(f.type === "red" ? "destructive" : "success");
    // A small flag: pole plus pennant.
    ctx.fillRect(x + 14, y - 26, 4, 30);
    ctx.beginPath();
    ctx.moveTo(x + 18, y - 26);
    ctx.lineTo(x + 40, y - 17);
    ctx.lineTo(x + 18, y - 8);
    ctx.fill();
  });
  ctx.textAlign = "left";

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not create the image."))), "image/png"),
  );

  function bubble(who: string, pct: number, token: string, y: number, right: boolean) {
    if (!ctx) return;
    const w = Math.max(40, (pct / total) * inner);
    const x = right ? W - PAD - w : PAD;
    const r = Math.min(36, w / 2);
    ctx.fillStyle = color(token);
    ctx.beginPath();
    ctx.roundRect(x, y, w, bubbleH, right ? [r, r, 8, r] : [r, r, r, 8]);
    ctx.fill();
    ctx.font = `600 36px ${BODY}`;
    const label = `${who} ${pct}%`;
    const inside = ctx.measureText(label).width + 72 <= w;
    ctx.textAlign = right ? "right" : "left";
    ctx.fillStyle = inside ? color("primary-foreground") : color("foreground");
    const offset = inside ? 36 : w + 24;
    ctx.fillText(label, right ? W - PAD - offset : PAD + offset, y + bubbleH / 2 + 13);
    ctx.textAlign = "left";
  }
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const lines: string[] = [];
  let cur = "";
  for (const word of text.trim().split(/\s+/)) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(next).width > max) {
      lines.push(cur);
      cur = word;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
