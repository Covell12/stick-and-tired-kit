import React from 'react';
import {clamp} from './anim';
import {FONT} from './props';
import {INK} from './Stickman';

/**
 * Backrooms corridors (added by backrooms-loop, Dec 3, 2026): the shared internet setting only (yellow striped wallpaper, damp mustard carpet,
 * drop-ceiling tiles with fluorescent panels, endless empty rooms). Nothing from any particular film, game or web series.
 *
 * Unlike the flat sets in backgrounds.tsx this is a small fake-3D engine drawn in SVG: real one-point perspective with a camera you can move,
 * turn (yaw), tilt (pitch) and roll, so a camera can walk behind the host down a corridor and whip round corners.
 *   World units are metres. The corridor runs along +z, x = -1.5 (left wall) to 1.5 (right wall), y = 0 (carpet) to 2.7 (ceiling).
 *   `View(cam, zmap)` projects world points: focal length BF px, vanishing point (BVX, BVY) when yaw and pitch are 0. `zmap` bends z before
 *   projecting (stretch a corridor so it is "too long"). `v.pt`, `v.poly`, `v.line` give screen points, SVG paths (clipped at the near plane)
 *   and lines with a width that shrinks with distance.
 *   `Lighting`: ambient level, fluorescent panels (z, on 0..1.2), an optional red glow (an EXIT sign) and light spilling through an open door.
 *   `<Room v spec L>`: one corridor: striped walls, carpet, ceiling grid with light panels (bloom when on), the end wall, side passages
 *   (`openings`, for turning corners), an optional door in the end wall (`endDoor`, swings open with `open` 0..1, `exit` puts a lit EXIT sign
 *   over it) and `beyond` (whatever is seen through that door, drawn first). Thick ink edges at every corner, thinner with distance.
 *   Decals (draw after the Room, same View): `WetStain` (always the same shape, so a room can "repeat"), `CeilDoor` (a door on the ceiling),
 *   `Doorway` (a dark opening in a wall), `Vent`, `CarpetStain`. `shade()` lights any colour like the room around it.
 *   `<BackroomsPreview>` is the gallery picture.
 * Moving parts: flickering and failing panels (drive `on` from the episode, e.g. with `flicker()`), the door, the stretch, and the camera itself.
 * Content area: it is a corridor, not a board; at eye level the ceiling (y 0 to about 600) is the calm zone for one or two lines of text.
 */
export const BF = 1000, BVX = 540, BVY = 820, NEAR = 0.05;
export const CW = 1.5, CH = 2.7;
export type Cam = {x: number; y: number; z: number; yaw: number; pitch: number; roll?: number};
export type V3 = [number, number, number];
type RGB = [number, number, number];

export class View {
  cy: number; sy: number; cp: number; sp: number;
  constructor(public cam: Cam, public zmap: (z: number) => number = (z) => z) {
    this.cy = Math.cos(cam.yaw); this.sy = Math.sin(cam.yaw); this.cp = Math.cos(cam.pitch); this.sp = Math.sin(cam.pitch);
  }
  /** world -> camera space (x right, y up, z forward) */
  cs(p: V3): V3 {
    const dx = p[0] - this.cam.x, dy = p[1] - this.cam.y, dz = this.zmap(p[2]) - this.cam.z;
    const x1 = dx * this.cy - dz * this.sy, z1 = dx * this.sy + dz * this.cy;
    return [x1, dy * this.cp - z1 * this.sp, dy * this.sp + z1 * this.cp];
  }
  scr(c: V3): [number, number] { return [BVX + (BF * c[0]) / c[2], BVY - (BF * c[1]) / c[2]]; }
  /** screen point and depth of a world point (null behind the camera) */
  pt(p: V3): {x: number; y: number; d: number} | null { const c = this.cs(p); if (c[2] < NEAR) return null; const [x, y] = this.scr(c); return {x, y, d: c[2]}; }
  /** level distance to a world point along the camera's heading, ignoring pitch: size a flat sprite (the host) by this, so a tilt does not grow him */
  flat(p: V3) { const dx = p[0] - this.cam.x, dz = this.zmap(p[2]) - this.cam.z; return dx * this.sy + dz * this.cy; }
  /** depth of a world point in front of the camera (may be negative) */
  depth(p: V3) { return this.cs(p)[2]; }
  /** closed SVG path of a flat polygon, clipped at the near plane; null if nothing is in front */
  poly(pts: V3[]): string | null {
    const c = pts.map((p) => this.cs(p)), out: V3[] = [];
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length], ia = a[2] >= NEAR, ib = b[2] >= NEAR;
      if (ia) out.push(a);
      if (ia !== ib) { const u = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, NEAR]); }
    }
    if (out.length < 3) return null;
    return out.map((q, i) => { const [x, y] = this.scr(q); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('') + 'Z';
  }
  /** a line between two world points, clipped; returns endpoints and the depth of its middle */
  line(a: V3, b: V3): {x1: number; y1: number; x2: number; y2: number; d: number} | null {
    let ca = this.cs(a), cb = this.cs(b);
    if (ca[2] < NEAR && cb[2] < NEAR) return null;
    const cut = (p: V3, q: V3): V3 => { const u = (NEAR - p[2]) / (q[2] - p[2]); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, NEAR]; };
    if (ca[2] < NEAR) ca = cut(ca, cb); else if (cb[2] < NEAR) cb = cut(cb, ca);
    const [x1, y1] = this.scr(ca), [x2, y2] = this.scr(cb);
    return {x1, y1, x2, y2, d: (ca[2] + cb[2]) / 2};
  }
}

// ---------- light and colour ----------
export type Lighting = {amb: number; lights: {z: number; on: number}[]; red?: {z: number; k: number}; spill?: {z: number; k: number}};
export const brightness = (L: Lighting, z: number) => {
  let b = L.amb;
  for (const l of L.lights) { const u = (z - l.z) / 2.1; if (u > -3 && u < 3) b += l.on * 0.72 * Math.exp(-u * u); }
  if (L.spill) { const u = (z - L.spill.z) / 2.4; b += L.spill.k * Math.exp(-u * u); }
  return clamp(b, 0, 1.25);
};
const mix = (a: RGB, b: RGB, u: number): RGB => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const css = (c: RGB) => `rgb(${Math.round(clamp(c[0], 0, 255))},${Math.round(clamp(c[1], 0, 255))},${Math.round(clamp(c[2], 0, 255))})`;
export const PAL = {
  wallA: [228, 206, 104] as RGB, wallB: [212, 189, 86] as RGB, wallDark: [40, 34, 16] as RGB,
  ceil: [238, 230, 188] as RGB, ceilDark: [46, 42, 28] as RGB,
  carpet: [178, 150, 68] as RGB, carpetDark: [34, 28, 12] as RGB,
  panelOn: [255, 253, 236] as RGB, panelOff: [128, 122, 98] as RGB,
};
/** colour `base` as lit at room position z, seen from `depth` metres away (haze far off, red glow near an EXIT sign) */
export const shade = (L: Lighting, base: RGB, dark: RGB, z: number, depth: number, extra = 0): string => {
  const b = clamp(brightness(L, z) + extra, 0, 1.25);
  let c = mix(dark, base, Math.min(1, b));
  if (b > 1) c = mix(c, [255, 252, 235], (b - 1) * 0.8);
  if (L.red) { const u = (z - L.red.z) / 3.2, g = L.red.k * Math.exp(-u * u); c = [c[0] + 95 * g, c[1] - c[1] * 0.3 * g, c[2] - c[2] * 0.38 * g]; }
  const fog = mix([26, 22, 10], [150, 134, 66], clamp(L.amb * 1.5)), f = 1 - Math.exp(-Math.max(0, depth) / 24);
  return css(mix(c, fog, f * 0.8));
};
const ew = (d: number, k = 1) => clamp((BF * 0.016 * k) / Math.max(0.1, d), 0.8, 13);

/** deterministic flicker for a panel: mostly on, dropping out in short bursts. Works for negative t too. */
export const flicker = (t: number, seed: number, rate = 0.22) => {
  const k = Math.floor(t * 14), h = (n: number) => { const x = Math.sin(n * 91.37 + seed * 17.13) * 43758.5453; return x - Math.floor(x); };
  const burst = h(Math.floor(t * 1.6) + 500) < rate;       // a burst lasts about 0.6 s
  if (!burst) return 1;
  const r = h(k);
  return r < 0.45 ? 0.08 : r < 0.7 ? 0.55 : 1;
};
/** a panel that dies at `at`: stutters for 0.45 s, then stays off */
export const dying = (t: number, at: number, seed: number) => (t < at ? flicker(t, seed, 0.1) : t < at + 0.45 ? [1, 0.1, 0.8, 0, 0.6, 0.05, 0.3, 0][Math.floor((t - at) * 17.8)] ?? 0 : 0);

// ---------- the corridor ----------
export type Opening = {side: -1 | 1; z0: number; z1: number; depth?: number; lit?: number};
export type EndDoor = {x0: number; x1: number; h: number; open: number; exit?: boolean; exitOn?: number};
export type RoomSpec = {z0: number; z1: number; openings?: Opening[]; endDoor?: EndDoor; lightZ: number[]};

const cutHoles = (a: number, b: number, holes: [number, number][]): [number, number][] => {
  let parts: [number, number][] = [[a, b]];
  for (const [h0, h1] of holes) parts = parts.flatMap(([p, q]): [number, number][] => (h1 <= p || h0 >= q ? [[p, q]] : [...(h0 > p ? [[p, h0] as [number, number]] : []), ...(h1 < q ? [[h1, q] as [number, number]] : [])]));
  return parts;
};

const Edge: React.FC<{v: View; a: V3; b: V3; k?: number; color?: string}> = ({v, a, b, k = 1, color = INK}) => {
  const l = v.line(a, b);
  return l ? <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={color} strokeWidth={ew(l.d, k)} strokeLinecap="round" /> : null;
};
const Poly: React.FC<{v: View; pts: V3[]; fill: string; stroke?: string; sw?: number; opacity?: number}> = ({v, pts, fill, stroke, sw, opacity}) => {
  const d = v.poly(pts);
  return d ? <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={opacity} /> : null;
};

/** One side passage seen through an opening in a wall (a corridor turning off to the left or right). */
const Passage: React.FC<{v: View; o: Opening; L: Lighting}> = ({v, o, L}) => {
  const s = o.side, D = o.depth ?? 6, xs = s * CW, xe = s * (CW + D), lit = o.lit ?? 0.9;
  const PL: Lighting = {amb: lit * 0.55, lights: [{z: 0, on: lit * 0.75}]};   // the passage's own light, measured along x
  const dOf = (x: number, z: number) => v.depth([x, 1.4, z]);
  const bands: React.ReactNode[] = [];
  for (let i = 0; i < D / 0.2; i++) {
    const xa = xs + s * i * 0.2, xb = xa + s * 0.2, xm = (xa + xb) / 2;
    bands.push(<Poly key={'pb' + i} v={v} pts={[[xa, 0, o.z1], [xb, 0, o.z1], [xb, CH, o.z1], [xa, CH, o.z1]]} fill={shade(PL, i % 2 ? PAL.wallB : PAL.wallA, PAL.wallDark, (xm - s * (CW + 2)) * s, dOf(xm, o.z1))} />);
  }
  const fl = (x: number) => shade(PL, PAL.carpet, PAL.carpetDark, (x - s * (CW + 2)) * s, dOf(x, (o.z0 + o.z1) / 2));
  const ce = (x: number) => shade(PL, PAL.ceil, PAL.ceilDark, (x - s * (CW + 2)) * s, dOf(x, (o.z0 + o.z1) / 2), 0.08);
  const pieces = [0, 1.5, 3, 4.5].map((k) => [xs + s * k, xs + s * Math.min(D, k + 1.5)]);
  const lx = s * (CW + 2), lz = (o.z0 + o.z1) / 2;
  return (
    <g>
      <Poly v={v} pts={[[xe, 0, o.z0], [xe, 0, o.z1], [xe, CH, o.z1], [xe, CH, o.z0]]} fill={shade(PL, PAL.wallA, PAL.wallDark, D - 2, dOf(xe, lz))} />
      {bands}
      {pieces.map(([a, b], i) => <Poly key={'pf' + i} v={v} pts={[[a, 0, o.z0], [b, 0, o.z0], [b, 0, o.z1], [a, 0, o.z1]]} fill={fl((a + b) / 2)} />)}
      {pieces.map(([a, b], i) => <Poly key={'pc' + i} v={v} pts={[[a, CH, o.z0], [b, CH, o.z0], [b, CH, o.z1], [a, CH, o.z1]]} fill={ce((a + b) / 2)} />)}
      <Poly v={v} pts={[[lx - 0.6, CH - 0.004, lz - 0.32], [lx + 0.6, CH - 0.004, lz - 0.32], [lx + 0.6, CH - 0.004, lz + 0.32], [lx - 0.6, CH - 0.004, lz + 0.32]]} fill={css(mix(PAL.panelOff, PAL.panelOn, clamp(lit)))} stroke={INK} sw={1.5} />
      <Edge v={v} a={[xs, 0, o.z1]} b={[xe, 0, o.z1]} /><Edge v={v} a={[xs, CH, o.z1]} b={[xe, CH, o.z1]} />
      <Edge v={v} a={[xe, 0, o.z1]} b={[xe, CH, o.z1]} />
    </g>
  );
};

export const Room: React.FC<{v: View; spec: RoomSpec; L: Lighting; beyond?: React.ReactNode}> = ({v, spec, L, beyond}) => {
  const {z0, z1} = spec, cz = v.cam.z, els: React.ReactNode[] = [];
  const d = (x: number, y: number, z: number) => v.depth([x, y, z]);
  const zStart = Math.max(z0, Math.floor((cz - 1) / 0.6) * 0.6);
  const ed = spec.endDoor;
  // 1. what is seen through the end door, then the end wall (with its door hole) and the door itself
  if (beyond && ed && ed.open > 0) els.push(<g key="beyond">{beyond}</g>);
  {
    const zc = z1, base = (x0: number, x1: number, y0: number, y1: number): V3[] => [[x0, y0, zc], [x1, y0, zc], [x1, y1, zc], [x0, y1, zc]];
    const de = d(0, 1.4, zc);
    {
      const wall = v.poly(base(-CW, CW, 0, CH)), hole = ed && ed.open > 0 ? v.poly(base(ed.x0, ed.x1, 0, ed.h)) : '';
      if (wall) els.push(<path key="end" d={wall + (hole ?? '')} fillRule="evenodd" fill={shade(L, PAL.wallA, PAL.wallDark, zc - 0.3, de)} />);
    }
    if (de < 14) for (let i = 1; i < 15; i += 2) {
      const xa = -CW + i * 0.2, xb = xa + 0.2;
      const hole = ed && xb > ed.x0 && xa < ed.x1;
      els.push(<Poly key={'eb' + i} v={v} pts={base(xa, xb, hole ? ed!.h : 0, CH)} fill={shade(L, PAL.wallB, PAL.wallDark, zc - 0.3, de)} />);
    }
    if (ed) {
      const fz = zc - 0.004, cas = 0.09;
      const ring = v.poly([[ed.x0 - cas, 0, fz], [ed.x1 + cas, 0, fz], [ed.x1 + cas, ed.h + cas, fz], [ed.x0 - cas, ed.h + cas, fz]]);
      const hole = v.poly([[ed.x0, 0, fz], [ed.x1, 0, fz], [ed.x1, ed.h, fz], [ed.x0, ed.h, fz]]);
      if (ring && hole) els.push(<path key="casing" d={ring + hole} fillRule="evenodd" fill={shade(L, [150, 128, 78], [30, 24, 12], zc, de)} stroke={INK} strokeWidth={ew(de, 0.6)} strokeLinejoin="round" />);
      if (ed.open <= 0 && hole) els.push(<path key="hole0" d={hole} fill="#000" />);
      // the door swings away from the camera on hinges at x0
      const w = ed.x1 - ed.x0, a = ed.open * 1.78, hx = ed.x0, px = hx + w * Math.cos(a), pz = zc + w * Math.sin(a);
      const P = (u: number, y: number): V3 => [hx + (px - hx) * u, y, zc + (pz - zc) * u];
      els.push(<Poly key="door" v={v} pts={[P(0, 0), P(1, 0), P(1, ed.h), P(0, ed.h)]} fill={shade(L, [176, 168, 136], [28, 26, 18], zc - 0.2, de, -0.05)} stroke={INK} sw={ew(de, 0.6)} />);
      els.push(<Poly key="bar" v={v} pts={[P(0.12, 0.98), P(0.9, 0.98), P(0.9, 1.08), P(0.12, 1.08)]} fill={shade(L, [90, 90, 92], [16, 16, 18], zc, de)} stroke={INK} sw={ew(de, 0.3)} />);
      els.push(<Poly key="kick" v={v} pts={[P(0.06, 0.06), P(0.94, 0.06), P(0.94, 0.3), P(0.06, 0.3)]} fill={shade(L, [150, 142, 112], [22, 20, 14], zc, de, -0.1)} />);
    }
    els.push(<Edge key="ec1" v={v} a={[-CW, 0, zc]} b={[-CW, CH, zc]} />, <Edge key="ec2" v={v} a={[CW, 0, zc]} b={[CW, CH, zc]} />);
    els.push(<Edge key="ec3" v={v} a={[-CW, 0, zc]} b={[CW, 0, zc]} />, <Edge key="ec4" v={v} a={[-CW, CH, zc]} b={[CW, CH, zc]} />);
  }
  // 2. side passages, seen through the holes left in the walls
  for (const [i, o] of (spec.openings ?? []).entries()) if (o.z1 > zStart) els.push(<Passage key={'pass' + i} v={v} o={o} L={L} />);
  // 3. carpet and ceiling slabs (0.6 m, the ceiling tile size)
  for (let z = zStart; z < z1 - 1e-6;) {
    const fine = z - cz < 10, zb = Math.min(z1, fine ? z + 0.3 : (Math.floor(z / 0.6 + 1e-6) + 1) * 0.6), zm = (z + zb) / 2, dd = d(0, 1, zm);
    const z_ = z; z = zb;
    if (dd < -1) continue;
    els.push(<Poly key={'f' + z_.toFixed(2)} v={v} pts={[[-CW, 0, z_], [CW, 0, z_], [CW, 0, zb], [-CW, 0, zb]]} fill={shade(L, PAL.carpet, PAL.carpetDark, zm, dd, -0.05)} stroke={fine ? shade(L, PAL.carpet, PAL.carpetDark, zm, dd, -0.05) : undefined} sw={0.6} />);
    const cf = shade(L, PAL.ceil, PAL.ceilDark, zm, dd, 0.12);
    els.push(<Poly key={'c' + z_.toFixed(2)} v={v} pts={[[-CW, CH, z_], [CW, CH, z_], [CW, CH, zb], [-CW, CH, zb]]} fill={cf} stroke={fine ? cf : undefined} sw={0.6} />);
    if (dd < 16 && Math.abs(zb / 0.6 - Math.round(zb / 0.6)) < 1e-3) els.push(<Edge key={'cl' + z_.toFixed(2)} v={v} a={[-CW, CH, zb]} b={[CW, CH, zb]} k={0.16} color={shade(L, [150, 140, 104], [20, 18, 12], zm, dd)} />);
  }
  for (const x of [-0.96, -0.32, 0.32, 0.96]) els.push(<Edge key={'cg' + x} v={v} a={[x, CH, zStart]} b={[x, CH, z1]} k={0.16} color={shade(L, [150, 140, 104], [20, 18, 12], cz + 4, 4)} />);
  // 4. walls in 0.2 m wallpaper stripes near the camera, plain further off; skipping the openings
  for (const side of [-1, 1] as const) {
    const holes = (spec.openings ?? []).filter((o) => o.side === side).map((o): [number, number] => [o.z0, o.z1]);
    const x = side * CW;
    let z = Math.floor(zStart / 0.2) * 0.2;
    while (z < z1 - 1e-6) {
      const near = z - cz < 9, step = near ? 0.2 : 0.6, zb = Math.min(z1, z + step), idx = Math.round(z / 0.2);
      for (const [a, b] of cutHoles(Math.max(z, z0), zb, holes)) {
        const zm = (a + b) / 2, dd = d(x, 1.4, zm);
        if (dd < -1) continue;
        const col = shade(L, near ? (idx % 2 ? PAL.wallB : PAL.wallA) : mix(PAL.wallA, PAL.wallB, 0.5), PAL.wallDark, zm, dd);
        els.push(<Poly key={`w${side}_${a.toFixed(2)}`} v={v} pts={[[x, 0, a], [x, 0, b], [x, CH, b], [x, CH, a]]} fill={col} stroke={near && dd < 6 ? col : undefined} sw={0.6} />);
        els.push(<Edge key={`wb${side}_${a.toFixed(2)}`} v={v} a={[x, 0, a]} b={[x, 0, b]} />, <Edge key={`wt${side}_${a.toFixed(2)}`} v={v} a={[x, CH, a]} b={[x, CH, b]} k={0.8} />);
      }
      z = zb;
    }
    for (const o of spec.openings ?? []) if (o.side === side) els.push(<Edge key={`oc${side}a${o.z0}`} v={v} a={[x, 0, o.z0]} b={[x, CH, o.z0]} k={1.1} />, <Edge key={`oc${side}b${o.z1}`} v={v} a={[x, 0, o.z1]} b={[x, CH, o.z1]} k={1.1} />);
  }
  // 5. light panels with a soft bloom around the ones that are on
  for (const [i, lz] of spec.lightZ.entries()) {
    if (lz < zStart - 1 || lz > z1) continue;
    const on = L.lights[i]?.on ?? 0, dd = d(0, CH, lz), y = CH - 0.004;
    if (dd < -1) continue;
    if (on > 0.3) {
      els.push(<Poly key={'g1' + i} v={v} pts={[[-0.78, y, lz - 1.05], [0.78, y, lz - 1.05], [0.78, y, lz + 1.05], [-0.78, y, lz + 1.05]]} fill="#fffbe6" opacity={0.16 * on} />);
      els.push(<Poly key={'g2' + i} v={v} pts={[[-0.5, y, lz - 0.8], [0.5, y, lz - 0.8], [0.5, y, lz + 0.8], [-0.5, y, lz + 0.8]]} fill="#fffbe6" opacity={0.22 * on} />);
    }
    const pc = mix(PAL.panelOff, PAL.panelOn, clamp(on));
    els.push(<Poly key={'p' + i} v={v} pts={[[-0.3, y, lz - 0.6], [0.3, y, lz - 0.6], [0.3, y, lz + 0.6], [-0.3, y, lz + 0.6]]} fill={on > 0.3 ? css(pc) : shade(L, pc, [30, 28, 20], lz, dd)} stroke={INK} sw={ew(dd, 0.25)} />);
    if (dd < 10) for (const zz of [-0.2, 0.2]) els.push(<Edge key={`pl${i}${zz}`} v={v} a={[-0.3, y - 0.002, lz + zz]} b={[0.3, y - 0.002, lz + zz]} k={0.12} color={on > 0.3 ? '#e8e0b8' : '#5a5544'} />);
  }
  // 6. EXIT sign over the end door, glowing red
  if (ed?.exit) {
    const on = ed.exitOn ?? 1, xc = (ed.x0 + ed.x1) / 2, sz = z1 - 0.07, y0 = ed.h + 0.16, y1 = ed.h + 0.46, c = v.pt([xc, (y0 + y1) / 2, sz]);
    if (c) {
      els.push(<circle key="eg" cx={c.x} cy={c.y} r={(BF * 1.5) / c.d} fill="url(#brExitGlow)" opacity={0.85 * on * clamp((c.d - 0.8) / 1.7)} />);
      els.push(<Poly key="eb" v={v} pts={[[xc - 0.34, y0, z1], [xc + 0.34, y0, z1], [xc + 0.34, y0, sz], [xc - 0.34, y0, sz]]} fill="#5a0d10" />);
      els.push(<Poly key="ef" v={v} pts={[[xc - 0.34, y0, sz], [xc + 0.34, y0, sz], [xc + 0.34, y1, sz], [xc - 0.34, y1, sz]]} fill={on > 0.5 ? '#e0262c' : '#6a1416'} stroke={INK} sw={ew(c.d, 0.5)} />);
      els.push(<text key="et" x={c.x} y={c.y + (BF * 0.075) / c.d} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={(BF * 0.21) / c.d} fill={on > 0.5 ? '#fff1e6' : '#b8656a'} letterSpacing={(BF * 0.02) / c.d}>EXIT</text>);
    }
  }
  return (
    <g>
      <defs>
        <radialGradient id="brExitGlow"><stop offset="0" stopColor="#ff3b30" stopOpacity="0.75" /><stop offset="0.35" stopColor="#ff2a20" stopOpacity="0.28" /><stop offset="1" stopColor="#ff2a20" stopOpacity="0" /></radialGradient>
      </defs>
      {els}
    </g>
  );
};

// ---------- decals (draw after the Room with the same View) ----------
const STAIN: [number, number][] = [[-0.42, 0.05], [-0.38, 0.22], [-0.25, 0.36], [-0.05, 0.42], [0.12, 0.38], [0.3, 0.3], [0.42, 0.14], [0.45, -0.02], [0.38, -0.12], [0.3, -0.14], [0.27, -0.42], [0.23, -0.45], [0.2, -0.15], [0.05, -0.17], [0.01, -0.62], [-0.04, -0.64], [-0.08, -0.19], [-0.2, -0.15], [-0.24, -0.33], [-0.28, -0.35], [-0.31, -0.12], [-0.4, -0.08]];
/** The same brown water stain with three drips, every time it is drawn (z, y = its centre on the wall). */
export const WetStain: React.FC<{v: View; L: Lighting; side: -1 | 1; z: number; y?: number; s?: number}> = ({v, L, side, z, y = 1.45, s = 1}) => {
  const x = side * (CW - 0.003), dd = v.depth([x, y, z]);
  if (dd < NEAR) return null;
  const P = (k: number): V3[] => STAIN.map(([a, b]) => [x, y + b * s * k, z + a * s * k * -side]);
  return (
    <g>
      <Poly v={v} pts={P(1.18)} fill={shade(L, [150, 118, 46], [24, 20, 8], z, dd)} opacity={0.45} />
      <Poly v={v} pts={P(1)} fill={shade(L, [118, 88, 30], [20, 16, 6], z, dd)} opacity={0.72} stroke={shade(L, [92, 66, 20], [14, 10, 4], z, dd)} sw={ew(dd, 0.25)} />
      <Poly v={v} pts={P(0.55)} fill={shade(L, [100, 72, 22], [16, 12, 4], z, dd)} opacity={0.5} />
    </g>
  );
};
/** A door set into the ceiling, long side along the corridor (x = its centre, z = its near end). */
export const CeilDoor: React.FC<{v: View; L: Lighting; x?: number; z: number; w?: number; l?: number}> = ({v, L, x = 0, z, w = 0.9, l = 2.0}) => {
  const y = CH - 0.005, dd = v.depth([x, y, z + l / 2]), f = 0.09;
  if (dd < NEAR) return null;
  const R = (x0: number, x1: number, z0: number, z1: number): V3[] => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
  const knob = v.pt([x + w / 2 - 0.12, y, z + l * 0.5]);
  const col = (c: RGB, k = 0) => shade(L, c, [28, 20, 10], z + l / 2, dd, k);
  return (
    <g>
      <Poly v={v} pts={R(x - w / 2 - f, x + w / 2 + f, z - f, z + l + f)} fill={col([136, 104, 60])} stroke={INK} sw={ew(dd, 0.6)} />
      <Poly v={v} pts={R(x - w / 2, x + w / 2, z, z + l)} fill={col([200, 160, 98])} stroke={INK} sw={ew(dd, 0.4)} />
      <Poly v={v} pts={R(x - w / 2 + 0.12, x + w / 2 - 0.12, z + 0.14, z + l * 0.46)} fill={col([178, 138, 80])} stroke={INK} sw={ew(dd, 0.2)} />
      <Poly v={v} pts={R(x - w / 2 + 0.12, x + w / 2 - 0.12, z + l * 0.54, z + l - 0.14)} fill={col([178, 138, 80])} stroke={INK} sw={ew(dd, 0.2)} />
      {knob && <circle cx={knob.x} cy={knob.y} r={(BF * 0.045) / knob.d} fill={col([224, 190, 70], 0.1)} stroke={INK} strokeWidth={ew(knob.d, 0.3)} />}
      {[0.25, 0.75].map((u) => <Poly key={u} v={v} pts={R(x - w / 2 - 0.02, x - w / 2 + 0.06, z + l * u - 0.07, z + l * u + 0.07)} fill={col([90, 84, 70])} />)}
    </g>
  );
};
/** A dark doorway in a side wall leading somewhere unlit (z = near jamb). */
export const Doorway: React.FC<{v: View; L: Lighting; side: -1 | 1; z: number; w?: number; h?: number}> = ({v, L, side, z, w = 1.0, h = 2.1}) => {
  const x = side * (CW - 0.003), dd = v.depth([x, 1, z + w / 2]);
  if (dd < NEAR) return null;
  const xr = side * (CW + 0.22);
  return (
    <g>
      <Poly v={v} pts={[[x, 0, z], [x, 0, z + w], [x, h, z + w], [x, h, z]]} fill={shade(L, [70, 58, 26], [10, 8, 4], z, dd, -0.35)} stroke={INK} sw={ew(dd, 0.8)} />
      <Poly v={v} pts={[[x, 0, z + w], [xr, 0, z + w], [xr, h, z + w], [x, h, z + w]]} fill={shade(L, PAL.wallB, PAL.wallDark, z + w, dd, -0.15)} stroke={INK} sw={ew(dd, 0.4)} />
      <Poly v={v} pts={[[x, h, z], [xr, h, z], [xr, h, z + w], [x, h, z + w]]} fill={shade(L, [120, 104, 50], [12, 10, 4], z, dd, -0.3)} />
    </g>
  );
};
/** A small air vent high on a wall. */
export const Vent: React.FC<{v: View; L: Lighting; side: -1 | 1; z: number; y?: number}> = ({v, L, side, z, y = 2.25}) => {
  const x = side * (CW - 0.004), dd = v.depth([x, y, z]);
  if (dd < NEAR) return null;
  return (
    <g>
      <Poly v={v} pts={[[x, y - 0.16, z - 0.28], [x, y - 0.16, z + 0.28], [x, y + 0.16, z + 0.28], [x, y + 0.16, z - 0.28]]} fill={shade(L, [196, 190, 160], [24, 22, 16], z, dd)} stroke={INK} sw={ew(dd, 0.35)} />
      {[-0.08, 0, 0.08].map((k) => <Edge key={k} v={v} a={[x, y + k, z - 0.22]} b={[x, y + k, z + 0.22]} k={0.18} color={shade(L, [90, 86, 70], [10, 10, 8], z, dd)} />)}
    </g>
  );
};
/** A damp patch on the carpet (x, z = centre). */
export const CarpetStain: React.FC<{v: View; L: Lighting; x: number; z: number; r?: number; seed?: number}> = ({v, L, x, z, r = 0.5, seed = 1}) => {
  const dd = v.depth([x, 0, z]);
  if (dd < NEAR) return null;
  const blob = (s: number): V3[] => Array.from({length: 28}, (_, i) => { const a = (i / 28) * Math.PI * 2, k = s * r * (1 + 0.16 * Math.sin(a * 2 + seed) + 0.09 * Math.sin(a * 3 + seed * 2.1)); return [x + Math.cos(a) * k * 1.35, 0.003, z + Math.sin(a) * k]; });
  return <g><Poly v={v} pts={blob(1)} fill={shade(L, [150, 124, 52], [24, 20, 8], z, dd)} opacity={0.45} /><Poly v={v} pts={blob(0.62)} fill={shade(L, [132, 106, 42], [20, 16, 6], z, dd)} opacity={0.45} /></g>;
};
/** Light from an open door lying on the carpet in front of it. */
export const Spill: React.FC<{v: View; x0: number; x1: number; z: number; k: number}> = ({v, x0, x1, z, k}) => (k <= 0 ? null : (
  <g>{[0, 1, 2, 3].map((i) => <Poly key={i} v={v} pts={[[x0 - 0.05 * i, 0.004, z - 0.6 * i], [x1 + 0.12 * i, 0.004, z - 0.6 * i], [x1 + 0.12 * (i + 1), 0.004, z - 0.6 * (i + 1)], [x0 - 0.05 * (i + 1), 0.004, z - 0.6 * (i + 1)]]} fill="#fff3c4" opacity={k * (0.55 - i * 0.12)} />)}</g>
));

/** The gallery picture: a lit corridor with the repeating stain, a dark doorway and a turn to the right at the far end. */
export const BackroomsPreview: React.FC<{t: number}> = ({t}) => {
  const v = new View({x: 0.3, y: 1.6, z: 0.4, yaw: 0, pitch: -0.02});
  const lightZ = [1.2, 3.6, 6.0, 8.4, 10.8, 13.2];
  const L: Lighting = {amb: 0.42, lights: lightZ.map((z, i) => ({z, on: i === 1 ? flicker(t, 3) : 1}))};
  return (
    <g>
      <rect x={-100} y={-100} width={1280} height={2120} fill="#2a2410" />
      <Room v={v} spec={{z0: 0, z1: 13.5, lightZ, openings: [{side: 1, z0: 8.9, z1: 10.4}]}} L={L} />
      <Doorway v={v} L={L} side={-1} z={4.6} /><WetStain v={v} L={L} side={1} z={6.5} /><Vent v={v} L={L} side={-1} z={9.6} /><CarpetStain v={v} L={L} x={0.6} z={5.2} />
    </g>
  );
};
