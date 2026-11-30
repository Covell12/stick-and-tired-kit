import {random} from 'remotion';

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (u: number) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const eback = (u: number) => { u = clamp(u); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
export const eout = (u: number) => 1 - (1 - clamp(u)) ** 3;
export const ein = (u: number) => clamp(u) ** 3;
const EASE: Record<string, (u: number) => number> = {io: smooth, back: eback, out: eout, in: ein, lin: (u) => clamp(u)};
/** 0 before t0, then springs up to 1 with a little overshoot */
export const pop = (t: number, t0: number, d = 0.35) => (t < t0 ? 0 : eback((t - t0) / d));
export const rnd = (seed: string | number, a = 0, b = 1) => a + (b - a) * random(seed);

export type Pose = Record<string, number>;
export const DEF: Pose = {
  px: 540, hy: 142, rot: 0, lean: 0, tilt: 0, face: 0.6,
  a1: -0.3, a2: -0.15, b1: 0.3, b2: 0.15,
  lfx: -32, lfy: 142, rfx: 32, rfy: 142,
  eo: 1, lx: 0, ly: 0, mo: 0, smile: 1, xe: 0, wink: 0, brow: 0, sq: 0, kn: 0,
};
export const REST = {a1: -0.3, a2: -0.15, b1: 0.3, b2: 0.15};
export const STAND = {hy: 142, lfx: -32, lfy: 142, rfx: 32, rfy: 142, rot: 0, lean: 0, tilt: 0, kn: 0};

/** Keyframe tracks: one list of [time, value, ease] per pose parameter. */
export class Tracks {
  tr: Record<string, [number, number, string][]> = {};
  constructor(def: Pose = DEF) { for (const k in def) this.tr[k] = [[-1, def[k], 'io']]; }
  /** key some parameters at time t; ease describes the move INTO this key */
  K(t: number, vals: Pose, ease = 'back') {
    for (const k in vals) {
      const l = this.tr[k]; if (!l) throw new Error(`unknown pose parameter "${k}"`);
      if (t < l[l.length - 1][0] - 1e-6) throw new Error(`key for "${k}" at ${t.toFixed(2)}s is earlier than the previous key at ${l[l.length - 1][0].toFixed(2)}s: keys must be added in time order`);
      l.push([t, vals[k], ease]);
    }
    return this;
  }
  /** hold: repeat the last value at time t (so the next key starts moving from t) */
  H(t: number, ...keys: string[]) { for (const k of keys.length ? keys : Object.keys(this.tr)) { const l = this.tr[k]; if (t > l[l.length - 1][0]) l.push([t, l[l.length - 1][1], 'lin']); } return this; }
  val(k: string, t: number) {
    const tr = this.tr[k];
    for (let i = tr.length - 1; i >= 0; i--) {
      if (t >= tr[i][0]) {
        if (i === tr.length - 1) return tr[i][1];
        const [t0, v0] = tr[i]; const [t1, v1, e] = tr[i + 1];
        return v0 + (v1 - v0) * EASE[e]((t - t0) / (t1 - t0));
      }
    }
    return tr[0][1];
  }
  pose(t: number): Pose { const p: Pose = {}; for (const k in this.tr) p[k] = this.val(k, t); return p; }
}

/** Hand-keyed run cycle with the planted foot locked to the ground. phase is in cycles (2 steps per cycle). */
const RUN_A = 48, RUN_B = 78, RUN_C = 0.36;
export const RUN_STRIDE = (RUN_A + RUN_B) / RUN_C; // local px travelled per cycle
export function runPose(phase: number): Pose {
  const p = ((phase % 1) + 1) % 1;
  const hy = 130 + 12 * Math.cos(4 * Math.PI * (p - 0.43));
  const foot = (q: number) => {
    q = ((q % 1) + 1) % 1;
    if (q < RUN_C) return {x: RUN_A - (RUN_A + RUN_B) * (q / RUN_C), lift: 0};
    const u = (q - RUN_C) / (1 - RUN_C);
    return {x: lerp(-RUN_B, RUN_A, smooth(Math.pow(u, 1.15))), lift: 84 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.75)), 0.9)};
  };
  const L = foot(p), R = foot(p + 0.5);
  const sw = Math.cos(2 * Math.PI * (p - 0.08));
  return {
    hy, lean: 0.32, tilt: -0.12 + 0.04 * Math.sin(4 * Math.PI * p), face: 1, kn: 1,
    lfx: L.x, lfy: hy - L.lift, rfx: R.x, rfy: hy - R.lift,
    a1: -1.0 * sw + 0.1, a2: -1.0 * sw + 0.1 + 1.55, b1: 1.0 * sw + 0.1, b2: 1.0 * sw + 0.1 + 1.55,
    eo: 1.15, sq: 0.06 * Math.cos(4 * Math.PI * (p - 0.18)),
  };
}

/** Timing helper built from timing.json: T.s('s3') start, T.e('s3') end, T.w('s3','resigns') time a word is spoken */
export type Timing = {fps: number; duration: number; sentences: {id: string; text: string; start: number; end: number; words: {w: string; t0: number; t1: number}[]}[]; mouth: number[]};
export const cues = (tm: Timing) => {
  const get = (id: string) => { const s = tm.sentences.find((x) => x.id === id); if (!s) throw new Error('no sentence ' + id); return s; };
  return {
    s: (id: string) => get(id).start,
    e: (id: string) => get(id).end,
    w: (id: string, word: string, nth = 0) => {
      const m = get(id).words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9]/g, '') === word.toLowerCase());
      if (!m[nth]) throw new Error(`no word ${word} in ${id}`);
      return m[nth].t0;
    },
    mouth: (t: number) => tm.mouth[Math.min(tm.mouth.length - 1, Math.max(0, Math.round(t * tm.fps)))] ?? 0,
  };
};
