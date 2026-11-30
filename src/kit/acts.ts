import {lerp, Pose, REST, runPose, seg, smooth, STAND, Tracks} from './anim';

/**
 * POSE = named poses (fragments: only the parameters they care about).  Mix them: P.K(t, {...POSE.shock, face: 1})
 * act  = ready-made moves that add several keys to a Tracks. Each takes the time the move STARTS.
 * Angles: 0 = arm hangs down, +1.57 = points screen-right, 3.14 = straight up, negative = screen-left.
 * a = screen-left arm, b = screen-right arm (b is drawn in front and is the one that holds handB / handBUp).
 */
export const POSE = {
  rest: {...REST},
  stand: {...STAND},
  neutralFace: {eo: 1, mo: 0, brow: 0, smile: 1, xe: 0, wink: 0, lx: 0, ly: 0},
  lookUp: {ly: -1, tilt: -0.12},
  lookCam: {face: 0, lx: 0, ly: 0, tilt: 0.05},
  lookLeft: {face: -0.7, lx: -1, tilt: -0.1},
  lookRight: {face: 0.8, lx: 1, tilt: 0.1},
  presentUp: {b1: 2.5, b2: 3.0, a1: -0.5, a2: 0.6, ly: -1, tilt: -0.12}, // "look at that" towards something above
  pointRight: {b1: 1.75, b2: 1.6, a1: -0.4, a2: 0.4, face: 0.8},
  pointLeft: {a1: -1.75, a2: -1.6, b1: 0.4, b2: -0.4, face: -0.8},
  fingerUp: {a1: -0.4, a2: 0.5, b1: 1.8, b2: 2.75, face: 0, eo: 1.2}, // making a point
  armsCrossed: {a1: -0.55, a2: 1.25, b1: 0.55, b2: -1.25},
  smug: {a1: -0.55, a2: 1.25, b1: 0.55, b2: -1.25, eo: 0.2, brow: -1, face: 0.2, tilt: 0, ly: 0},
  shock: {eo: 1.9, mo: 1, brow: 1, a1: -2.3, a2: -2.8, b1: 2.3, b2: 2.8}, // arms up, hat pops off
  ohNo: {a1: -1.0, a2: -3.3, b1: 1.0, b2: 3.3, eo: 1.6, mo: 0.6, brow: 1}, // both hands on cheeks
  handOnCheek: {a1: -1.0, a2: -3.3, eo: 1.6, mo: 0.6},
  think: {b1: 0.9, b2: 3.0, a1: -0.5, a2: 1.2, tilt: -0.15, brow: -1, eo: 1, ly: -0.6}, // hand on chin
  scratchHead: {a1: -0.9, a2: -2.75, tilt: -0.22, brow: -1, eo: 1, face: 0.2},
  shrug: {a1: -1.25, a2: -2.1, b1: 1.25, b2: 2.1, brow: 1, tilt: 0.12, eo: 1.2, smile: 0.2}, // palms up
  cheer: {a1: -2.5, a2: -2.9, b1: 2.5, b2: 2.9, eo: 1.4, mo: 0.8},
  weary: {a1: -0.15, a2: -0.05, b1: 0.15, b2: 0.05, eo: 0.55, mo: 0, tilt: 0.16, brow: 0, lean: 0.05, smile: 0.1},
  facepalm: {b1: 1.0, b2: 3.35, a1: -0.2, a2: -0.1, tilt: 0.2, eo: 0.1, brow: -1},
  holdOut: {b1: 0.6, b2: 1.9}, // holding something (mug) out in front, use with handBUp
  sip: {b1: 1.0, b2: 3.3, tilt: -0.12, eo: 0.15},
  holdTray: {a1: -0.45, a2: 1.35, b1: 0.8, b2: 1.5, lean: -0.05}, // popcorn bucket in handA, b ready to munch
  magnifyUp: {a1: -0.4, a2: 0.5, b1: 2.45, b2: 2.95, lean: 0.12, tilt: -0.2, eo: 1.2, brow: -1, ly: -1}, // handB = <Magnifier/>
  waveHi: {b1: 2.1, b2: 2.6, tilt: 0.12, smile: 1.6, mo: 0.5},
  lying: {rot: -1.38, hy: 18, lean: 0, tilt: 0, a1: 1.9, a2: 2.4, b1: 1.2, b2: 0.9, lfx: 60, lfy: 130, rfx: 95, rfy: 120, kn: 1},
} satisfies Record<string, Pose>;

const FEET = (hy: number) => ({hy, lfy: hy, rfy: hy});

export const act = {
  /** small startled hop (0.4 s) */
  hop(P: Tracks, t: number, h = 30) { P.K(t + 0.12, {hy: 142 + h, lfy: 150, rfy: 150}); P.K(t + 0.4, FEET(142), 'in'); },
  /** nods n times; amp ~0.28 gentle, 0.4 emphatic */
  nod(P: Tracks, t: number, n = 2, amp = 0.28) { for (let i = 0; i < n; i++) { P.K(t + i * 0.45 + 0.2, {tilt: amp, ...FEET(142 - amp * 30)}, 'io'); P.K(t + i * 0.45 + 0.45, {tilt: 0, ...FEET(142)}, 'io'); } },
  /** shakes head n times (no) */
  headShake(P: Tracks, t: number, n = 2) { for (let i = 0; i < n; i++) { P.K(t + i * 0.36 + 0.18, {face: -0.6}, 'io'); P.K(t + i * 0.36 + 0.36, {face: 0.6}, 'io'); } P.K(t + n * 0.36 + 0.15, {face: 0.2}, 'io'); },
  /** big shock: jumps, arms up, eyes wide (the hat hops off by itself when eo > 1.45) */
  shock(P: Tracks, t: number, extra: Pose = {}) { P.K(t + 0.08, {...POSE.shock, hy: 168, lfy: 148, rfy: 148, tilt: -0.2, lean: 0, ...extra}); P.K(t + 0.34, FEET(142), 'in'); },
  /** looks away and snaps back: use right after a shock */
  doubleTake(P: Tracks, t: number, back: Pose = {face: 0.6, ly: -1, lx: 0}) { P.K(t + 0.2, {face: -0.8, ly: 0, lx: -1}, 'io'); P.K(t + 0.4, back); },
  /** spit take: call when the shocking word lands; pair with <Particles> from the mouth and a Mug in handBUp */
  spitTake(P: Tracks, t: number) { P.K(t + 0.12, {b1: 0.7, b2: 1.7, tilt: 0.2, lean: 0.28, eo: 1.8, mo: 1, ...FEET(130), face: 1, brow: 1}); },
  /** wobbles then falls flat on his back (takes 0.6 s; lands at t+0.38 -> put a thud + shake + Dust there). px = where the hips end up; head lands ~320 px to the LEFT of px */
  faint(P: Tracks, t: number, px = 640) {
    P.K(t + 0.12, {lean: -0.25, tilt: -0.3, eo: 0.6, mo: 0.4, rot: -0.25, ly: 0}, 'io');
    P.K(t + 0.38, {...POSE.lying, xe: 1, px}, 'in');
    P.K(t + 0.48, {hy: 44, lfx: 110, rfx: 125}, 'out'); P.K(t + 0.6, {hy: 18, lfx: 70, rfx: 100}, 'in');
  },
  /** leg twitches while lying down; n twitches starting at t */
  twitch(P: Tracks, t: number, n = 2) { for (let i = 0; i < n; i++) { const k: Pose = i % 2 ? {rfx: 120, rfy: 104} : {lfx: 95, lfy: 108}, b: Pose = i % 2 ? {rfx: 95, rfy: 125} : {lfx: 60, lfy: 130}; P.K(t + i * 0.5 + 0.25, k, 'io'); P.K(t + i * 0.5 + 0.5, b, 'io'); } },
  /** springs back up from lying (0.4 s) */
  getUp(P: Tracks, t: number, px = 540, extra: Pose = {}) { P.K(t + 0.4, {...STAND, ...REST, xe: 0, eo: 1.3, mo: 0, brow: 0, px, ...extra}); },
  /** crouch, leap, land (0.62 s). Landing at t+0.62 -> Dust + small thud */
  jumpTo(P: Tracks, t: number, px: number) {
    const from = P.val('px', t);
    P.K(t + 0.15, {...FEET(118), ...REST, lean: 0}, 'io');
    P.K(t + 0.4, {hy: 255, lfy: 170, rfy: 170, px: lerp(from, px, 0.5), a1: -2.6, a2: -2.9, b1: 2.6, b2: 2.9}, 'out');
    P.K(t + 0.62, {...FEET(118), px}, 'in');
    P.K(t + 0.9, {...STAND, ...REST});
  },
  /** hand to mouth n times (needs POSE.holdTray first). Returns the times food reaches the mouth (for crunch sounds / crumbs) */
  munch(P: Tracks, t: number, n = 3, every = 0.5) { const out: number[] = []; for (let i = 0; i < n; i++) { const m = t + i * every; P.K(m + 0.2, {b2: 3.25, tilt: -0.08}, 'io'); P.K(m + 0.42, {b2: 1.5, tilt: 0.05}, 'io'); out.push(m + 0.22); } return out; },
  /** waves the front hand for dur seconds (starts from POSE.waveHi) */
  wave(P: Tracks, t: number, dur = 0.9) { P.K(t + 0.25, POSE.waveHi); for (let i = 0; i * 0.22 < dur; i++) P.K(t + 0.4 + i * 0.22, {b2: i % 2 ? 2.5 : 3.05}, 'io'); },
  /** scratches his head for dur seconds */
  scratch(P: Tracks, t: number, dur = 0.8) { P.K(t + 0.3, {...POSE.scratchHead, b1: 0.3, b2: 0.15, ly: 0}); for (let i = 0; 0.5 + i * 0.22 < dur; i++) P.K(t + 0.5 + i * 0.22, {a2: i % 2 ? -2.8 : -2.55}, 'io'); },
  /** end of a run: slides to a stop (0.6 s). Use at the moment runUntil ends; pair with Dust + skid sound */
  skid(P: Tracks, t: number) {
    P.K(t + 0.06, {kn: 1, hy: 116, lean: -0.34, lfx: 30, lfy: 116, rfx: 98, rfy: 116, a1: -1.6, a2: -2.0, b1: 1.6, b2: 2.0, eo: 1.5, face: 0.8, mo: 0.7, tilt: 0}, 'lin');
    P.H(t + 0.32, 'hy', 'lean', 'lfx', 'lfy', 'rfx', 'rfy', 'a1', 'a2', 'b1', 'b2', 'eo', 'mo');
    P.K(t + 0.64, {...STAND, ...REST, eo: 1, mo: 0, face: 0.3});
  },
  // ----- movement moves (added Nov 30, 2026: the owner asked for more motion) -----
  /** walks to px with real steps (dur seconds, about 0.2 s a step). Use it whenever he changes place; never slide him. */
  walkTo(P: Tracks, t: number, px: number, dur = 0.7) {
    const from = P.val('px', t), dir = px >= from ? 1 : -1, n = Math.max(2, Math.round(dur / 0.2)), sd = dur / n;
    P.H(t, 'px', 'hy', 'lfx', 'lfy', 'rfx', 'rfy', 'lean', 'kn', 'face');
    P.K(t + 0.06, {face: dir * 0.85, lean: dir * 0.1, kn: dir * 0.7}, 'io');
    for (let i = 0; i < n; i++) {
      const L = i % 2 === 0, m = t + (i + 0.5) * sd, e = t + (i + 1) * sd;
      P.K(m, {...(L ? {lfy: 104, lfx: -32 + dir * 44} : {rfy: 104, rfx: 32 + dir * 44}), hy: 149}, 'io');
      P.K(e, {...(L ? {lfy: 142, lfx: -32} : {rfy: 142, rfx: 32}), hy: 142}, 'io');
    }
    P.K(t + dur, {px}, 'io');
    P.K(t + dur + 0.14, {lean: 0, kn: 0}, 'io');
  },
  /** n quick excited bounces on the spot (0.26 s each) */
  bounce(P: Tracks, t: number, n = 3, h = 24) { P.H(t, 'hy', 'lfy', 'rfy'); for (let i = 0; i < n; i++) { P.K(t + i * 0.26 + 0.11, {hy: 142 + h, lfy: 150, rfy: 150}, 'out'); P.K(t + i * 0.26 + 0.26, FEET(142), 'in'); } },
  /** flinches away: slides back dist px (negative = to the right), leaning back, eyes wide. 0.5 s. Pair with a small shake */
  recoil(P: Tracks, t: number, dist = 80) {
    const from = P.val('px', t), d = dist >= 0 ? 1 : -1;
    P.H(t, 'px', 'lean', 'hy', 'lfy', 'rfy');
    P.K(t + 0.14, {px: from - dist, lean: -0.3 * d, eo: 1.7, mo: 0.8, brow: 1, ...FEET(134), a1: -1.2, a2: -2.4, b1: 1.2, b2: 2.4}, 'out');
    P.K(t + 0.5, {lean: 0, ...FEET(142)}, 'io');
  },
  /** head snaps left and right n times, as if looking for someone (0.5 s per pair) */
  lookAround(P: Tracks, t: number, n = 2) { P.H(t, 'face', 'lx', 'tilt'); for (let i = 0; i < n; i++) { P.K(t + i * 0.5 + 0.2, {face: -0.85, lx: -1, tilt: -0.08}, 'io'); P.K(t + i * 0.5 + 0.45, {face: 0.85, lx: 1, tilt: 0.08}, 'io'); } P.K(t + n * 0.5 + 0.2, {face: 0.3, lx: 0, tilt: 0}, 'io'); },
  /** lifts a foot and stamps it down. The foot lands at t + 0.27: put a thud and a shake of 12 there */
  stomp(P: Tracks, t: number) {
    P.H(t, 'rfy', 'rfx', 'lfy', 'lean', 'brow', 'hy');
    P.K(t + 0.15, {rfy: 92, rfx: 54, lean: -0.1, brow: -1, hy: 146}, 'out');
    P.K(t + 0.27, {rfy: 136, rfx: 32, lean: 0.08, hy: 136, lfy: 136}, 'in');
    P.K(t + 0.45, {...FEET(142), lean: 0}, 'io');
  },
  /** shoulders drop, knees bend, head hangs (0.35 s). Follow with act.getUp or a new pose */
  slump(P: Tracks, t: number) { P.H(t); P.K(t + 0.35, {...FEET(118), lean: 0.2, tilt: 0.32, a1: -0.1, a2: 0, b1: 0.1, b2: 0, eo: 0.5, brow: 0, mo: 0, ly: 1}, 'io'); },
  /** leans towards something to stare at it (dir 1 = right, -1 = left), 0.22 s */
  leanIn(P: Tracks, t: number, dir = 1) { P.H(t); P.K(t + 0.22, {lean: 0.34 * dir, tilt: -0.14 * dir, eo: 1.5, brow: -1, face: dir * 0.9, lx: dir, ...FEET(132)}, 'out'); },
  /** signature outro: sighs, lies down and falls asleep (lands at t+0.38). Follow with <Zzz> */
  sleep(P: Tracks, t: number, px = 640) {
    P.K(t + 0.12, {lean: -0.2, tilt: -0.25, eo: 0.3, mo: 0, rot: -0.25}, 'io');
    P.K(t + 0.38, {...POSE.lying, a1: 1.6, a2: 1.5, b1: 0.6, b2: 0.3, lfx: 10, lfy: 150, rfx: 40, rfy: 148, eo: 0.1, xe: 0, smile: 1.2, px}, 'in');
    P.K(t + 0.48, {hy: 38}, 'out'); P.K(t + 0.6, {hy: 18}, 'in');
  },
};

/** Turns the keyed performance into the final pose for time t: adds the run cycle, breathing, sway and blinks. */
export function alive(P: Tracks, t: number, o: {runUntil?: number; cadence?: number; blinkEvery?: number; idle?: number} = {}) {
  const p = P.pose(t);
  if (o.runUntil !== undefined && t < o.runUntil + 0.06) {
    const r = runPose(t * (o.cadence ?? 2.2)), u = smooth(seg(t, o.runUntil - 0.02, o.runUntil + 0.06));
    for (const k in r) p[k] = lerp(r[k], p[k], u);
    return p;
  }
  if (p.rot > -0.5) {
    const br = Math.sin(t * 2.6), planted = Math.abs(P.val('hy', t) - P.val('lfy', t)) < 1;
    const k = o.idle ?? 0.4;   // 0 = perfectly still between poses, 1 = lively
    if (planted) { p.hy += 2.5 * k * br; p.lfy += 2.5 * k * br; p.rfy += 2.5 * k * br; }
    p.a2 += 0.05 * k * Math.sin(t * 2.6 + 1); p.b2 += 0.05 * k * Math.sin(t * 2.6 + 2); p.tilt += 0.025 * k * Math.sin(t * 1.7);
    const every = o.blinkEvery ?? 2.9, ph = (t + 1.3) % every;
    if (ph < 0.13 && p.eo > 0.3 && p.eo < 1.5) p.eo = 0.1;
  } else if (p.xe < 0.5) {
    p.hy += 3 * Math.sin(t * 2.2); // sleeping: slow breathing
  }
  return p;
}
