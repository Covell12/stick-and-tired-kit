import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import {clamp, seg} from './anim';

/**
 * The motion engine of the EDIT format (GUIDE section 2c, "Moves"). A shot list (edit.json `cards`, beats turned into seconds) becomes pictures that
 * move on the beat and hand their motion over at every cut, so the eye never stops:
 *   in: 'zoom'   the outgoing shot rushes in (scale x1.9, blur), the incoming one starts there and settles     (momentum kept across the cut)
 *       'whipL' | 'whipR' | 'whipU' | 'whipD'   both shots slide the same way with directional motion blur
 *       'spin'   the outgoing shot starts to turn and zoom, the incoming one finishes the turn
 *       'glitch' RGB split and a sideways jolt on both sides of the cut
 *       'fade'   dissolve over 0.35 s (lead-in only);  'dip' through black;  'flash' through white;  'cut' a plain cut
 *   from / to    the slow move during the shot: [zoom, x %, y %, rotate deg]; `ease` 'io' (default) | 'out' | 'in' | 'lin'
 *   punches      [[beat, zoom], ...] comedic punch-ins: the zoom jumps to that level on that beat (towards `focus`, in % of the picture)
 *   rgb          [beat, ...] extra RGB-split hits
 *   inset, bg    a small or square photo (an owner photo, say) is shown whole across the frame over a blurred copy or black, instead of cropped and blown up
 *   look         CSS filter for the grade ('lead' = cold, desaturated; 'red'; 'green'; default = punchy colour)
 * Pulses: `pulse` beats make every picture bump 3.5% and settle, downbeats 6%: the picture breathes with the music.
 */
export type Move = [z: number, x: number, y: number, r?: number];
export type Trans = 'cut' | 'zoom' | 'whipL' | 'whipR' | 'whipU' | 'whipD' | 'spin' | 'glitch' | 'fade' | 'dip' | 'flash';
export type Shot = {
  a: number; b: number; src?: string; clip?: boolean; clipFrom?: number; rate?: number; color?: string;
  from?: Move; to?: Move; ease?: 'io' | 'out' | 'in' | 'lin'; inT?: Trans; look?: string; fit?: string; focus?: [number, number];
  punches?: [number, number][]; rgb?: number[]; blend?: 'lighten' | 'screen';
  /** small or square photos: show the whole picture `inset` wide (1 = frame width) over a blurred, darkened copy ('blur') or black ('black'), edges faded */
  inset?: number; bg?: 'blur' | 'black';
};
export const LOOKS: Record<string, string> = {
  pop: 'contrast(1.14) saturate(1.25) brightness(0.92)',
  lead: 'grayscale(0.75) contrast(1.2) brightness(0.8)',
  red: 'grayscale(1) sepia(1) saturate(3.5) hue-rotate(-38deg) contrast(1.2) brightness(0.62)',
  green: 'grayscale(1) sepia(1) saturate(3) hue-rotate(75deg) contrast(1.15) brightness(0.55)',
  dark: 'contrast(1.1) brightness(0.55) saturate(1.1)',
  bw: 'grayscale(1) contrast(1.35) brightness(0.85)',
};
const TI = 0.22, TO = 0.13, TF = 0.35;   // seconds: in-transition, out-transition, fade
const ease = (u: number, e: Shot['ease']) => (e === 'lin' ? u : e === 'out' ? 1 - (1 - u) ** 3 : e === 'in' ? u ** 3 : u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type FX = {m: number; dx: number; dy: number; dr: number; bx: number; by: number; rgb: number};
const NONE: FX = {m: 1, dx: 0, dy: 0, dr: 0, bx: 0, by: 0, rgb: 0};
/** k: 0..1 through the transition window. side 'out' = the shot that is leaving (k reaches 1 at the cut), 'in' = the shot that arrives (k starts at 0 at the cut). */
const trans = (type: Trans | undefined, k: number, side: 'in' | 'out', seed: number): FX => {
  const p = side === 'out' ? k ** 3 : (1 - k) ** 3, q = side === 'out' ? k ** 2 : (1 - k) ** 2, s = side === 'out' ? -1 : 1;
  switch (type) {
    case 'zoom': return {...NONE, m: 1 + 0.9 * p, bx: 26 * q, by: 26 * q, rgb: 10 * q};
    case 'whipL': return {...NONE, dx: (side === 'out' ? -1 : 1) * 70 * p, bx: 70 * q};
    case 'whipR': return {...NONE, dx: (side === 'out' ? 1 : -1) * 70 * p, bx: 70 * q};
    case 'whipU': return {...NONE, dy: (side === 'out' ? -1 : 1) * 60 * p, by: 70 * q};
    case 'whipD': return {...NONE, dy: (side === 'out' ? 1 : -1) * 60 * p, by: 70 * q};
    case 'spin': return {...NONE, m: 1 + 0.35 * p, dr: -s * 32 * p, bx: 14 * q, by: 14 * q};
    case 'glitch': return {...NONE, dx: (rnd(seed + Math.floor(k * 6)) - 0.5) * 18 * q, rgb: 34 * q};
    default: return NONE;
  }
};
const outWindow = (next?: Shot) => (next && ['zoom', 'whipL', 'whipR', 'whipU', 'whipD', 'spin', 'glitch'].includes(next.inT ?? '') ? TO : 0);

/** Picture bump on each pulse beat: [time, strength] */
const pulseAt = (t: number, pulses: [number, number][]) => { let m = 1; for (const [at, s] of pulses) { const u = t - at; if (u >= 0 && u < 0.45) m += s * Math.exp(-u / 0.09); } return m; };

/** Renders the pictures of the whole shot list for time t. `hits` = times of global RGB hits (drops, stamps). */
export const Shots: React.FC<{t: number; shots: Shot[]; pulses?: [number, number][]; hits?: number[]; base?: string}> = ({t, shots, pulses = [], hits = [], base = ''}) => {
  const {fps} = useVideoConfig();
  const pm = pulseAt(t, pulses);
  const hitRgb = hits.reduce((v, h) => (t >= h && t < h + 0.2 ? Math.max(v, 22 * (1 - (t - h) / 0.2)) : v), 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {shots.map((s, i) => {
        const next = shots[i + 1], fadeTail = next && next.inT === 'fade' ? TF : 0;
        if (t < s.a || t >= s.b + fadeTail) return null;
        const dur = s.b - s.a, u = clamp((t - s.a) / dur), e = ease(u, s.ease);
        const f = s.from ?? [1.1, 0, 0, 0], g = s.to ?? [1.22, 0, 0, 0];
        let z = f[0] + (g[0] - f[0]) * e, x = f[1] + (g[1] - f[1]) * e, y = f[2] + (g[2] - f[2]) * e, r = (f[3] ?? 0) + ((g[3] ?? 0) - (f[3] ?? 0)) * e;
        // comedic punch-ins: each one jumps the zoom in 0.06 s
        for (const [pt, pz] of s.punches ?? []) if (t >= pt) z = z + (pz - z) * clamp((t - pt) / 0.06);
        // transitions
        const fin = t < s.a + TI ? trans(s.inT, (t - s.a) / TI, 'in', i * 7) : NONE;
        const ow = outWindow(next), fout = ow && t >= s.b - ow && t < s.b ? trans(next!.inT, (t - (s.b - ow)) / ow, 'out', i * 7 + 3) : NONE;
        const m = fin.m * fout.m * pm;
        x += fin.dx + fout.dx; y += fin.dy + fout.dy; r += fin.dr + fout.dr;
        const bx = fin.bx + fout.bx, by = fin.by + fout.by;
        const rgb = fin.rgb + fout.rgb + hitRgb + (s.rgb ?? []).reduce((v, h) => (t >= h && t < h + 0.18 ? Math.max(v, 26 * (1 - (t - h) / 0.18)) : v), 0);
        const fadeIn = s.inT === 'fade' ? seg(t, s.a, s.a + TF) : 1;
        const id = `efx${i}`, useSvg = bx > 0.5 || by > 0.5 || rgb > 0.5;
        const look = LOOKS[s.look ?? 'pop'] ?? s.look ?? LOOKS.pop;
        const style: React.CSSProperties = {position: 'absolute', inset: 0, transform: `translate(${x}%, ${y}%) rotate(${r}deg) scale(${z * m})`, transformOrigin: s.focus ? `${s.focus[0]}% ${s.focus[1]}%` : '50% 50%', filter: `${look}${useSvg ? ` url(#${id})` : ''}`};
        const media = s.color ? <div style={{width: '100%', height: '100%', background: s.color}} />
          : s.clip ? <Sequence from={Math.round(s.a * fps)} layout="none"><OffthreadVideo src={staticFile(base + s.src)} startFrom={Math.round((s.clipFrom ?? 0) * fps)} playbackRate={s.rate ?? 1} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>
          : s.inset ? (
            <>
              {s.bg !== 'black' && <Img src={staticFile(base + s.src)} style={{position: 'absolute', inset: '-8%', width: '116%', height: '116%', objectFit: 'cover', filter: 'blur(38px) brightness(0.45)'}} />}
              <Img src={staticFile(base + s.src)} style={{position: 'absolute', left: `${(1 - s.inset) * 50}%`, width: `${s.inset * 100}%`, top: '50%', transform: 'translateY(-50%)', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 12%, #000 86%, transparent 100%)'}} />
            </>
          )
          : <Img src={staticFile(base + s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.fit ?? '50% 50%'}} />;
        return (
          <AbsoluteFill key={i} style={{overflow: 'hidden', opacity: fadeIn, mixBlendMode: s.blend}}>
            {useSvg && (
              <svg width={0} height={0} style={{position: 'absolute'}}>
                <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
                  <feGaussianBlur in="SourceGraphic" stdDeviation={`${bx} ${by}`} result="b" />
                  <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" /><feOffset in="r" dx={-rgb} dy={0} result="r2" />
                  <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
                  <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bl" /><feOffset in="bl" dx={rgb} dy={0} result="b2" />
                  <feBlend in="r2" in2="g" mode="screen" result="rg" /><feBlend in="rg" in2="b2" mode="screen" />
                </filter>
              </svg>
            )}
            <div style={style}>{media}</div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** Overlays that belong to cuts: white flash ('flash'), black dip ('dip'), and the first frames of a fade from black at t = 0. Plus extra flashes (camera bursts). */
export const CutOverlays: React.FC<{t: number; shots: Shot[]; flashes?: [number, number][]}> = ({t, shots, flashes = []}) => {
  let white = 0, black = 0;
  for (const s of shots) {
    if (s.inT === 'flash' && t >= s.a && t < s.a + 0.25) white = Math.max(white, (1 - (t - s.a) / 0.25) ** 2);
    if (s.inT === 'zoom' && t >= s.a && t < s.a + 0.12) white = Math.max(white, 0.35 * (1 - (t - s.a) / 0.12));
    if (s.inT === 'dip') { const d = Math.abs(t - s.a); if (d < 0.18) black = Math.max(black, 1 - d / 0.18); }
  }
  for (const [at, k] of flashes) if (t >= at && t < at + 0.16) white = Math.max(white, k * (1 - (t - at) / 0.16) ** 2);
  if (t < 0.6) black = Math.max(black, 1 - t / 0.6);
  return <>{black > 0 && <AbsoluteFill style={{background: '#000', opacity: black}} />}{white > 0 && <AbsoluteFill style={{background: '#fff', opacity: white}} />}</>;
};

/** Cinematic bars for the lead-in. They close (bars grow) slightly during the build and snap away on the drop. */
export const Letterbox: React.FC<{t: number; until: number; h?: number}> = ({t, until, h = 250}) => {
  if (t >= until + 0.15) return null;
  const k = t < until ? h * (0.85 + 0.15 * seg(t, until - 2, until)) : h * (1 - seg(t, until, until + 0.15));
  return <><div style={{position: 'absolute', left: 0, right: 0, top: 0, height: k, background: '#000'}} /><div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: k, background: '#000'}} /></>;
};

/** Film grain and a slow light flicker; cheap, and it stops still pictures from looking frozen. */
export const Grain: React.FC<{t: number; amount?: number}> = ({t, amount = 0.08}) => {
  const f = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity: amount}}>
      <svg width="100%" height="100%"><filter id={`grain${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 6} /></filter><rect width="100%" height="100%" filter={`url(#grain${f % 6})`} /></svg>
    </AbsoluteFill>
  );
};
