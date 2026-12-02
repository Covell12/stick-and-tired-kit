import React from 'react';
import {AbsoluteFill} from 'remotion';
import {STAND, Tracks} from './anim';
import {act, POSE} from './acts';
import {Stickman} from './Stickman';
import {Outro} from './Short';
import {Sfx} from './props';
import {Cap, Credit, EC, EditShort, Shade, Tag, Words} from './Edit';
import {CutOverlays, Grain, Letterbox, Shot, Shots} from './EditFx';

/**
 * One EDIT from data (GUIDE section 2c). An episode gives its edit.json, its shot list and its hits; this draws the pictures, the lettering from
 * edit.json `cards` (each line slams in on its `at` beat), the credits, the lead-in bars, the cut overlays, the sound effects and the end card.
 *   N(b)            seconds of beat b (fractions allowed: N(8.5) is the half beat after 8)
 *   layout[i]       where card i's words sit: y (centre), tilt, size cap (accent colours only on edits made before Dec 1, 2026: all edit text is now one colour, white)
 *   extra(t)        anything else on top of the pictures (a chart, a counter), drawn inside the <Words> SVG layer
 */
export type Card = {beats: number[]; media?: string | string[] | null; text: string[]; at?: number[]; tag?: string; end?: boolean};
export type EditData = {beats: number[]; bpm: number; drop_beat: number; cards: Card[]; before_text_rule?: boolean; media: {file: string; author?: string; licence?: string; owner_supplied?: boolean}[]};
export type Layout = {y?: number; accent?: string; rot?: number; max?: number; tagY?: number};

export const beatsOf = (E: EditData) => {
  const b = E.beats, step = b[b.length - 1] - b[b.length - 2];
  return (n: number) => { const i = Math.floor(n), f = n - i; const at = (k: number) => (k < b.length ? b[k] : b[b.length - 1] + (k - b.length + 1) * step); return at(i) + f * (at(i + 1) - at(i)); };
};

/**
 * EDIT lettering since Dec 1, 2026 (owner: one colour, nothing that looks AI-made, "no AI font"): Instrument Serif in sentence case, quotes in italic,
 * white with only a soft shadow (no thick outline), no scale slam: each line cuts in on its beat with a short blur, the way an editor keys text by hand.
 */
export const SERIF = 'Instrument Serif';
export const Serif: React.FC<{t: number; at: number; out: number; y: number; size: number; italic?: boolean; rot?: number; children: string}> = ({t, at, out, y, size, italic, rot = 0, children}) => {
  if (t < at || t >= out) return null;
  const u = Math.min(1, (t - at) / 0.07);
  return (
    <g transform={`translate(540 ${y}) rotate(${rot})`} opacity={u}>
      <text textAnchor="middle" fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} fill="#000" opacity={0.55} transform="translate(0 4)" style={{filter: 'blur(10px)', whiteSpace: 'pre'}}>{children}</text>
      <text textAnchor="middle" fontFamily={SERIF} fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={-size * 0.01} fill="#fff" style={{filter: u < 1 ? `blur(${(1 - u) * 6}px)` : undefined, whiteSpace: 'pre'}}>{children}</text>
    </g>
  );
};
export const SerifLines: React.FC<{t: number; c: Card; N: (n: number) => number; L: Layout}> = ({t, c, N, L}) => {
  const cy = L.y ?? 960, out = N(c.beats[1]);
  const rows = c.text.map((line) => { const quote = /^[“"‘]/.test(line); const size = Math.min(L.max ?? (c.text.length === 1 ? 190 : 130), Math.floor(1100 / (line.length * 0.46))); return {line, quote, size, h: size * 1.02}; });
  const total = rows.reduce((h, r) => h + r.h, 0); let top = cy - total / 2;
  return <>{rows.map((r, k) => { const y = top + r.h * 0.78; top += r.h; return <Serif key={k} t={t} at={N(c.at?.[k] ?? c.beats[0] + k * 0.5)} out={out} y={y} size={r.size} italic={r.quote} rot={L.rot ?? 0}>{r.line}</Serif>; })}</>;
};
export const SerifTag: React.FC<{t: number; at: number; out: number; y: number; children: string}> = ({t, at, out, y, children}) => (t < at || t >= out ? null : (
  <text x={70} y={y} fontFamily={SERIF} fontStyle="italic" fontSize={58} fill="#fff" opacity={0.9 * Math.min(1, (t - at) / 0.1)} style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))'}}>{children}</text>
));

const Lines: React.FC<{t: number; c: Card; N: (n: number) => number; L: Layout; oneColor: boolean}> = ({t, c, N, L, oneColor}) => {
  const n = c.text.length, cy = L.y ?? 960, out = N(c.beats[1]);
  const rows = c.text.map((line) => { const quote = /^[“"‘]/.test(line); const size = Math.min(L.max ?? (quote ? 120 : n === 1 ? 240 : 140), Math.floor(980 / (line.length * (quote ? 0.56 : 0.7)))); return {line, quote, size, h: size * (quote ? 1.25 : 1.08)}; });
  const total = rows.reduce((h, r) => h + r.h, 0); let top = cy - total / 2;
  return (
    <>
      {rows.map((r, k) => {
        const y = top + r.h * 0.5 + r.size * 0.35; top += r.h;
        return <Cap key={k} t={t} at={N(c.at?.[k] ?? c.beats[0] + k * 0.5) + 0.02} out={out} y={y} size={r.size} rot={L.rot ?? 0} weight={r.quote ? 700 : 800} fill={oneColor ? EC.white : k === n - 1 && (n > 1 || L.accent) && !r.quote ? L.accent ?? EC.yel : EC.white}>{r.line}</Cap>;
      })}
    </>
  );
};

export const EditRun: React.FC<{
  E: EditData; shots: Shot[]; layout?: Record<number, Layout>; sfx?: [string, number, number][]; pulses?: [number, number][]; hits?: number[];
  shake?: [number, number][]; flashes?: [number, number][]; letterbox?: boolean; grainAfter?: number; extra?: (t: number) => React.ReactNode;
}> = ({E, shots, layout = {}, sfx = [], pulses = [], hits = [], shake = [], flashes = [], letterbox = true, grainAfter = 0.06, extra}) => {
  const N = beatsOf(E), last = E.cards[E.cards.length - 1], END = N(last.beats[0]), DUR = N(last.beats[1]), DROP = N(E.drop_beat);
  const credit = (f: string) => { const m = E.media.find((x) => x.file === f); return !m || m.owner_supplied ? '' : `${m.author!.replace(/^Flickr - /, '')} · ${m.licence}`; };
  const P = new Tracks();
  P.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
  act.sleep(P, END + 0.05, 640);
  return (
    <EditShort duration={DUR} shake={shake}>
      {(t) => (
        <>
          <Shots t={t} shots={shots} pulses={pulses} hits={hits} />
          {t >= END && <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%"><Outro t={t} at={END} /><Stickman p={P.pose(t)} t={t} ground={1400} scale={1.55} mouth={0} /></svg></AbsoluteFill>}
          {t < END && <Shade mid={0.22} />}
          {t < END && <Grain t={t} amount={t < DROP ? 0.12 : grainAfter} />}
          {letterbox && <Letterbox t={t} until={DROP} />}
          <Words>
            {extra?.(t)}
            {E.cards.map((c, i) => { if (!c.tag) return null; const y = layout[i]?.tagY ?? (letterbox && N(c.beats[0]) < DROP ? 340 : 250), at = N(c.at?.[0] ?? c.beats[0]); return E.before_text_rule ? <Tag key={i} t={t} at={at} out={N(c.beats[1])} y={y}>{c.tag}</Tag> : <SerifTag key={i} t={t} at={at} out={N(c.beats[1])} y={y}>{c.tag}</SerifTag>; })}
            {E.cards.map((c, i) => (c.end ? null : E.before_text_rule ? <Lines key={i} t={t} c={c} N={N} L={layout[i] ?? {}} oneColor={false} /> : <SerifLines key={i} t={t} c={c} N={N} L={layout[i] ?? {}} />))}
            {shots.map((s, i) => { const f = s.src?.split('/').pop(); const cr = f && credit(f); return cr ? <Credit key={i} t={t} a={s.a} b={s.b} font={E.before_text_rule ? undefined : SERIF}>{cr}</Credit> : null; })}
          </Words>
          <CutOverlays t={t} shots={shots} flashes={flashes} />
          {sfx.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
        </>
      )}
    </EditShort>
  );
};

/** Pulses on every beat from `from` to `to` (downbeats stronger), skipping `skip` (freeze frames). */
export const beatPulses = (N: (n: number) => number, from: number, to: number, skip: number[] = [], k = 1, every = 1): [number, number][] => {
  const out: [number, number][] = [];
  for (let b = from; b < to; b += every) if (!skip.includes(b)) out.push([N(b), (b % 4 === 0 ? 0.06 : 0.03) * k]);
  return out;
};
