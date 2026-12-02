import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {clamp, seg, STAND, Tracks} from './anim';
import {act, POSE} from './acts';
import {Stickman} from './Stickman';
import {Outro} from './Short';
import {Sfx} from './props';
import {Credit, EditShort, Shade, Words} from './Edit';
import {CutOverlays, Grain, Letterbox, LOOKS, Shot, Trans} from './EditFx';
import {beatsOf, EditData, Layout, SERIF, SerifLines, SerifTag} from './EditRun';

/**
 * STICKMAN EDITS (GUIDE 2c, "Stickman edits", owner Dec 2, 2026): the edit's beat cuts and moves, acted by stickmen in our own sets.
 * Added for gettysburg-edit. Same engine as EditFx <Shots> and EditRun, plus drawn scenes:
 *   SceneShot.draw(t)   an SVG scene (1080x1920 viewBox: a set, stickmen, smoke) used as the shot's picture. It gets every move a photo gets:
 *                       the in-transitions, the slow from/to push, punches, pulses, RGB hits. `look` is not applied to drawn scenes unless given.
 *   SceneShot.over(t)   SVG drawn over a photo inside the same moving frame, NOT graded by `look` (map arrows over a map, flashes over a gun)
 *   SceneShot.html(t)   HTML laid out by hand in the 1080x1920 frame (use Remotion <Img> so renders wait for it): several photos arranged freely, e.g. two
 *                       manuscript pages stacked so a chosen line sits mid-frame. Graded by `look`.
 * <StickEditRun> = <EditRun> with SceneShots, a per-time `shade` (darken more when text sits on a busy map) and optional extra sound.
 * Kept in its own file so EditFx/EditRun stay untouched for the edits already made; fold it into EditFx when convenient.
 */
export type SceneShot = Shot & {draw?: (t: number) => React.ReactNode; over?: (t: number) => React.ReactNode; html?: (t: number) => React.ReactNode};

const TI = 0.22, TO = 0.13, TF = 0.35;
const ease = (u: number, e: Shot['ease']) => (e === 'lin' ? u : e === 'out' ? 1 - (1 - u) ** 3 : e === 'in' ? u ** 3 : u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type FX = {m: number; dx: number; dy: number; dr: number; bx: number; by: number; rgb: number};
const NONE: FX = {m: 1, dx: 0, dy: 0, dr: 0, bx: 0, by: 0, rgb: 0};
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
const pulseAt = (t: number, pulses: [number, number][]) => { let m = 1; for (const [at, s] of pulses) { const u = t - at; if (u >= 0 && u < 0.45) m += s * Math.exp(-u / 0.09); } return m; };

/** EditFx <Shots> with drawn scenes (`draw`) and ungraded overlays (`over`). Video clips are not supported here (use <Shots> for those). */
export const SceneShots: React.FC<{t: number; shots: SceneShot[]; pulses?: [number, number][]; hits?: number[]; base?: string}> = ({t, shots, pulses = [], hits = [], base = ''}) => {
  const pm = pulseAt(t, pulses);
  const hitRgb = hits.reduce((v, h) => (t >= h && t < h + 0.2 ? Math.max(v, 22 * (1 - (t - h) / 0.2)) : v), 0);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {shots.map((s, i) => {
        const next = shots[i + 1], fadeTail = next && next.inT === 'fade' ? TF : 0;
        if (t < s.a || t >= s.b + fadeTail) return null;
        const u = clamp((t - s.a) / (s.b - s.a)), e = ease(u, s.ease);
        const f = s.from ?? [1.1, 0, 0, 0], g = s.to ?? [1.22, 0, 0, 0];
        let z = f[0] + (g[0] - f[0]) * e, x = f[1] + (g[1] - f[1]) * e, y = f[2] + (g[2] - f[2]) * e, rr = (f[3] ?? 0) + ((g[3] ?? 0) - (f[3] ?? 0)) * e;
        for (const [pt, pz] of s.punches ?? []) if (t >= pt) z = z + (pz - z) * clamp((t - pt) / 0.06);
        const fin = t < s.a + TI ? trans(s.inT, (t - s.a) / TI, 'in', i * 7) : NONE;
        const ow = outWindow(next), fout = ow && t >= s.b - ow && t < s.b ? trans(next!.inT, (t - (s.b - ow)) / ow, 'out', i * 7 + 3) : NONE;
        const mm = fin.m * fout.m * pm;
        x += fin.dx + fout.dx; y += fin.dy + fout.dy; rr += fin.dr + fout.dr;
        const bx = fin.bx + fout.bx, by = fin.by + fout.by;
        const rgb = fin.rgb + fout.rgb + hitRgb + (s.rgb ?? []).reduce((v, h) => (t >= h && t < h + 0.18 ? Math.max(v, 26 * (1 - (t - h) / 0.18)) : v), 0);
        const fadeIn = s.inT === 'fade' ? seg(t, s.a, s.a + TF) : 1;
        const id = `sfx${i}`, useSvg = bx > 0.5 || by > 0.5 || rgb > 0.5;
        const look = (s.draw || s.html) && !s.look ? 'none' : LOOKS[s.look ?? 'pop'] ?? s.look ?? LOOKS.pop;
        const frame: React.CSSProperties = {position: 'absolute', inset: 0, transform: `translate(${x}%, ${y}%) rotate(${rr}deg) scale(${z * mm})`, transformOrigin: s.focus ? `${s.focus[0]}% ${s.focus[1]}%` : '50% 50%', filter: useSvg ? `url(#${id})` : undefined};
        const svg = (node: React.ReactNode) => <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>{node}</svg>;
        return (
          <AbsoluteFill key={i} style={{overflow: 'hidden', opacity: fadeIn}}>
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
            <div style={frame}>
              <div style={{position: 'absolute', inset: 0, filter: look === 'none' ? undefined : look}}>
                {s.color && <div style={{width: '100%', height: '100%', background: s.color}} />}
                {s.src && <Img src={staticFile(base + s.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.fit ?? '50% 50%'}} />}
                {s.html?.(t)}
                {s.draw && svg(s.draw(t))}
              </div>
              {s.over && svg(s.over(t))}
            </div>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

/** EditRun for stickman edits: drawn scenes, the serif lettering from edit.json, credits, letterbox, grain, cut overlays, sounds, end card. */
export const StickEditRun: React.FC<{
  E: EditData; shots: SceneShot[]; layout?: Record<number, Layout>; sfx?: [string, number, number][]; pulses?: [number, number][]; hits?: number[];
  shake?: [number, number][]; flashes?: [number, number][]; letterbox?: boolean; grainAfter?: number; shade?: (t: number) => number; music?: string; musicVol?: number;
  extra?: (t: number) => React.ReactNode;
}> = ({E, shots, layout = {}, sfx = [], pulses = [], hits = [], shake = [], flashes = [], letterbox = true, grainAfter = 0.07, shade = () => 0.22, music, musicVol = 0.9, extra}) => {
  const N = beatsOf(E), last = E.cards[E.cards.length - 1], END = N(last.beats[0]), DUR = N(last.beats[1]), DROP = N(E.drop_beat);
  const credit = (f: string) => { const m = E.media.find((x) => x.file === f); return !m || m.owner_supplied ? '' : `${m.author!.replace(/^Flickr - /, '')} · ${m.licence}`; };
  const P = new Tracks();
  P.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
  act.sleep(P, END + 0.05, 640);
  return (
    <EditShort duration={DUR} shake={shake} music={music} musicVol={musicVol}>
      {(t) => (
        <>
          <SceneShots t={t} shots={shots} pulses={pulses} hits={hits} />
          {t >= END && <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%"><Outro t={t} at={END} /><Stickman p={P.pose(t)} t={t} ground={1400} scale={1.55} mouth={0} /></svg></AbsoluteFill>}
          {t < END && <Shade mid={shade(t)} />}
          {t < END && <Grain t={t} amount={t < DROP ? 0.12 : grainAfter} />}
          {letterbox && <Letterbox t={t} until={DROP} />}
          <Words>
            {extra?.(t)}
            {E.cards.map((c, i) => { if (!c.tag) return null; const y = layout[i]?.tagY ?? (letterbox && N(c.beats[0]) < DROP ? 340 : 250), at = N(c.at?.[0] ?? c.beats[0]); return <SerifTag key={i} t={t} at={at} out={N(c.beats[1])} y={y}>{c.tag}</SerifTag>; })}
            {E.cards.map((c, i) => (c.end ? null : <SerifLines key={i} t={t} c={c} N={N} L={layout[i] ?? {}} />))}
            {shots.map((s, i) => { const f = s.src?.split('/').pop(); const cr = f && credit(f); return cr ? <Credit key={i} t={t} a={s.a} b={s.b} font={SERIF}>{cr}</Credit> : null; })}
          </Words>
          <CutOverlays t={t} shots={shots} flashes={flashes} />
          {sfx.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
        </>
      )}
    </EditShort>
  );
};
