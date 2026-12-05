/**
 * CR-04 (FR-09, AC-16, AC-17): procedural mountain ridge.
 *
 * Pure functions only (no React, no DOM) so the geometry can be checked by
 * scripts/check-ridge.ts. Everything is deterministic: the same peaks.json
 * always produces the same drawing (the random generator is seeded from
 * the peak slugs, not from Math.random).
 *
 * Coordinates are SVG viewBox units, y grows downwards.
 */

export const VB_W = 1000;
export const VB_H = 420;
export const BASE_Y = 380;
export const MIN_H = 70;
export const MAX_H = 330;
/** Peaks at or above this altitude (metres) get a snow cap. */
export const SNOW_LINE_M = 3300;

export type Pt = [number, number];

export interface PeakInput {
  slug: string;
  altitude: number;
}

export interface Summit {
  slug: string;
  altitude: number;
  /** Summit position, identical to points[index]. */
  x: number;
  y: number;
  /** Height above BASE_Y. */
  h: number;
  /** Index of the summit in the ridge polyline. */
  index: number;
  /** Index of the valley (or edge) point on the left / right of the summit. */
  leftValley: number;
  rightValley: number;
  snow: boolean;
}

export interface Ridge {
  points: Pt[];
  summits: Summit[];
}

/* ---------- seeded random ---------- */

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ---------- heights ---------- */

/** Height is proportional to the real altitude (linear between min and max). */
export function peakHeights(altitudes: number[]): number[] {
  const min = Math.min(...altitudes);
  const max = Math.max(...altitudes);
  const span = max - min;
  if (span === 0) return altitudes.map(() => (MIN_H + MAX_H) / 2);
  return altitudes.map((a) => MIN_H + ((a - min) / span) * (MAX_H - MIN_H));
}

export function summitX(i: number, n: number): number {
  if (n === 1) return VB_W / 2;
  const padX = VB_W / (n * 2);
  return padX + (i * (VB_W - 2 * padX)) / (n - 1);
}

/* ---------- front ridge (passes through the real summits) ---------- */

/**
 * Jagged intermediate points on a slope from P to Q. The points always stay
 * strictly between the heights of P and Q, so a summit is never overtaken by
 * its own slope and a valley is never undercut.
 */
function slope(P: Pt, Q: Pt, r: () => number): Pt[] {
  const out: Pt[] = [];
  const k = 3 + Math.floor(r() * 3); // 3..5 points
  const top = Math.min(P[1], Q[1]);
  const bottom = Math.max(P[1], Q[1]);
  const amp = Math.abs(Q[1] - P[1]) * 0.11 + 2;
  let prevX = P[0];
  for (let j = 1; j <= k; j++) {
    const t = j / (k + 1);
    const taper = Math.sin(Math.PI * t);
    let x = lerp(P[0], Q[0], t) + (r() * 2 - 1) * ((Q[0] - P[0]) / (k + 1)) * 0.2;
    x = clamp(x, prevX + 1, Q[0] - 1);
    let y = lerp(P[1], Q[1], t) + (r() * 2 - 1) * amp * taper;
    y = clamp(y, top + 2.5, bottom - 2.5);
    out.push([x, y]);
    prevX = x;
  }
  return out;
}

export function buildRidge(peaks: PeakInput[]): Ridge {
  const n = peaks.length;
  if (n === 0) return { points: [], summits: [] };

  const hs = peakHeights(peaks.map((p) => p.altitude));
  const sum: Pt[] = peaks.map((_, i) => [summitX(i, n), BASE_Y - hs[i]]);

  const points: Pt[] = [];
  const summits: Summit[] = [];
  const valleyIdx: number[] = []; // valleyIdx[i] = valley between summit i and i+1

  // left edge
  const leftEdge: Pt = [0, BASE_Y - hs[0] * 0.35];
  points.push(leftEdge);
  points.push(...slope(leftEdge, sum[0], mulberry32(hashSeed(`edge>${peaks[0].slug}`))));

  for (let i = 0; i < n; i++) {
    const index = points.length;
    points.push(sum[i]);
    summits.push({
      slug: peaks[i].slug,
      altitude: peaks[i].altitude,
      x: sum[i][0],
      y: sum[i][1],
      h: hs[i],
      index,
      leftValley: 0, // filled below
      rightValley: 0,
      snow: peaks[i].altitude >= SNOW_LINE_M,
    });

    if (i < n - 1) {
      // The random generator is seeded by the two neighbouring slugs, so adding
      // a peak does not reshuffle the slopes of the peaks that were already there.
      const r = mulberry32(hashSeed(`${peaks[i].slug}>${peaks[i + 1].slug}`));
      const dx = sum[i + 1][0] - sum[i][0];
      const vx = sum[i][0] + dx * (0.38 + 0.24 * r());
      const vh = Math.min(hs[i], hs[i + 1]) * (0.28 + 0.26 * r());
      const V: Pt = [vx, BASE_Y - vh];
      points.push(...slope(sum[i], V, r));
      valleyIdx[i] = points.length;
      points.push(V);
      points.push(...slope(V, sum[i + 1], r));
    }
  }

  // right edge
  const rightEdge: Pt = [VB_W, BASE_Y - hs[n - 1] * 0.35];
  points.push(
    ...slope(sum[n - 1], rightEdge, mulberry32(hashSeed(`${peaks[n - 1].slug}>edge`)))
  );
  points.push(rightEdge);

  summits.forEach((s, i) => {
    s.leftValley = i === 0 ? 0 : valleyIdx[i - 1];
    s.rightValley = i === n - 1 ? points.length - 1 : valleyIdx[i];
  });

  return { points, summits };
}

/** Checks AC-16 and AC-17. Returns a list of problems (empty = OK). */
export function validateRidge(ridge: Ridge): string[] {
  const problems: string[] = [];
  const { points, summits } = ridge;

  summits.forEach((s, i) => {
    const p = points[s.index];
    if (p[0] !== s.x || p[1] !== s.y) {
      problems.push(`${s.slug}: summit data differs from the polyline point (AC-17)`);
    }
    // every other point of the summit's own basin must be lower (larger y)
    for (let k = s.leftValley; k <= s.rightValley; k++) {
      if (k !== s.index && points[k][1] <= s.y) {
        problems.push(`${s.slug}: point ${k} is not lower than the summit (AC-16)`);
        break;
      }
    }
    // the valley on each side must be lower than BOTH neighbouring summits
    if (i < summits.length - 1) {
      const v = points[s.rightValley];
      const next = summits[i + 1];
      if (!(v[1] > s.y && v[1] > next.y)) {
        problems.push(`${s.slug}→${next.slug}: valley is not lower than both summits (AC-16)`);
      }
    }
    // a summit must be a strict local maximum of the polyline
    const before = points[s.index - 1];
    const after = points[s.index + 1];
    if (!(before[1] > s.y && after[1] > s.y)) {
      problems.push(`${s.slug}: not a local maximum (AC-16)`);
    }
  });

  // x must increase along the polyline (no folding back)
  for (let k = 1; k < points.length; k++) {
    if (!(points[k][0] > points[k - 1][0])) {
      problems.push(`x does not increase at point ${k}`);
      break;
    }
  }
  return problems;
}

/* ---------- background layers ---------- */

function valueNoise(r: () => number, cells: number): (x: number) => number {
  const lattice = Array.from({ length: cells + 2 }, () => r());
  return (x: number) => {
    const f = x * cells;
    const i = Math.floor(f);
    const t = f - i;
    const s = t * t * (3 - 2 * t);
    return lerp(lattice[i], lattice[i + 1], s);
  };
}

/** Ridged multi-octave noise: sharp crests, wide valleys. Looks like a mountain range. */
export function layerRidge(seedKey: string, baseline: number, amp: number, steps = 48): Pt[] {
  const r = mulberry32(hashSeed(seedKey));
  const octaves = [valueNoise(r, 3), valueNoise(r, 7), valueNoise(r, 16), valueNoise(r, 33)];
  const weights = [0.55, 0.28, 0.12, 0.05];
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    let v = 0;
    octaves.forEach((o, k) => {
      v += weights[k] * (1 - Math.abs(2 * o(u) - 1));
    });
    pts.push([u * VB_W, baseline - amp * v]);
  }
  return pts;
}

/* ---------- svg path helpers ---------- */

const f = (n: number) => n.toFixed(1);

export function linePath(pts: Pt[]): string {
  return pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${f(x)},${f(y)}`).join(' ');
}

export function areaPath(pts: Pt[], bottom: number): string {
  if (pts.length === 0) return '';
  return `${linePath(pts)} L${f(pts[pts.length - 1][0])},${bottom} L${f(pts[0][0])},${bottom} Z`;
}

function polygon(pts: Pt[]): string {
  return `${linePath(pts)} Z`;
}

/** Height (y) of the polyline at a given x. */
function yAt(points: Pt[], x: number): number {
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      return lerp(y0, y1, (x - x0) / (x1 - x0 || 1));
    }
  }
  return points[points.length - 1][1];
}

/* ---------- rock faces and snow ---------- */

export interface Facets {
  shadow: string[];
  light: string[];
  snow: string[];
}

/**
 * Stylised shading: each summit gets a dark face on its right slope and a
 * slightly lighter face on its left slope, split by a crease that runs down
 * from the summit. Peaks above SNOW_LINE_M get a snow cap with a jagged edge.
 */
export function buildFacets(ridge: Ridge): Facets {
  const { points, summits } = ridge;
  const shadow: string[] = [];
  const light: string[] = [];
  const snow: string[] = [];

  for (const s of summits) {
    const S: Pt = [s.x, s.y];
    const lv = points[s.leftValley];
    const rv = points[s.rightValley];
    const dxr = rv[0] - s.x;
    const dyr = rv[1] - s.y;
    const c1: Pt = [s.x - 0.03 * dxr, s.y + 0.38 * dyr];
    const c2: Pt = [s.x - 0.12 * dxr, s.y + 0.8 * dyr];

    shadow.push(polygon([S, ...points.slice(s.index + 1, s.rightValley + 1), c2, c1]));
    light.push(polygon([S, c1, c2, lv, ...points.slice(s.leftValley + 1, s.index)]));

    if (s.snow) {
      const depth = s.h * 0.2;
      const targetY = s.y + depth;

      let li = s.index;
      while (li > 0 && points[li][1] < targetY) li--;
      let ri = s.index;
      while (ri < points.length - 1 && points[ri][1] < targetY) ri++;

      const a = points[li];
      const a2 = points[li + 1];
      const b = points[ri];
      const b2 = points[ri - 1];
      const tl = (targetY - a[1]) / (a2[1] - a[1] || 1);
      const tr = (targetY - b[1]) / (b2[1] - b[1] || 1);
      const lp: Pt = [lerp(a[0], a2[0], tl), targetY];
      const rp: Pt = [lerp(b[0], b2[0], tr), targetY];

      // jagged lower edge, kept inside the mountain
      const teeth: Pt[] = [];
      const m = 5;
      for (let k = 1; k <= m; k++) {
        const x = lerp(rp[0], lp[0], k / (m + 1));
        const wanted = targetY + (k % 2 === 0 ? -depth * 0.35 : depth * 0.18);
        teeth.push([x, Math.max(wanted, yAt(points, x) + 1.5)]);
      }
      snow.push(polygon([lp, ...points.slice(li + 1, ri), rp, ...teeth]));
    }
  }
  return { shadow, light, snow };
}
