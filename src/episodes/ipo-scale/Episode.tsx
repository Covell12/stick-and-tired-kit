import React from 'react';
import {AbsoluteFill} from 'remotion';
import {clamp, seg, smooth, STAND, Tracks} from '../../kit/anim';
import {act, alive, POSE} from '../../kit/acts';
import {Stickman} from '../../kit/Stickman';
import {Outro} from '../../kit/Short';
import {Sfx, Zzz} from '../../kit/props';
import {EditShort, Words} from '../../kit/Edit';
import {Grain, Letterbox} from '../../kit/EditFx';
import {beatsOf, EditData, Serif, SerifTag} from '../../kit/EditRun';
import {AltRuler, AltitudeSky, CashStack, easeBy, FlashAt, fmtLike, Ground, Lamppost, Landmark, makeView, SpaceLine, stackHeight, stackValue, View, Whip, zoomAt, ZoomKey} from '../../kit/scale';
import edit from './edit.json';

// SCALE EDIT: the biggest IPOs drawn to scale as single stacks of $100 notes (amount raised in the IPO itself, before extra shares; sources.md).
// Look: a dusk street that the camera leaves, through Everest's height, up to black sky and the edge of space. Notes are the only green.
// Music in the file: DarkNexal, "Welcome To The Cyberspace" (CC BY 3.0). Lead-in (beats 0-18): the host and one million dollars, then the stack
// starts to climb and the camera pulls back; drop (18): Facebook's stack lands at 17.5 km. Each tower slams on its beat; the camera pulls back further
// for SpaceX and Anthropic, whips down to the host at the foot of the stack, whips back up for the whole picture, and he lies down.
const E = edit as unknown as EditData;
const N = beatsOf(E), DROP = N(18), END = N(50), DUR = N(58);
const B = (usd: number) => stackHeight(usd);
const FB = 16.007e9, BABA = 21.767e9, ARAMCO = 25.599e9, SPACEX = 75.0e9, ANT = 81.34e9;   // deal sizes in US dollars (Renaissance Capital)
const COLS = [
  {name: 'Facebook', year: '2012', usd: FB, x: 180, grow: [DROP, DROP] as [number, number], card: 3},
  {name: 'Alibaba', year: '2014', usd: BABA, x: 350, grow: [N(22), N(22) + 0.42] as [number, number], card: 4},
  {name: 'Saudi Aramco', year: '2019', usd: ARAMCO, x: 520, grow: [N(26), N(26) + 0.42] as [number, number], card: 5},
  {name: 'SpaceX', year: '2026', usd: SPACEX, x: 690, grow: [N(30) + 0.12, N(32)] as [number, number], card: 6},
  {name: 'Anthropic', year: '2026', usd: ANT, x: 860, grow: [N(34), N(36)] as [number, number], card: 7},
];
const growEase = (i: number) => (i < 3 ? 'out' : 'io') as 'out' | 'io';
const colH = (i: number, t: number) => { const c = COLS[i]; return t < c.grow[0] ? 0 : B(c.usd) * easeBy(growEase(i), seg(t, c.grow[0], c.grow[1] + 1e-6)); };
const slam = (i: number) => COLS[i].grow[1];

// ---- the climb: one million dollars grows into Facebook's stack while the camera pulls back (beats 12.5 to 18)
const CLIMB0 = N(12.5);
const climbUsd = (t: number) => 1e6 * Math.pow(FB / 1e6, easeBy('in', seg(t, CLIMB0, DROP)) ** 0.85);
const FIT = 0.83;   // the growing stack's top sits at 83% of the frame height
const H0 = 3.0;
const KEYS_A: ZoomKey[] = [
  [DROP, B(FB) / FIT], [N(21.9), B(FB) / FIT * 1.05, 'lin'], [N(22) + 0.4, 30500, 'out'], [N(25.9), 31800, 'lin'], [N(26) + 0.4, 35500, 'out'], [N(29.9), 37000, 'lin'],
  [N(31.7), 109000, 'io'], [N(33.9), 111000, 'lin'], [N(36), 112500, 'lin'], [N(38), 116000, 'lin'],
];
const HA = (t: number) => (t < N(12) ? H0 * (1 + 0.15 * smooth(seg(t, 0, N(12)))) : t < DROP ? Math.max(H0 * 1.15, B(climbUsd(t)) / FIT) : zoomAt(t, KEYS_A));
const KEYS_C: ZoomKey[] = [[N(42), 52000], [N(43.2), 114000, 'out'], [N(50), 104000, 'lin']];

// ---- the host: lead-in (P), reaction at the foot of the stack (P2), end card (P3)
const P = new Tracks();
P.K(0, {...STAND, ...POSE.weary, px: 880, face: -0.4}, 'lin');
act.walkTo(P, 0.02, 640, 0.84);
P.H(1.2, 'a1', 'a2', 'b1', 'b2');
P.K(1.2, {face: -0.85, lx: -1, ly: 0.4, tilt: -0.05, eo: 1}, 'io');
P.K(1.55, {...POSE.pointLeft, eo: 1.05, smile: 0.6});
P.H(N(6));
act.scratch(P, N(6) + 0.05, 0.9);
P.K(N(9), {a1: -2.5, a2: -3.0, b1: 0.3, b2: 0.15, face: -0.5, lx: -0.6, ly: -1, tilt: -0.18, eo: 1.15, brow: 0});
P.H(N(10.3));
P.K(N(11.5), {...POSE.lookUp, a1: -0.3, a2: -0.15, face: -0.3, lx: -0.4, eo: 1.2});
act.recoil(P, N(12.4), -70);
act.shock(P, N(12.4) + 0.52, {ly: -1, face: -0.3});

const P2 = new Tracks();
P2.K(N(38) - 0.01, {...STAND, ...POSE.lookUp, px: 640, face: -0.45, lx: -0.7, ly: -1, tilt: -0.28, a1: -0.4, a2: -0.2, b1: 0.4, b2: 0.2, eo: 1.2}, 'lin');
act.shock(P2, N(38.4), {ly: -1, face: -0.35, lx: -0.5});
P2.K(N(39.3), {...POSE.ohNo, ly: -1, face: -0.3});
P2.H(N(39.9));
P2.K(N(40.05), {...POSE.weary, ...POSE.lookCam, eo: 0.55, a1: -0.2, a2: -0.1, b1: 0.2, b2: 0.1}, 'out');
P2.K(N(41.05), {eo: 0.35, tilt: 0.12}, 'out');

const P3 = new Tracks();
P3.K(0, {...STAND, ...POSE.weary, px: 640, face: 0}, 'lin');
act.sleep(P3, END + 0.05, 640);

/** the host in a scale view: 1.8 m tall at the view's scale (the stickman's head top is 416 units above his feet) */
const Host: React.FC<{v: View; t: number; tr: Tracks; dx?: number}> = ({v, t, tr, dx = 0}) => {
  const s = (1.8 * v.k) / 416; if (s < 0.012) return null;
  const p = alive(tr, t); p.px += dx;
  return <Stickman p={p} t={t} ground={v.y(0)} scale={s} mouth={0} />;
};

/** world pulses on the beat after the drop (stronger on every fourth) and decaying punches */
const beatBump = (t: number) => { let m = 1; for (let b = 18; b < 50; b++) { const u = t - N(b); if (u >= 0 && u < 0.4) m += (b % 4 === 2 ? 0.035 : 0.012) * Math.exp(-u / 0.09); } return m; };
const PUNCH: [number, number, number][] = [[DROP, 0.12, 180], [slam(1), 0.08, 350], [slam(2), 0.08, 520], [slam(3), 0.1, 690], [slam(4), 0.16, 860]];
/** zoom punches towards the tower that just landed: returns [zoom, focus x] */
const punch = (t: number): [number, number] => { let m = 1, fx = 540; for (const [at, k, x] of PUNCH) if (t >= at && t < at + 0.8) { const w = k * Math.exp(-(t - at) / 0.2); m += w; fx = 540 + (x - 540) * Math.min(1, w / k); } return [m, fx]; };
// scene C: a slow push towards the two tallest tops while the gap is named
const pushC = (t: number) => (t < N(44) ? 1 : 1 + 0.5 * smooth(seg(t, N(44), N(47.5))));

// ---- scene A: street level, the climb, and the chart (0 to beat 38)
const SceneA: React.FC<{t: number}> = ({t}) => {
  const v = makeView(HA(t));
  const dx = -220 * smooth(seg(t, N(12), N(16)));
  const stack0 = t < DROP ? B(t < CLIMB0 ? 1e6 : climbUsd(t)) : B(FB);
  const chart = seg(t, DROP - 0.3, DROP);
  return (
    <g>
      <AltitudeSky t={t} v={v} />
      <Landmark v={v} x={700} h={8848.86} kind="peak" label="Everest · 8,849 m" t={t} />
      <Landmark v={v} x={930} h={828} kind="tower" label="Burj Khalifa · 828 m" t={t} />
      <Ground v={v} dx={dx} />
      <Lamppost v={v} x={990 + dx} t={t} />
      <AltRuler v={v} opacity={seg(t, N(12), N(13))} />
      <SpaceLine v={v} t={t} />
      {COLS.map((c, i) => {
        const h = i === 0 ? stack0 : colH(i, t), done = t >= slam(i) + 0.05;
        const hot = i === 0 ? (t < DROP ? 0 : 1 - seg(t, N(21.5), N(22.5))) : t < c.grow[0] ? 0 : 1 - seg(t, slam(i) + 1.0, slam(i) + 1.6);
        const after = i < 4 ? N([22, 26, 30, 34][i]) : 1e9;   // its value label goes up when the next tower starts
        return <CashStack key={i} v={v} x={i === 0 ? 400 + dx : c.x} h={h} hot={hot} value={done && t >= after ? fmtLike(E.cards[c.card].text[0], c.usd / 1e9) : undefined} valueOpacity={seg(t, after, after + 0.25)}
          label={done || (i === 0 && t >= DROP) ? c.name : undefined} sub={done || (i === 0 && t >= DROP) ? c.year : undefined} labelOpacity={chart} />;
      })}
      <Host v={v} t={t} tr={P} dx={dx} />
      {t < CLIMB0 + 0.1 && (() => { const x = 400 + dx - 70, yb = v.y(0), yt = v.y(B(1e6)), o = seg(t, N(0.5), N(1.2)) * (1 - seg(t, CLIMB0 - 0.2, CLIMB0 + 0.1));
        return <g opacity={o}><line x1={x} y1={yb} x2={x} y2={yt} stroke="#fff" strokeWidth={4} /><line x1={x - 14} y1={yt} x2={x + 14} y2={yt} stroke="#fff" strokeWidth={4} /><line x1={x - 14} y1={yb} x2={x + 14} y2={yb} stroke="#fff" strokeWidth={4} />
          <text x={x - 22} y={(yb + yt) / 2 + 14} textAnchor="end" fontFamily="Instrument Serif" fontSize={48} fill="#fff" style={{filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.7))'}}>1.09 m</text></g>; })()}
    </g>
  );
};

// ---- scene B: back at the foot of the stack (beats 38 to 42)
const SceneB: React.FC<{t: number}> = ({t}) => {
  const v = makeView(zoomAt(t, [[N(38), 3.1], [N(42), 2.8, 'lin']]));
  return (
    <g>
      <AltitudeSky t={t} v={v} />
      <Ground v={v} />
      <Lamppost v={v} x={1000} t={t} />
      <CashStack v={v} x={150} h={B(SPACEX)} label="SpaceX" />
      <CashStack v={v} x={360} h={B(ANT)} hot={0.5} label="Anthropic" />
      <Host v={v} t={t} tr={P2} />
    </g>
  );
};

// ---- scene C: all five, from the ground to the edge of space (beats 42 to 50)
const SceneC: React.FC<{t: number}> = ({t}) => {
  const v = makeView(zoomAt(t, KEYS_C)), yS = v.y(B(SPACEX)), yA = v.y(B(ANT)), gap = seg(t, N(42.5), N(43.5));
  return (
    <g>
      <AltitudeSky t={t} v={v} />
      <Landmark v={v} x={700} h={8848.86} kind="peak" label="Everest · 8,849 m" t={t} />
      <Ground v={v} />
      <AltRuler v={v} opacity={1 - seg(t, N(43.6), N(44.4))} />
      <SpaceLine v={v} t={t} x={1030 - 80 * seg(t, N(44), N(47.5))} />
      {COLS.map((c, i) => <CashStack key={i} v={v} x={c.x} h={B(c.usd)} hot={i === 4 ? 0.6 : 0} value={fmtLike(E.cards[c.card].text[0], c.usd / 1e9)} label={c.name} sub={c.year} labelOpacity={1 - seg(t, N(43.6), N(44.4))} />)}
      <g opacity={gap}>
        <line x1={690 - 65} y1={yS} x2={860 + 92} y2={yS} stroke="#fff" strokeWidth={3} strokeDasharray="10 8" opacity={0.8} />
        <path d={`M${860 + 80} ${yA} h14 V${yS} h-14`} fill="none" stroke="#fff" strokeWidth={4} />
      </g>
    </g>
  );
};

const TI = 0.2, TO = 0.12;
const scenes: {a: number; b: number; in?: 'up' | 'down' | 'zoom'; out?: 'up' | 'down' | 'zoom'; C: React.FC<{t: number}>}[] = [
  {a: 0, b: N(38), out: 'up', C: SceneA},
  {a: N(38), b: N(42), in: 'up', out: 'down', C: SceneB},
  {a: N(42), b: END, in: 'down', out: 'zoom', C: SceneC},
];
// camera punch-ins on the host's face in scene B (shutter clicks), held until the next
const facePunch = (t: number) => { let z = 1; for (const [at, k] of [[N(40), 1.45], [N(41), 1.9]] as const) if (t >= at) z = z + (k - z) * clamp((t - at) / 0.06); return z; };

/** text from edit.json: big number with the height under it; the number rolls with the stack's real height while it grows */
const Cards: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  E.cards.forEach((c, i) => {
    if (c.end || !c.text.length) return;
    const a = N(c.beats[0]), b = N(c.beats[1]);
    if (t < a || t >= b) return;
    const col = COLS.findIndex((x) => x.card === i);
    if (i < 2) { // lead-in: two lines in the sky above the host
      c.text.forEach((line, k) => out.push(<Serif key={`${i}${k}`} t={t} at={N(c.at?.[k] ?? c.beats[0])} out={b} y={[372, 460][k]} size={[112, 80][k]}>{line}</Serif>));
    } else if (col >= 0) {
      const h = colH(col, t), growing = col > 0 && t < slam(col);
      out.push(<Serif key={`${i}a`} t={t} at={a} out={b} y={1470} size={166}>{growing ? fmtLike(c.text[0], stackValue(h) / 1e9) : c.text[0]}</Serif>);
      out.push(<g key={`${i}b`} opacity={0.85}><Serif t={t} at={a} out={b} y={1566} size={82}>{growing ? fmtLike(c.text[1], h / 1000) : c.text[1]}</Serif></g>);
    } else if (c.text.length === 1) {
      out.push(<Serif key={i} t={t} at={N(c.at?.[0] ?? c.beats[0])} out={b} y={1500} size={120}>{c.text[0]}</Serif>);
    } else {
      out.push(<Serif key={`${i}a`} t={t} at={N(c.at?.[0] ?? c.beats[0])} out={b} y={1470} size={150}>{c.text[0]}</Serif>);
      out.push(<g key={`${i}b`} opacity={0.85}><Serif t={t} at={N(c.at?.[1] ?? c.beats[0])} out={b} y={1566} size={82}>{c.text[1]}</Serif></g>);
    }
  });
  // the climb: money and height roll together from one million dollars to Facebook's stack
  if (t >= CLIMB0 && t < DROP) {
    const usd = climbUsd(t), m = B(usd);
    out.push(<Serif key="cm" t={t} at={CLIMB0} out={DROP} y={1470} size={166}>{usd < 1e9 ? `$${Math.round(usd / 1e6)}M` : `$${(usd / 1e9).toFixed(1)}B`}</Serif>);
    out.push(<g key="ch" opacity={0.85}><Serif t={t} at={CLIMB0} out={DROP} y={1566} size={82}>{m < 1000 ? `${m.toFixed(m < 10 ? 2 : 0)} m` : `${(m / 1000).toFixed(1)} km`}</Serif></g>);
  }
  E.cards.forEach((c, i) => { if (c.tag) out.push(<SerifTag key={`t${i}`} t={t} at={N(c.at?.[0] ?? c.beats[0])} out={N(c.beats[1])} y={N(c.beats[0]) < DROP ? 340 : 250}>{c.tag}</SerifTag>); });
  return <>{out}</>;
};

export const IpoScaleEpisode: React.FC = () => (
  <EditShort duration={DUR} music="ipo-scale/music.mp3" musicVol={0.85}
    shake={[[DROP, 24], [N(19), 6], [slam(1), 9], [slam(2), 11], [N(30), 6], [slam(3), 18], [slam(4), 32], [slam(4) + 0.3, 14], [N(38.45), 10], [N(42), 8], [END, 10]]}>
    {(t) => {
      const sc = scenes.find((s) => t >= s.a && t < s.b);
      const [pz, pfx] = punch(t), isB = sc?.C === SceneB, isC = sc?.C === SceneC;
      const z = beatBump(t) * pz * (isB ? facePunch(t) : isC ? pushC(t) : 1), fx = isB ? 640 : isC ? 800 : pfx, fy = isB ? 560 : isC ? 500 : 820;
      return (
        <>
          <AbsoluteFill style={{background: '#000'}}>
            {sc && (
              <svg viewBox="0 0 1080 1920" width="100%" height="100%">
                <g transform={`translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`}>
                  {(() => {
                    const kin = sc.in && t < sc.a + TI ? 1 - (t - sc.a) / TI : 0, kout = sc.out && t > sc.b - TO ? (t - (sc.b - TO)) / TO : 0;
                    const body = <sc.C t={t} />;
                    if (kin > 0) return <Whip id="win" kind={sc.in!} k={kin} side="in">{body}</Whip>;
                    if (kout > 0) return <Whip id="wout" kind={sc.out!} k={kout} side="out">{body}</Whip>;
                    return body;
                  })()}
                </g>
              </svg>
            )}
            {t >= END && <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{position: 'absolute', inset: 0}}><Outro t={t} at={END} /><Stickman p={alive(P3, t)} t={t} ground={1400} scale={1.55} mouth={0} /><Zzz t={t} at={END + 0.9} x={330} y={1250} /></svg>}
          </AbsoluteFill>
          {t < END && <Grain t={t} amount={t < DROP ? 0.13 : 0.07} />}
          <Letterbox t={t} until={DROP} />
          {t < END && <Words>
            {/* while scene C pushes in, the towers slide under the words: a soft dark band keeps them readable */}
            <defs><linearGradient id="lowshade" x1={0} x2={0} y1={0} y2={1}><stop offset={0} stopColor="#000" stopOpacity={0} /><stop offset={0.35} stopColor="#000" stopOpacity={0.55} /><stop offset={1} stopColor="#000" stopOpacity={0.7} /></linearGradient></defs>
            <rect x={0} y={1280} width={1080} height={640} fill="url(#lowshade)" opacity={seg(t, N(44), N(46))} />
            <Cards t={t} />
          </Words>}
          <FlashAt t={t} at={DROP} k={0.95} />
          <FlashAt t={t} at={slam(3)} k={0.45} />
          <FlashAt t={t} at={slam(4)} k={0.9} d={0.26} />
          <FlashAt t={t} at={N(40)} k={0.5} d={0.12} />
          <FlashAt t={t} at={N(41)} k={0.6} d={0.12} />
          <FlashAt t={t} at={END} k={0.7} />
          {([
            ['coins', N(0.6), 0.45], ['paper', N(2.2), 0.3], ['heartbeat', N(6.2), 0.5], ['heartbeat', N(9.2), 0.6], ...[10, 10.5, 11, 11.5].map((n): [string, number, number] => ['tick', N(n), 0.4]),
            ['whoosh', N(12.3), 0.55], ['whoosh', N(14.6), 0.5], ['whoosh', N(16.6), 0.6],
            ['boom', DROP, 0.95], ['stamp', DROP + 0.02, 0.5],
            ['whoosh', N(22) - 0.05, 0.45], ['coins', N(22) + 0.05, 0.4], ['thud', slam(1), 0.65],
            ['whoosh', N(26) - 0.05, 0.45], ['coins', N(26) + 0.05, 0.4], ['thud', slam(2), 0.7],
            ['whoosh_down', N(30), 0.55], ['coins', N(30.6), 0.45], ['boom', slam(3), 0.75], ['stamp', slam(3), 0.5],
            ['heartbeat', N(34), 0.55], ['coins', N(34.8), 0.5], ['boom', slam(4), 0.95], ['thunder', slam(4), 0.6],
            ['whoosh_down', N(38) - 0.1, 0.5], ['boing', N(38.5), 0.35], ['shutter', N(40), 0.75], ['shutter', N(41), 0.85],
            ['whoosh', N(42) - 0.08, 0.5], ['stamp', N(42.5), 0.4], ['coins', N(44), 0.35],
            ['gong', END, 0.4], ['snore', END + 1.4, 0.3],
          ] as [string, number, number][]).map(([name, at, vol], i) => <Sfx key={i} name={name} at={at} vol={vol} />)}
        </>
      );
    }}
  </EditShort>
);
export const duration = DUR;
