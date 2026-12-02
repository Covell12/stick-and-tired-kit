import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, seg} from './anim';
import {FONT} from './props';

/**
 * The EDIT format (GUIDE section 2c): about 20 seconds, no narration, no host until the end card. Real photographs and video clips cut on the beat of
 * one music track, with a few words on each shot. Everything here is plain HTML layers (photos and video) with an SVG layer of lettering on top.
 *
 *   <EditShort duration music>{(t) => <>...shots...</>}</EditShort>     the frame: music, fade-out, progress line
 *   <Still t a b src from to />        a photo for the shot a..b seconds, slowly moving from one framing to another (Ken Burns)
 *   <Clip a b src mode />              a video clip for the shot; mode 'fill' crops it to the frame, 'band' shows all of it across the middle over a blurred copy
 *   <Shade />, <Flash t at />          darken the edges so lettering reads; a white flash on a cut
 *   <Words>, <Cap>, <Tag>, <Credit>    the lettering (inside <Words>, which is the 1080x1920 SVG layer)
 *   <LineChart>                        a chart that draws itself from real numbers
 * Media rules are in the guide: public domain, CC0 or CC BY only, no pictures of real people, every file listed in edit.json with its author and licence.
 */
export const EditShort: React.FC<{duration: number; music?: string; musicVol?: number; shake?: [number, number][]; children: (t: number) => React.ReactNode}> = ({duration, music, musicVol = 0.9, shake = [], children}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame(), t = frame / fps;
  let sx = 0, sy = 0;
  for (const [at, amp] of shake) { const u = t - at; if (u >= 0 && u < 0.35) { const k = amp * (1 - u / 0.35) ** 2; sx += k * Math.sin(u * 95); sy += k * Math.cos(u * 81); } }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${sx || sy ? 1.02 : 1})`, opacity: 1 - seg(t, duration - 0.35, duration)}}>{children(t)}</AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: 0, height: 8, width: `${clamp(t / duration) * 100}%`, background: '#ffd23f'}} />
      {music && <Audio src={staticFile(music)} volume={musicVol} />}
    </AbsoluteFill>
  );
};

export type Framing = [zoom: number, xPct: number, yPct: number];   // zoom 1 = photo just covers the frame; x, y shift it in % of the frame
const LOOK = 'contrast(1.12) saturate(1.15) brightness(0.92)';

/** A photo for one shot. It moves steadily from `from` to `to` while it is on screen, and pops 4% larger on the first frames so the cut lands. */
export const Still: React.FC<{t: number; a: number; b: number; src: string; from?: Framing; to?: Framing; look?: string; fit?: string}> = ({t, a, b, src, from = [1.08, 0, 0], to = [1.2, 0, 0], look = LOOK, fit = '50% 50%'}) => {
  if (t < a || t >= b) return null;
  const u = (t - a) / (b - a), k = 1 + 0.04 * (1 - seg(t, a, a + 0.18)) ** 2;
  const z = (from[0] + (to[0] - from[0]) * u) * k, x = from[1] + (to[1] - from[1]) * u, y = from[2] + (to[2] - from[2]) * u;
  return <AbsoluteFill style={{overflow: 'hidden'}}><Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: fit, transform: `translate(${x}%, ${y}%) scale(${z})`, filter: look}} /></AbsoluteFill>;
};

/** A video clip for one shot. `from` = seconds into the clip to start at. mode 'band': the whole picture across the middle, over a blurred, enlarged copy. */
export const Clip: React.FC<{t: number; a: number; b: number; src: string; from?: number; mode?: 'fill' | 'band'; look?: string; zoom?: number}> = ({t, a, b, src, from = 0, mode = 'fill', look = LOOK, zoom = 1.06}) => {
  const {fps} = useVideoConfig();
  if (t < a || t >= b) return null;
  const u = (t - a) / (b - a), z = 1 + (zoom - 1) * u, v = (style: React.CSSProperties) => <OffthreadVideo src={staticFile(src)} startFrom={Math.round(from * fps)} muted style={style} />;
  return (
    <Sequence from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
      <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
        {mode === 'fill' ? v({width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, filter: look})
          : <>{v({position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.25)', filter: 'blur(28px) brightness(0.55) saturate(1.2)'})}
            <div style={{position: 'absolute', left: 0, right: 0, top: '50%', transform: `translateY(-50%) scale(${z})`, boxShadow: '0 0 80px #000'}}>{v({width: '100%', display: 'block', filter: look})}</div></>}
      </AbsoluteFill>
    </Sequence>
  );
};

/** Darkens the top and bottom (and the edges a little) so white lettering reads on any photo. `mid` also darkens the middle, for shots that are mostly words. */
export const Shade: React.FC<{mid?: number}> = ({mid = 0}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,${mid}) 30%, rgba(0,0,0,${mid}) 62%, rgba(0,0,0,0.78) 100%), radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)`}} />
);
/** A white (or coloured) flash that fades in 0.2 s: put one on the cut the music drops on. */
export const Flash: React.FC<{t: number; at: number; color?: string; d?: number}> = ({t, at, color = '#fff', d = 0.22}) => (t < at || t > at + d ? null : <AbsoluteFill style={{background: color, opacity: (1 - (t - at) / d) ** 2}} />);
/** A plain colour card (for a shot that is only words). */
export const Card: React.FC<{t: number; a: number; b: number; color?: string}> = ({t, a, b, color = '#0b0b0f'}) => (t < a || t >= b ? null : <AbsoluteFill style={{background: color}} />);

/** The lettering layer: a 1080x1920 SVG over the pictures. Put <Cap>, <Tag>, <Credit>, <LineChart> inside it. */
export const Words: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%">{children}</svg></AbsoluteFill>;
export const EC = {white: '#ffffff', yel: '#ffd23f', red: '#ff4d4d', green: '#3ddc84', ink: '#0b0b0f'};

/** One line of big capitals. It slams in at `at` (starts 30% larger and settles in 0.16 s) and leaves at `out`. Keep a line to about 14 letters at size 120. */
export const Cap: React.FC<{t: number; at: number; out?: number; x?: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; rot?: number; weight?: number; children: React.ReactNode}> = ({t, at, out = 1e9, x = 540, y, size = 120, fill = EC.white, anchor = 'middle', rot = 0, weight = 800, children}) => {
  if (t < at || t >= out) return null;
  const u = seg(t, at, at + 0.16), s = 1.3 - 0.3 * (1 - (1 - u) ** 3);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={Math.min(1, u * 3)}>
      <text textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} letterSpacing={size * 0.01} fill="none" stroke="#000" strokeOpacity={0.55} strokeWidth={size * 0.16} strokeLinejoin="round" style={{whiteSpace: 'pre'}}>{children}</text>
      <text textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} letterSpacing={size * 0.01} fill={fill} style={{whiteSpace: 'pre'}}>{children}</text>
    </g>
  );
};
/** A date or label in a solid box (yellow by default), top left unless placed elsewhere. */
export const Tag: React.FC<{t: number; at: number; out?: number; x?: number; y?: number; size?: number; fill?: string; color?: string; plain?: boolean; children: string}> = ({t, at, out = 1e9, x = 70, y = 250, size = 64, fill = EC.yel, color = EC.ink, plain = false, children}) => {
  if (t < at || t >= out) return null;
  const w = children.length * size * 0.66 + size * 0.7, u = seg(t, at, at + 0.14);
  // plain: the same white lettering as the rest of the edit, no coloured box (owner, Dec 1, 2026: all edit text one colour)
  if (plain) return <g transform={`translate(${x - (1 - u) * 80} ${y})`} opacity={u}><text x={0} y={0} fontFamily={FONT} fontWeight={800} fontSize={size * 0.9} fill={EC.white} stroke="#000" strokeOpacity={0.55} strokeWidth={size * 0.14} paintOrder="stroke">{children}</text></g>;
  return <g transform={`translate(${x - (1 - u) * 80} ${y})`} opacity={u}><rect x={0} y={-size * 0.95} width={w} height={size * 1.3} fill={fill} /><text x={size * 0.35} y={0} fontFamily={FONT} fontWeight={800} fontSize={size} fill={color}>{children}</text></g>;
};
/** The picture credit, small, bottom left: who made it and the licence. Required on every shot that is not public domain or CC0; show it on those too. */
export const Credit: React.FC<{t: number; a: number; b: number; font?: string; children: string}> = ({t, a, b, font, children}) => (t < a || t >= b ? null : <text x={36} y={1890} fontFamily={font ?? FONT} fontWeight={font ? 400 : 500} fontSize={font ? 28 : 24} fill="#fff" opacity={0.75} stroke="#000" strokeOpacity={0.5} strokeWidth={5} paintOrder="stroke">{children}</text>);
/** A source line for a quote or number, small, under the words. */
export const Src: React.FC<{t: number; at: number; out?: number; y: number; children: string}> = ({t, at, out = 1e9, y, children}) => (t < at || t >= out ? null : <text x={540} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={30} fill="#fff" opacity={0.85 * seg(t, at, at + 0.2)} stroke="#000" strokeOpacity={0.5} strokeWidth={6} paintOrder="stroke">{children}</text>);

/** A line chart that draws itself between t = a and t = b and goes at `out`. pts = [label, value][]; only the first `upTo` points are drawn (default all). Box: x, y, w, h.
 *  Give it real numbers only, and put where they come from in sources.md. */
export const LineChart: React.FC<{t: number; a: number; b: number; out?: number; pts: [string, number][]; upTo?: number; x?: number; y?: number; w?: number; h?: number; color?: string; min?: number; max?: number; fmt?: (v: number) => string; font?: string}> = ({t, a, b, out = 1e9, pts, upTo = pts.length, x = 110, y = 760, w = 860, h = 520, color = EC.green, min, max, fmt = (v) => `$${v.toFixed(0)}`, font}) => {
  if (t < a || t >= out) return null;
  const vs = pts.map((p) => p[1]), lo = min ?? Math.min(...vs) * 0.92, hi = max ?? Math.max(...vs) * 1.04, n = pts.length;
  const X = (i: number) => x + (w * i) / (n - 1), Y = (v: number) => y + h - (h * (v - lo)) / (hi - lo), prog = seg(t, a, b) * (upTo - 1);
  const shown: [number, number][] = [];
  for (let i = 0; i < upTo; i++) { if (i <= prog) shown.push([X(i), Y(vs[i])]); else { const f = prog - (i - 1); if (f > 0) shown.push([X(i - 1) + (X(i) - X(i - 1)) * f, Y(vs[i - 1]) + (Y(vs[i]) - Y(vs[i - 1])) * f]); break; } }
  const head = shown[shown.length - 1];
  return (
    <g>
      <rect x={x - 50} y={y - 60} width={w + 100} height={h + 150} rx={18} fill="#000" opacity={0.62} />
      {[0, 0.5, 1].map((g) => <line key={g} x1={x} y1={y + h * g} x2={x + w} y2={y + h * g} stroke="#fff" strokeOpacity={0.18} strokeWidth={3} />)}
      <polyline points={shown.map((p) => p.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
      {pts.map((p, i) => (i <= prog && i < upTo ? <g key={i}><circle cx={X(i)} cy={Y(vs[i])} r={13} fill="#fff" /><text x={X(i)} y={y + h + 56} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} fontFamily={font ?? FONT} fontWeight={font ? 400 : 600} fontSize={font ? 36 : 30} fill="#fff">{p[0]}</text>
        <text x={X(i)} y={Y(vs[i]) - 28} textAnchor={i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'} fontFamily={font ?? FONT} fontWeight={font ? 400 : 800} fontSize={font ? 48 : 38} fill="#fff" stroke="#000" strokeWidth={font ? 0 : 8} paintOrder="stroke">{fmt(vs[i])}</text></g> : null))}
      {head && <circle cx={head[0]} cy={head[1]} r={20} fill={color} stroke="#fff" strokeWidth={6} />}
    </g>
  );
};

/** Beat helper: `beats` are the beat times of the music section in seconds (from tools/edit_beats.py). bt(n) = time of beat n; shots start on beats. */
export const beatGrid = (beats: number[]) => (n: number) => (n < beats.length ? beats[n] : beats[beats.length - 1] + (n - beats.length + 1) * (beats[beats.length - 1] - beats[beats.length - 2]));
