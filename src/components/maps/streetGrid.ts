/** A made-up street plan, generated from a booking ID so a booking always gets the same map. */

export type Pt = [number, number];
export const MAP_W = 420;
export const MAP_H = 320;

function seeded(text: string) {
  let s = 7;
  for (const c of text) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export interface StreetMap {
  blocks: Array<{ points: string; kind: 'land' | 'park' | 'lake' }>;
  arterials: string[];
  route: Pt[];
}

export function buildStreetMap(key: string): StreetMap {
  const rand = seeded(key);
  const axis = (n: number, start: number) => {
    const out = [start];
    for (let i = 1; i < n; i++) out.push(out[i - 1]! + 38 + rand() * 28);
    return out;
  };
  const xs = axis(15, -170);
  const ys = axis(15, -170);
  const tilt = (-9 - rand() * 9) * (Math.PI / 180);
  const project = (c: number, r: number, dx = 0, dy = 0): Pt => {
    const x = xs[c]! + dx - MAP_W / 2 + Math.sin(ys[r]! / 90) * 7;
    const y = ys[r]! + dy - MAP_H / 2 + Math.sin(xs[c]! / 80) * 9;
    return [x * Math.cos(tilt) - y * Math.sin(tilt) + MAP_W / 2, x * Math.sin(tilt) + y * Math.cos(tilt) + MAP_H / 2];
  };
  const str = (pts: Pt[]) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');

  const near = (list: number[], target: number) => list.reduce((best, v, i) => (Math.abs(v - target) < Math.abs(list[best]! - target) ? i : best), 0);
  /** The junction that lands closest to a point on the finished map, so pins never sit at the edge. */
  const nodeAt = (x: number, y: number) => {
    let best = { c: 0, r: 0, d: Infinity };
    xs.forEach((_, c) => ys.forEach((__, r) => { const p = project(c, r); const d = Math.hypot(p[0] - x, p[1] - y); if (d < best.d) best = { c, r, d }; }));
    return best;
  };
  const from = nodeAt(105 + rand() * 25, 218);
  const to = nodeAt(290 + rand() * 25, 125);
  const artC = near(xs, 200); const artR = near(ys, 165);

  const blocks: StreetMap['blocks'] = [];
  const parkAt = [near(xs, 130), near(ys, 90)]; const lakeAt = [near(xs, 280), near(ys, 260)];
  for (let c = 0; c < xs.length - 1; c++) {
    for (let r = 0; r < ys.length - 1; r++) {
      const l = c === artC ? 7 : 3; const t = r === artR ? 7 : 3;
      const rt = c + 1 === artC ? 7 : 3; const b = r + 1 === artR ? 7 : 3;
      const roll = rand();
      const kind = c === parkAt[0] && r === parkAt[1] ? 'park' : c === lakeAt[0] && (r === lakeAt[1] || r === lakeAt[1]! + 1) ? 'lake' : roll > 0.94 ? 'park' : 'land';
      blocks.push({ kind, points: str([project(c, r, l, t), project(c + 1, r, -rt, t), project(c + 1, r + 1, -rt, -b), project(c, r + 1, l, -b)]) });
    }
  }
  const arterials = [str(xs.map((_, c) => project(c, artR))), str(ys.map((_, r) => project(artC, r)))];

  // Walk the grid in a few legs so the drawn route always follows streets.
  const route: Pt[] = [project(from.c, from.r)];
  let { c, r } = from;
  const legs: Array<['c' | 'r', number]> = [['r', Math.max(to.r, from.r - 1)], ['c', artC], ['r', artR], ['c', Math.min(to.c, artC + 1)], ['r', to.r], ['c', to.c]];
  for (const [dir, end] of legs) {
    while ((dir === 'c' ? c : r) !== end) {
      if (dir === 'c') c += Math.sign(end - c); else r += Math.sign(end - r);
      route.push(project(c, r));
    }
  }
  return { blocks, arterials, route };
}

/** Splits a polyline at a fraction of its length. */
export function splitRoute(route: Pt[], progress: number) {
  const lengths = route.slice(1).map((p, i) => Math.hypot(p[0] - route[i]![0], p[1] - route[i]![1]));
  let left = lengths.reduce((a, b) => a + b, 0) * progress;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i]!;
    if (left <= len) {
      const k = len ? left / len : 0;
      const [a, b] = [route[i]!, route[i + 1]!];
      const at: Pt = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
      return { at, done: [...route.slice(0, i + 1), at], ahead: [at, ...route.slice(i + 1)] };
    }
    left -= len;
  }
  const end = route.at(-1)!;
  return { at: end, done: route, ahead: [end] };
}
export const toPath = (pts: Pt[]) => `M${pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`;
