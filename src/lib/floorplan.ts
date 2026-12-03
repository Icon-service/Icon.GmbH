import type { PlannerType } from "../data/plannerCatalog";
import { PLANS, type El, type Plan, type Side } from "./floorplanData";

// Renders one technical floor plan per Sortiment-Typ as inline SVG: layout
// from floorplanData.ts, drawn to a common scale so modules compare at a glance.

const SCALE = 34; // px per metre
const INK = "#111111";
const PAPER = "#ffffff";
const DIM = "#5a5a5a";
const OUTER = 3.2;
const INNER = 2.2;
const THIN = 0.55;
const ROT: Record<Side, number> = { t: 0, r: 90, b: 180, l: 270 };

function fmt(n: number): string {
  return n.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

const r = (n: number) => Math.round(n * 100) / 100;

function line(x1: number, y1: number, x2: number, y2: number, w = THIN, extra = "", color = INK): string {
  return `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="${color}" stroke-width="${w}" ${extra}/>`;
}

function rect(x: number, y: number, w: number, h: number, fill = "none", sw = THIN, extra = ""): string {
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="${fill}" stroke="${INK}" stroke-width="${sw}" ${extra}/>`;
}

function circle(cx: number, cy: number, radius: number, fill = "none"): string {
  return `<circle cx="${r(cx)}" cy="${r(cy)}" r="${r(radius)}" fill="${fill}" stroke="${INK}" stroke-width="${THIN}"/>`;
}

/** Sanitary fixtures, drawn in metres with the mounting wall at the top. */
function fixture(kind: "wc" | "ur" | "wb", cx: number, cy: number, side: Side): string {
  const s = `fill="${PAPER}" stroke="${INK}" stroke-width="${THIN / SCALE}"`;
  const shape =
    kind === "wc"
      ? `<rect x="-0.2" y="-0.31" width="0.4" height="0.17" rx="0.04" ${s}/><ellipse cx="0" cy="0.07" rx="0.17" ry="0.23" ${s}/><ellipse cx="0" cy="0.1" rx="0.1" ry="0.15" ${s}/>`
      : kind === "ur"
        ? `<path d="M -0.19 -0.13 H 0.19 Q 0.19 0.18 0 0.18 Q -0.19 0.18 -0.19 -0.13 Z" ${s}/><circle cx="0" cy="0.04" r="0.035" ${s}/>`
        : `<path d="M -0.26 -0.18 H 0.26 V 0.03 Q 0.26 0.21 0 0.21 Q -0.26 0.21 -0.26 0.03 Z" ${s}/><ellipse cx="0" cy="0.02" rx="0.18" ry="0.12" ${s}/><circle cx="0" cy="-0.11" r="0.03" ${s}/>`;
  return `<g transform="translate(${r(cx)} ${r(cy)}) rotate(${ROT[side]}) scale(${SCALE})">${shape}</g>`;
}

function drawPlan(plan: Plan, W: number, H: number, ox: number, oy: number, withShell = true): string {
  const [x0, y0, x1, y1] = plan.box;
  const X = (v: number) => ox + ((v - x0) / (x1 - x0)) * W;
  const Y = (v: number) => oy + ((v - y0) / (y1 - y0)) * H;
  const walls: string[] = [];
  const openings: string[] = [];
  const details: string[] = [];

  let shell = rect(ox, oy, W, H, PAPER, plan.shell === "solid" ? 0 : THIN);
  if (plan.shell === "solid") {
    shell += `<rect x="${r(ox + OUTER / 2)}" y="${r(oy + OUTER / 2)}" width="${r(W - OUTER)}" height="${r(H - OUTER)}" fill="none" stroke="${INK}" stroke-width="${OUTER}"/>`;
  } else if (plan.shell === "open") {
    shell += rect(ox + 2.4, oy + 2.4, W - 4.8, H - 4.8);
  } else {
    for (const [px, py] of [[0, 0], [W - 5, 0], [0, H - 10], [W - 5, H - 10]]) shell += rect(ox + px, oy + py, 5, 10, INK);
    for (const fy of [0.425, 0.574]) shell += circle(ox + 1.6, oy + H * fy, 1.2, PAPER) + circle(ox + W - 1.6, oy + H * fy, 1.2, PAPER);
  }

  for (const [index, el] of (plan.els as El[]).entries()) {
    const marks = [walls.length, openings.length, details.length];
    switch (el[0]) {
      case "w": walls.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), INNER)); break;
      case "W": walls.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), OUTER * 1.4)); break;
      case "p": walls.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), 1.1)); break;
      case "d": {
        const [hx, hy, jx, jy, lx, ly] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), X(el[5]), Y(el[6])];
        // Pull the erased gap inward on exterior walls so the wall line is fully cut.
        const nudge = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo + OUTER / 2), hi - OUTER / 2);
        const [ax, ay, bx, by] = [nudge(hx, ox, ox + W), nudge(hy, oy, oy + H), nudge(jx, ox, ox + W), nudge(jy, oy, oy + H)];
        openings.push(line(ax, ay, bx, by, OUTER + 1, "", PAPER) + line(ax, ay, bx, by, 0.4, 'stroke-dasharray="2 1.6"'));
        const radius = Math.hypot(lx - hx, ly - hy);
        const sweep = (lx - hx) * (jy - hy) - (ly - hy) * (jx - hx) > 0 ? 1 : 0;
        details.push(
          line(hx, hy, lx, ly, 0.9) +
            `<path d="M ${r(lx)} ${r(ly)} A ${r(radius)} ${r(radius)} 0 0 ${sweep} ${r(jx)} ${r(jy)}" fill="none" stroke="${INK}" stroke-width="0.4"/>`,
        );
        break;
      }
      case "o": openings.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), OUTER + 1, "", PAPER) + line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), 0.5, 'stroke-dasharray="2 1.6"')); break;
      case "f": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const horizontal = Math.abs(by - ay) < Math.abs(bx - ax);
        const t = 3.4;
        const frame = horizontal
          ? rect(ax, ay - t / 2, bx - ax, t, PAPER) + line(ax, ay, bx, by, 0.4)
          : rect(ax - t / 2, ay, t, by - ay, PAPER) + line(ax, ay, bx, by, 0.4);
        details.push(frame);
        break;
      }
      case "wc":
      case "ur":
      case "wb": details.push(fixture(el[0], X(el[1]), Y(el[2]), el[3])); break;
      case "sq": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER) + rect(ax + 1.2, ay + 1.2, bx - ax - 2.4, by - ay - 2.4) + circle((ax + bx) / 2, (ay + by) / 2, 0.8));
        break;
      }
      case "sh": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const dx = el[5] === "l" ? ax + 5 : bx - 5;
        const far = el[5] === "l" ? bx - 3 : ax + 3;
        const mid = (ay + by) / 2;
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER) + rect(ax + 1.6, ay + 1.6, bx - ax - 3.2, by - ay - 3.2, "none", 0.4, 'rx="2.5"') + line(dx, mid, far, ay + 3, 0.4) + line(dx, mid, far, by - 3, 0.4) + circle(dx, mid, 1.6, PAPER));
        break;
      }
      case "bo": {
        const radius = (el[3] / (x1 - x0)) * W;
        details.push(rect(X(el[1]) - 3, Y(el[2]) + radius - 1, 6, 5, PAPER) + circle(X(el[1]), Y(el[2]), radius, PAPER));
        break;
      }
      case "kt": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const w = bx - ax;
        const h = by - ay;
        details.push(rect(ax, ay, w, h, PAPER) + rect(ax + 2, ay + 2, w * 0.42, h - 4, "none", 0.4, 'rx="1.5"') + circle(ax + w * 0.2 + 2, ay + h / 2, 1) + circle(ax + w * 0.8, ay + h * 0.3, h * 0.17) + circle(ax + w * 0.8, ay + h * 0.72, h * 0.14));
        break;
      }
      case "st": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const dash = el[6] ? 'stroke-dasharray="3 2"' : "";
        for (let i = 0; i <= el[5]; i++) {
          const ty = ay + ((by - ay) * i) / el[5];
          details.push(line(ax, ty, bx, ty, 0.45, dash));
        }
        details.push(line(ax, ay, ax, by, 0.45, dash) + line(bx, ay, bx, by, 0.45, dash));
        break;
      }
      case "ln": details.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), 0.6)); break;
      case "dl": details.push(line(X(el[1]), Y(el[2]), X(el[3]), Y(el[4]), 0.45, 'stroke-dasharray="3 2"')); break;
      case "ar": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const dir = by < ay ? 1 : -1;
        details.push(line(ax, ay, bx, by, 0.5) + `<path d="M ${r(bx)} ${r(by)} l -3 ${5 * dir} h 6 z" fill="${PAPER}" stroke="${INK}" stroke-width="0.5"/>`);
        break;
      }
      case "bed": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER) + rect(ax + 3, ay + 3, bx - ax - 6, 8, "none", 0.4, 'rx="2"') + line(ax, ay + 15, bx, ay + 15, 0.4));
        break;
      }
      case "tb": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const seats = Math.max(1, Math.round((by - ay) / 22));
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER, 0.8));
        for (let i = 0; i < seats; i++) {
          const sy = ay + ((by - ay) * (i + 0.5)) / seats - 6;
          details.push(rect(ax - 10, sy, 8, 12, PAPER, 0.4, 'rx="2"') + rect(bx + 2, sy, 8, 12, PAPER, 0.4, 'rx="2"'));
        }
        break;
      }
      case "dk": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        const chairX = el[5] === "r" ? bx + 7 : ax - 7;
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER, 0.8) + circle(chairX, (ay + by) / 2, 6, PAPER));
        break;
      }
      case "sp": {
        const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
        details.push(rect(ax, ay, bx - ax, by - ay, PAPER));
        for (let i = 0; i < el[5]; i++) {
          const top = ay + ((by - ay) * i) / el[5];
          details.push(line(ax, top, bx, top, 0.4) + line(ax, top, bx, top + (by - ay) / el[5], 0.25));
        }
        break;
      }
      case "tc": details.push(`<circle cx="${r(X(el[1]))}" cy="${r(Y(el[2]))}" r="${r((el[3] / (x1 - x0)) * W)}" fill="none" stroke="${INK}" stroke-width="0.5" stroke-dasharray="3 2"/>`); break;
      case "rc": details.push(rect(X(el[1]), Y(el[2]), X(el[3]) - X(el[1]), Y(el[4]) - Y(el[2]))); break;
    }
    [walls, openings, details].forEach((layer, i) => {
      const added = layer.splice(marks[i]);
      if (added.length) layer.push(`<g data-part="${index}">${added.join("")}</g>`);
    });
  }

  return (withShell ? shell : "") + walls.join("") + openings.join("") + details.join("");
}

/** Room needed outside the module for outward-swinging doors. */
function overhang(plan: Plan, W: number, H: number) {
  const [x0, y0, x1, y1] = plan.box;
  let [minX, maxX, minY, maxY] = [x0, x1, y0, y1];
  for (const el of plan.els) {
    if (el[0] !== "d") continue;
    minX = Math.min(minX, el[5]);
    maxX = Math.max(maxX, el[5]);
    minY = Math.min(minY, el[6]);
    maxY = Math.max(maxY, el[6]);
  }
  return {
    left: ((x0 - minX) / (x1 - x0)) * W,
    right: ((maxX - x1) / (x1 - x0)) * W,
    top: ((y0 - minY) / (y1 - y0)) * H,
    bottom: ((maxY - y1) / (y1 - y0)) * H,
  };
}

export type PlanOpening =
  | { type: "window" | "door"; side: "top" | "bottom" | "left" | "right"; offset: number; width: number; swing?: "inside" | "outside"; hinge?: "left" | "right" }
  | { type: "door"; side: "free"; width: number; hinge: "left" | "right"; swing: "inside"; free: { x: number; y: number; rot: 0 | 90; sign: 1 | -1 } };
export type PlanWall = { lx1: number; ly1: number; lx2: number; ly2: number; thicknessMm: number };

const m = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Splits a type's plan for the planner: doors, windows and interior walls become
 * editable elements (metres, local to the module); the rest stays as fixed drawing.
 * Outer walls are left out, the planner draws its own wall panels.
 */
export function planModel(t: PlannerType): { markup: string; openings: PlanOpening[]; walls: PlanWall[] } {
  const plan = PLANS[t.code];
  if (!plan) return { markup: "", openings: [], walls: [] };
  const [x0, y0, x1, y1] = plan.box;
  const X = (v: number) => ((v - x0) / (x1 - x0)) * t.width;
  const Y = (v: number) => ((v - y0) / (y1 - y0)) * t.length;
  const edge = (px: number, py: number, horizontal: boolean) => {
    if (horizontal) return py < 0.3 ? "top" : py > t.length - 0.3 ? "bottom" : null;
    return px < 0.3 ? "left" : px > t.width - 0.3 ? "right" : null;
  };
  const openings: PlanOpening[] = [];
  const walls: PlanWall[] = [];
  const gaps = (plan.els as El[]).flatMap((el) => (el[0] === "o" ? [[el[1], el[2], el[3], el[4]] as number[]] : []));
  const rest: El[] = [];

  for (const el of plan.els as El[]) {
    if (el[0] === "f" || el[0] === "d") {
      const [ax, ay, bx, by] = [X(el[1]), Y(el[2]), X(el[3]), Y(el[4])];
      const horizontal = Math.abs(bx - ax) >= Math.abs(by - ay);
      const [cx, cy] = [(ax + bx) / 2, (ay + by) / 2];
      const width = m(Math.hypot(bx - ax, by - ay));
      const side = edge(cx, cy, horizontal);
      if (el[0] === "f") {
        if (side) openings.push({ type: "window", side, offset: m(horizontal ? cx : cy), width });
        else rest.push(el);
        continue;
      }
      const [lx, ly] = [X(el[5]), Y(el[6])];
      const hinge = (horizontal ? ax < cx : ay < cy) ? "left" : "right";
      if (side) {
        const inward = side === "top" ? ly > ay : side === "bottom" ? ly < ay : side === "left" ? lx > ax : lx < ax;
        openings.push({ type: "door", side, offset: m(horizontal ? cx : cy), width, hinge, swing: inward ? "inside" : "outside" });
      } else {
        const sign = (horizontal ? ly - ay : -(lx - ax)) >= 0 ? 1 : -1;
        openings.push({ type: "door", side: "free", width, hinge, swing: "inside", free: { x: m(cx), y: m(cy), rot: horizontal ? 0 : 90, sign } });
      }
      continue;
    }
    if (el[0] === "w" || el[0] === "p") {
      const c = [el[1], el[2], el[3], el[4]] as number[];
      const horizontal = Math.abs(c[2] - c[0]) >= Math.abs(c[3] - c[1]);
      const [along, across] = horizontal ? [0, 1] : [1, 0];
      let spans: number[][] = [[Math.min(c[along], c[along + 2]), Math.max(c[along], c[along + 2])]];
      // Doorless openings cut the wall into separate pieces.
      for (const g of gaps) {
        if (Math.abs(g[across] - c[across]) > 3 || Math.abs(g[across + 2] - c[across]) > 3) continue;
        const from = Math.min(g[along], g[along + 2]), to = Math.max(g[along], g[along + 2]);
        spans = spans.flatMap(([s0, s1]) => (to <= s0 || from >= s1 ? [[s0, s1]] : [[s0, from], [to, s1]].filter(([p, q]) => q - p > 2)));
      }
      for (const [s0, s1] of spans) {
        const p = horizontal ? [X(s0), Y(c[1]), X(s1), Y(c[1])] : [X(c[0]), Y(s0), X(c[0]), Y(s1)];
        walls.push({ lx1: m(p[0]), ly1: m(p[1]), lx2: m(p[2]), ly2: m(p[3]), thicknessMm: el[0] === "w" ? 60 : 40 });
      }
      continue;
    }
    rest.push(el);
  }
  // The box is unchanged by filtering, so the remaining drawing keeps its position.
  const markup = drawPlan({ ...plan, els: rest }, t.width * SCALE, t.length * SCALE, 0, 0, false);
  return { markup, openings, walls };
}

/** Pixels per metre of the markup returned by planModel. */
export const PLAN_SCALE = SCALE;

/** Small plan without dimension lines, for the picker cards. */
export function floorplanPreview(t: PlannerType): string {
  const plan: Plan = PLANS[t.code] ?? { box: [0, 0, 1, 1], shell: "solid", els: [] };
  const W = t.width * SCALE;
  const H = t.length * SCALE;
  const o = overhang(plan, W, H);
  const vbW = W + o.left + o.right + 4;
  const vbH = H + o.top + o.bottom + 4;
  return `<svg viewBox="0 0 ${r(vbW)} ${r(vbH)}" style="width:100%;height:100%" aria-hidden="true">${drawPlan(plan, W, H, o.left + 2, o.top + 2)}</svg>`;
}

export function floorplanSvg(t: PlannerType): string {
  const plan: Plan = PLANS[t.code] ?? { box: [0, 0, 1, 1], shell: "solid", els: [] };
  const W = t.width * SCALE;
  const H = t.length * SCALE;

  const { left, right, top, bottom } = overhang(plan, W, H);

  const ox = left + 24;
  const oy = top + 4;
  const vbW = ox + W + Math.max(right + 4, 10);
  const dimY = oy + H + bottom + 9;
  const vbH = dimY + 28;
  const dimX = ox - left - 9;
  const midY = oy + H / 2;
  const cx = ox + W / 2;
  const font = `font-family="IBM Plex Mono, ui-monospace, monospace"`;
  const dim = (x1: number, y1: number, x2: number, y2: number) => line(x1, y1, x2, y2, 0.6, 'stroke-dasharray="3 2.4"', DIM);
  const tick = (x1: number, y1: number, x2: number, y2: number) => line(x1, y1, x2, y2, 0.7, "", DIM);

  return `<svg viewBox="0 0 ${r(vbW)} ${r(vbH)}" width="${r(vbW)}" height="${r(vbH)}" style="max-width:100%;height:auto" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t.name}, ${t.code}, ${fmt(t.width)} × ${fmt(t.length)} m">
    ${drawPlan(plan, W, H, ox, oy)}
    ${dim(dimX, oy, dimX, oy + H)}${tick(dimX - 3, oy, dimX + 3, oy)}${tick(dimX - 3, oy + H, dimX + 3, oy + H)}
    <text x="${r(dimX - 4)}" y="${r(midY)}" fill="${DIM}" ${font} font-size="8.5" text-anchor="middle" transform="rotate(-90 ${r(dimX - 4)} ${r(midY)})">${fmt(t.length)} m</text>
    ${dim(ox, dimY, ox + W, dimY)}${tick(ox, dimY - 3, ox, dimY + 3)}${tick(ox + W, dimY - 3, ox + W, dimY + 3)}
    <text x="${r(cx)}" y="${r(dimY + 13)}" fill="${DIM}" ${font} font-size="9" text-anchor="middle">${fmt(t.width)} m</text>
    <text x="${r(cx)}" y="${r(dimY + 24)}" fill="${INK}" ${font} font-size="9" font-weight="600" text-anchor="middle">${t.code}</text>
  </svg>`;
}
