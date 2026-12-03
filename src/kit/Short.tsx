import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, seg, Timing, Tracks} from './anim';
import {Rays} from './backgrounds';
import {CHANNEL} from './brand';
import {BigWord, C, camTransform, captionChunks, Captions, Pill, Pop, Sfx, shake, Wipe} from './props';
import {INK} from './Stickman';

export type SfxCue = [name: string, at: number, vol?: number];

/**
 * The frame every episode sits in. It owns: the 1080x1920 canvas, camera + shake, colour wipes at cuts (with a whoosh),
 * captions, fade-out, narration, music and sound effects. The episode only supplies the world for time t.
 *   cam      Tracks with z (zoom), cx, cy (world point at screen centre). Default: no camera moves.
 *   impacts  [time, strength] -> screen shake (strength 10 small, 28 big)
 *   cuts     times where the set changes; a wipe hides each cut
 *   sfx      [name, time, volume] from public/sfx
 *   drift    slow push-in / pull-out between cuts so the frame is never frozen (0.035 = 3.5% over a scene; 0 turns it off)
 *   loop     the last frame cuts back to a copy of the first (quiz format): no fade to black, the music only dips in the last 0.3 s
 */
export const Short: React.FC<{
  tm: Timing; voice: string; music?: string; musicVol?: number; cam?: Tracks; impacts?: [number, number][]; cuts?: number[]; sfx?: SfxCue[];
  captions?: boolean; drift?: number; loop?: boolean; children: (t: number) => React.ReactNode;
}> = ({tm, voice, music = 'music/bounce.wav', musicVol = 0.2, cam, impacts = [], cuts = [], sfx = [], captions = true, drift = 0.035, loop = false, children}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const c = cam ? cam.pose(t) : {z: 1, cx: 540, cy: 960};
  // drift: each scene (between two cuts) slowly pushes in, the next one pulls out, with a slight sideways slide
  const bounds = [0, ...cuts, tm.duration], si = Math.max(0, bounds.findIndex((b) => b > t) - 1), sa = bounds[si], sb = bounds[si + 1] ?? tm.duration;
  const du = clamp((t - sa) / Math.max(0.5, sb - sa)), dk = si % 2 ? 1 - du : du;
  const cz = c.z * (1 + drift * dk), ccx = c.cx + (si % 2 ? -1 : 1) * drift * 400 * (du - 0.5);
  const chunks = React.useMemo(() => captionChunks(tm), [tm]);
  const wipeColors = [C.yel, C.red, C.blue, '#fff', C.green];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={camTransform(cz, ccx, c.cy, shake(t, impacts))}>
          <rect x={-300} y={-300} width={1680} height={2520} fill={INK} />
          {children(t)}
          {cuts.map((k, i) => <Wipe key={k} t={t} at={k} color={wipeColors[i % wipeColors.length]} />)}
        </g>
        {captions && <Captions t={t} chunks={chunks} />}
        {!loop && <rect width={1080} height={1920} fill="#000" opacity={seg(t, tm.duration - 0.35, tm.duration - 0.05)} />}
      </svg>
      <Audio src={staticFile(voice)} />
      {music && <Audio src={staticFile(music)} volume={(f) => musicVol * (loop ? clamp((tm.duration - f / fps) / 0.3) : clamp((tm.duration - 0.2 - f / fps) / 1.0))} />}
      {cuts.map((k) => <Sfx key={'cut' + k} name="whoosh" at={k - 0.17} vol={0.4} />)}
      {sfx.map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol ?? 0.4} />)}
    </AbsoluteFill>
  );
};

/** Signature end card backdrop: channel name + handle. Put the sleeping character (act.sleep) and <Zzz> in front of it. */
export const Outro: React.FC<{t: number; at: number; ground?: number}> = ({t, at, ground = 1400}) => (
  <g>
    <Rays t={t} color="#ffd75e" color2="#ffe487" />
    <ellipse cx={540} cy={ground + 10} rx={470} ry={62} fill="#e9b93a" />
    {CHANNEL.nameLines.map((w, i) => (
      <Pop key={i} t={t} at={at + 0.15 + i * 0.18} x={540} y={330 + i * 185} rot={(i ? 2 : -3) + 1.2 * Math.sin(t * 4 + i)}><BigWord size={w.length > 7 ? 150 : 190} fill={i ? C.red : INK}>{w}</BigWord></Pop>
    ))}
    <Pop t={t} at={at + 0.6} x={540} y={330 + CHANNEL.nameLines.length * 185 + 10} rot={-2}><Pill text={CHANNEL.handle} size={62} fill="#fff" /></Pop>
  </g>
);
