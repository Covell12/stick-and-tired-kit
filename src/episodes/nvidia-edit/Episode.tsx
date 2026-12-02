import React from 'react';
import {AbsoluteFill} from 'remotion';
import {STAND, Tracks} from '../../kit/anim';
import {act, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {Outro} from '../../kit/Short';
import {beatGrid, Cap, Card, Clip, Credit, EC, EditShort, Flash, LineChart, Shade, Still, Tag, Words} from '../../kit/Edit';
import edit from './edit.json';

// Format: EDIT (GUIDE section 2c). 21 s, music only, real photos and clips cut on the beat, a few words per shot. Shot list, sources and credits: edit.json.
// The drop of the track (beat 16) is where the board reverses itself.
type Cut = {beats: number[]; media?: string | string[] | null; text: string[]; tag?: string; y?: number; chart?: [string, number][]; end?: boolean};
const E = edit as unknown as {beats: number[]; drop_beat: number; cards: Cut[]; media: {file: string; author: string; licence: string}[]};
const bt = beatGrid(E.beats), B = 1 / (128 / 60);
const DUR = bt(E.cards[E.cards.length - 1].beats[1]);
const DROP = bt(E.drop_beat);
const at = (i: number) => bt(E.cards[i].beats[0]), to = (i: number) => bt(E.cards[i].beats[1]);
const credit = (f: string) => { const m = E.media.find((x) => x.file === f)!; return `${m.author.replace(/^Flickr - /, '')} · ${m.licence}`; };
const M = (f: string) => `nvidia-edit/media/${f}`;

// the host only appears on the end card, lying down, as at the end of every episode
const P = new Tracks();
P.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P, at(11) + 0.05, 640);

/** Draws a card's lines from edit.json, one after another on the half-beat; a quote line (starting with “) is set smaller and in italics. */
const Lines: React.FC<{t: number; i: number; accent?: string}> = ({t, i, accent = EC.yel}) => {
  const c = E.cards[i], n = c.text.length, cy = c.y ?? 960, out = to(i);
  const rows = c.text.map((line) => { const quote = /^[“"]|[”"]$/.test(line); const size = Math.min(quote ? 74 : 132, Math.floor(960 / (line.length * (quote ? 0.54 : 0.7)))); return {line, quote, size, h: quote ? size * 1.3 : size * 1.08}; });
  const total = rows.reduce((h, r) => h + r.h, 0); let top = cy - total / 2;
  return (
    <>
      {rows.map((r, k) => {
        const y = top + r.h * 0.5 + r.size * 0.35; top += r.h;
        return <Cap key={k} t={t} at={at(i) + 0.02 + k * B * 0.5} out={out} y={y} size={r.size} weight={r.quote ? 700 : 800} fill={k === n - 1 && !r.quote ? accent : EC.white}>{r.line}</Cap>;
      })}
    </>
  );
};

export const NvidiaEditEpisode: React.FC = () => (
  <EditShort duration={DUR} music="nvidia-edit/music.mp3" shake={[[DROP, 14], [at(6), 10], [at(10) + 0.02, 8]]}>
    {(t) => (
      <>
        {/* pictures */}
        <Still t={t} a={at(0)} b={to(0)} src={M('hq.jpg')} from={[1.15, 4, 0]} to={[1.3, -6, 2]} fit="60% 50%" />
        <Still t={t} a={at(1)} b={to(1)} src={M('die.jpg')} from={[1.5, 0, 0]} to={[1.9, 0, 0]} look="contrast(1.15) saturate(1.3) brightness(0.8) hue-rotate(-20deg)" />
        <Still t={t} a={at(2)} b={to(2)} src={M('boardroom.jpg')} from={[1.1, 0, 0]} to={[1.22, 0, -2]} fit="40% 50%" />
        <Card t={t} a={at(3)} b={to(3)} />
        <Still t={t} a={at(4)} b={to(4)} src={M('hq.jpg')} from={[1.45, -4, 0]} to={[1.2, 4, 0]} fit="70% 50%" />
        <Still t={t} a={at(5)} b={to(5)} src={M('boardroom.jpg')} from={[1.4, 0, 0]} to={[1.55, 0, 0]} fit="45% 50%" />
        <Still t={t} a={at(6)} b={to(6)} src={M('h100.jpg')} from={[1.05, 0, 0]} to={[1.2, -3, 0]} look="contrast(1.1) brightness(0.55)" />
        <Still t={t} a={at(7)} b={to(7)} src={M('die.jpg')} from={[2.2, 0, 0]} to={[1.6, 0, 0]} look="contrast(1.1) saturate(1.1) brightness(0.5) hue-rotate(60deg)" />
        <Still t={t} a={at(8)} b={to(8)} src={M('rayburn.jpg')} from={[1.15, 6, 0]} to={[1.15, -6, 0]} fit="55% 50%" />
        <Clip t={t} a={at(9)} b={at(9) + 2 * B} src={M('capitol_flag.mp4')} from={0.2} />
        <Clip t={t} a={at(9) + 2 * B} b={at(9) + 3 * B} src={M('capitol_dawn.mp4')} from={0.6} />
        <Still t={t} a={at(9) + 3 * B} b={to(9)} src={M('dome.jpg')} from={[1.2, 0, 4]} to={[1.35, 0, 6]} />
        <Card t={t} a={at(10)} b={to(10)} />
        {t >= at(11) && <AbsoluteFill><svg viewBox="0 0 1080 1920" width="100%" height="100%"><Outro t={t} at={at(11)} /><Stickman p={P.pose(t)} t={t} ground={1400} scale={1.55} mouth={0} /></svg></AbsoluteFill>}
        {t < at(11) && <Shade mid={[3, 10].some((i) => t >= at(i) && t < to(i)) ? 0 : 0.28} />}
        <Flash t={t} at={DROP} /><Flash t={t} at={at(6)} color={EC.green} /><Flash t={t} at={at(10)} d={0.15} />

        {/* words */}
        <Words>
          {E.cards.map((c, i) => (c.tag ? <Tag key={i} t={t} at={at(i)} out={to(i)}>{c.tag}</Tag> : null))}
          {E.cards.map((c, i) => (c.end ? null : <Lines key={i} t={t} i={i} accent={i === 6 ? EC.green : i === 1 ? EC.red : EC.yel} />))}
          {E.cards[6].chart && <LineChart t={t} a={at(6) + 0.1} b={at(6) + 4 * B} out={to(6)} pts={E.cards[6].chart} y={820} h={480} min={110} max={190} />}
          {/* credits */}
          <Credit t={t} a={at(0)} b={to(0)}>{credit('hq.jpg')}</Credit><Credit t={t} a={at(4)} b={to(4)}>{credit('hq.jpg')}</Credit>
          <Credit t={t} a={at(1)} b={to(1)}>{credit('die.jpg')}</Credit><Credit t={t} a={at(7)} b={to(7)}>{credit('die.jpg')}</Credit>
          <Credit t={t} a={at(2)} b={to(2)}>{credit('boardroom.jpg')}</Credit><Credit t={t} a={at(5)} b={to(5)}>{credit('boardroom.jpg')}</Credit>
          <Credit t={t} a={at(6)} b={to(6)}>{`${credit('h100.jpg')} · chart: closing prices`}</Credit>
          <Credit t={t} a={at(8)} b={to(8)}>{credit('rayburn.jpg')}</Credit>
          <Credit t={t} a={at(9)} b={at(9) + 3 * B}>{credit('capitol_flag.mp4')}</Credit><Credit t={t} a={at(9) + 3 * B} b={to(9)}>{credit('dome.jpg')}</Credit>
          <Credit t={t} a={at(11)} b={DUR}>{'Music: “EDM Detection Mode”, Kevin MacLeod (incompetech.com) · CC BY 3.0'}</Credit>
        </Words>
      </>
    )}
  </EditShort>
);
export const duration = DUR;
