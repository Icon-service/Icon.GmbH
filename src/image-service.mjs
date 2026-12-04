// Astro image service: the standard sharp service plus a discreet ICON watermark.
// Every image the site delivers passes through here; the files in src/assets stay untouched.
import sharp from "sharp";
import sharpService from "astro/assets/services/sharp";
import { markSvg, MARK_RATIO } from "./lib/logo.mjs";

/** Raise after changing the look, so that cached image variants are rebuilt. */
const VERSION = "2";
/** Previews narrower than this stay clean. */
const MIN_WIDTH = 600;
/** Technical sheets get one very faint mark across the middle instead of a corner mark. */
const SHEETS = /bauteilliste|skizze/i;
/** File names (or parts of them) that must never be marked. */
const EXCLUDE = [];
/** Aspect ratios the pages crop to; the corner mark stays inside all of them. */
const CROPS = [4 / 3, 16 / 9];

const svg = (color, width) => Buffer.from(markSvg(color, Math.round(width)));
const faded = async (color, width, opacity) => {
  const { data, info } = await sharp(svg(color, width)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) data[i] = Math.round(data[i] * opacity);
  return { buffer: await sharp(data, { raw: info }).png().toBuffer(), width: info.width, height: info.height };
};

async function cornerMark(image, w, h) {
  const r = w / h;
  const safeW = w * Math.min(1, ...CROPS.map((c) => c / r));
  const safeH = h * Math.min(1, ...CROPS.map((c) => r / c));
  const width = Math.round(Math.min(safeW * 0.5, Math.max(120, safeW * 0.17)));
  const height = Math.round(width * MARK_RATIO);
  const margin = Math.round(safeW * 0.025);
  const left = Math.max(0, Math.round((w + safeW) / 2) - width - margin);
  const top = Math.max(0, Math.round((h + safeH) / 2) - height - margin);
  // Dark mark on light ground, white mark with a soft shadow on everything else.
  const region = await sharp(image).extract({ left, top, width: Math.min(width, w - left), height: Math.min(height, h - top) })
    .flatten({ background: "#ffffff" }).greyscale().png().toBuffer();
  const light = (await sharp(region).stats()).channels[0].mean > 165;
  if (light) return [{ input: (await faded("#111111", width, 0.42)).buffer, left, top }];
  const shadow = await faded("#000000", width, 0.7);
  const pad = 6;
  const blurred = await sharp(shadow.buffer).extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .blur(Math.max(0.8, width / 90)).png().toBuffer();
  const layers = [];
  if (left >= pad && top >= pad) layers.push({ input: blurred, left: left - pad, top: top - pad });
  layers.push({ input: (await faded("#ffffff", width, 0.7)).buffer, left, top });
  return layers;
}

async function sheetMark(w, h) {
  const mark = await faded("#111111", w * 0.6, 0.07);
  const turned = await sharp(mark.buffer).rotate(-24, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
  const scale = Math.min(1, (w * 0.9) / turned.info.width, (h * 0.9) / turned.info.height);
  const input = await sharp(turned.data).resize({ width: Math.round(turned.info.width * scale) }).png().toBuffer({ resolveWithObject: true });
  return [{ input: input.data, left: Math.round((w - input.info.width) / 2), top: Math.round((h - input.info.height) / 2) }];
}

export default {
  ...sharpService,
  // Astro's default hash fields plus the watermark version.
  propertiesToHash: ["src", "width", "height", "format", "quality", "fit", "position", "background", "watermark"],
  async validateOptions(options, config) {
    const checked = await sharpService.validateOptions(options, config);
    return { ...checked, watermark: VERSION };
  },
  getHTMLAttributes(options, config) {
    const { watermark, ...attributes } = sharpService.getHTMLAttributes(options, config);
    return attributes;
  },
  getURL(options, config) {
    const url = sharpService.getURL(options, config);
    // Only the development server serves through a query URL; it must not reuse an older look from the browser cache.
    return typeof url === "string" && url.includes("?") ? `${url}&wm=${VERSION}` : url;
  },
  async transform(inputBuffer, options, config) {
    const name = decodeURIComponent(String(options.src?.src ?? options.src));
    if (options.format === "svg" || EXCLUDE.some((part) => name.includes(part))) return sharpService.transform(inputBuffer, options, config);
    // Resize losslessly first, then mark and encode once.
    const base = await sharpService.transform(inputBuffer, { ...options, format: "png" }, config);
    const meta = await sharp(base.data).metadata();
    if (base.format !== "png" || meta.width < MIN_WIDTH) return sharpService.transform(inputBuffer, options, config);
    const layers = SHEETS.test(name) ? await sheetMark(meta.width, meta.height) : await cornerMark(base.data, meta.width, meta.height);
    const format = options.format === "jpg" ? "jpeg" : options.format ?? "webp";
    const quality = Number(options.quality) || undefined;
    const data = await sharp(base.data).composite(layers).toFormat(format, quality ? { quality } : {}).toBuffer();
    return { data, format };
  },
};
