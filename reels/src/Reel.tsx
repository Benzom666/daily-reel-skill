import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont} from '@remotion/google-fonts/Inter';
import raw from './generated/data.json';
import {Model3D, useGltf} from './Model3D';
import type {Cta, Data, Hook, List, Scene, Statement, Word} from './types';

const D = raw as unknown as Data;
const {fontFamily} = loadFont('normal', {weights: ['500', '700', '800', '900'], subsets: ['latin']});
const FPS = 60;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const PX_PER_UNIT = 1920 / (2 * 8 * Math.tan((15 * Math.PI) / 180));

const PALETTES = {
  gold: {grad: ['#FFF3C4', '#FFCB52', '#D7871A'], accent: '#FFCB52', glow: '255,190,70', bg: '#1d1633', blob: '110,80,255'},
  cyan: {grad: ['#E8FDFF', '#5CE1FF', '#1A7FD7'], accent: '#5CE1FF', glow: '80,200,255', bg: '#0f1a33', blob: '160,80,255'},
  magenta: {grad: ['#FFE6F7', '#FF6AD0', '#B0187F'], accent: '#FF6AD0', glow: '255,90,200', bg: '#2a1030', blob: '80,120,255'},
  lime: {grad: ['#F2FFD9', '#B4FF5C', '#4FA81A'], accent: '#B4FF5C', glow: '160,255,90', bg: '#10241a', blob: '60,160,255'},
  orange: {grad: ['#FFE9D6', '#FF9A4D', '#C2410C'], accent: '#FF9A4D', glow: '255,140,60', bg: '#2a160f', blob: '255,60,120'},
};
const P = PALETTES[D.palette] ?? PALETTES.gold;
const GRAD = `linear-gradient(180deg,${P.grad[0]} 0%,${P.grad[1]} 45%,${P.grad[2]} 100%)`;
const gradText: React.CSSProperties = {backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
const glowShadow = (a = 0.45) => `drop-shadow(0 16px 50px rgba(${P.glow},${a}))`;
// Shrink one-line display text so it always fits the 1080px frame.
const fit = (text: string, max: number, width = 940, k = 0.64) => Math.min(max, width / (Math.max(1, text.length) * k));

const sp = (frame: number, start: number, config: Parameters<typeof spring>[0]['config'] = {damping: 18, stiffness: 140, mass: 0.8}, durationInFrames?: number) =>
  spring({frame: frame - start, fps: FPS, config, durationInFrames});

const reveal = (s: number, e = 0, dist = 50): React.CSSProperties => ({
  opacity: interpolate(s, [0, 0.5], [0, 1], clamp) * (1 - e),
  transform: `translateY(${(1 - s) * dist - e * 70}px) scale(${0.96 + 0.04 * s})`,
  filter: `blur(${Math.max(0, (1 - s) * 14) + e * 12}px)`,
});

const SCENES = D.scenes;
const endOf = (i: number) => SCENES[i + 1]?.f ?? D.durationInFrames;
const exitSpring = (frame: number, i: number, offset = 0) => (SCENES[i + 1] ? sp(frame, endOf(i) - 12 + offset, {damping: 200}, 22) : 0);

const Background: React.FC<{glowY: number; glowScale: number}> = ({glowY, glowScale}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const beatLen = (60 / D.bpm) * FPS;
  const pulse = 1 + 0.08 * Math.exp(-((frame % beatLen) / beatLen) * 7);
  return (
    <AbsoluteFill style={{background: `radial-gradient(130% 80% at 50% 8%, ${P.bg} 0%, #0b0a12 55%, #050507 100%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(circle ${520 * glowScale * pulse}px at 540px ${glowY}px, rgba(${P.glow},0.38), rgba(${P.glow},0.08) 60%, transparent 100%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle 700px at ${200 + 80 * Math.sin(t * 0.5)}px ${1600 + 60 * Math.cos(t * 0.4)}px, rgba(${P.blob},0.22), transparent 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(circle 600px at ${900 + 60 * Math.cos(t * 0.45)}px ${1150 + 70 * Math.sin(t * 0.35)}px, rgba(${P.glow},0.10), transparent 70%)`}} />
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)'}} />
    </AbsoluteFill>
  );
};

const HookScene: React.FC<{s: Hook; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const e = exitSpring(frame, i, 2);
  const s1 = sp(frame, s.f + 6);
  const s2 = sp(frame, s.bigF, {damping: 11, stiffness: 160, mass: 0.9});
  const s3 = sp(frame, s.subF);
  const small = (text: string): React.CSSProperties => ({fontSize: fit(text, 60, 940, 0.78), fontWeight: 800, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.85)'});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 980, textAlign: 'center'}}>
      {s.kicker && <div style={{...reveal(s1, e), ...small(s.kicker)}}>{s.kicker}</div>}
      <div style={{opacity: interpolate(s2, [0, 0.4], [0, 1], clamp) * (1 - e), transform: `scale(${interpolate(s2, [0, 1], [1.6, 1])}) translateY(${-e * 70}px)`, fontSize: fit(s.big, 380), lineHeight: 1.05, fontWeight: 900, letterSpacing: '-0.05em', margin: '10px 0 0', ...gradText, filter: `${glowShadow()} blur(${e * 12}px)`}}>{s.big}</div>
      {s.sub && <div style={{...reveal(s3, e), ...small(s.sub), marginTop: 10}}>{s.sub}</div>}
    </AbsoluteFill>
  );
};

const ListScene: React.FC<{s: List; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const n = s.items.length;
  const gap = 22;
  const h = Math.min(140, Math.floor(((s.total ? 640 : 800) - (n - 1) * gap) / n));
  const top = 600;
  const active = s.items.reduce((a, c, k) => (frame >= c.f ? k : a), -1);
  const ex = (k: number) => exitSpring(frame, i, -2 + k * 3);
  const totalS = s.total ? sp(frame, s.total.f, {damping: 12, stiffness: 170}) : 0;
  return (
    <AbsoluteFill style={{fontFamily}}>
      {s.title && <div style={{position: 'absolute', top: 530, width: '100%', textAlign: 'center', ...reveal(sp(frame, s.f), ex(0)), fontSize: 30, fontWeight: 700, letterSpacing: '0.3em', color: 'rgba(255,255,255,0.55)'}}>{s.title}</div>}
      {s.items.map((c, k) => {
        const sk = sp(frame, c.f, {damping: 16, stiffness: 150, mass: 0.9});
        const e = ex(k + 1);
        const on = k === active && (!s.total || frame < s.total.f);
        const sheen = interpolate(frame - c.f, [4, 40], [-40, 140], {...clamp, easing: Easing.inOut(Easing.cubic)});
        return (
          <div key={k} style={{
            position: 'absolute', left: 90, width: 900, height: h, top: top + k * (h + gap), borderRadius: 30, overflow: 'hidden',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.09), rgba(255,255,255,0.035))',
            border: `1.5px solid ${on ? P.accent : 'rgba(255,255,255,0.12)'}`,
            boxShadow: on ? `0 0 50px rgba(${P.glow},0.22), inset 0 1px 0 rgba(255,255,255,0.15)` : 'inset 0 1px 0 rgba(255,255,255,0.1)',
            opacity: interpolate(sk, [0, 0.5], [0, 1], clamp) * (1 - e),
            transform: `translateX(${(1 - sk) * 120}px) translateY(${-e * 80}px) scale(${0.94 + 0.06 * Math.min(sk, 1.02)})`,
            filter: `blur(${Math.max(0, (1 - sk) * 10) + e * 12}px)`,
            display: 'flex', alignItems: 'center', padding: '0 40px', boxSizing: 'border-box',
          }}>
            <div style={{position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sheen - 20}%, rgba(255,255,255,0.16) ${sheen}%, transparent ${sheen + 20}%)`}} />
            <div style={{width: 70, fontSize: 30, fontWeight: 800, color: on ? P.accent : 'rgba(255,255,255,0.35)'}}>{String(k + 1).padStart(2, '0')}</div>
            <div style={{flex: 1, minWidth: 0}}>
              {(c.label || c.note) && (
                <div style={{fontSize: 24, fontWeight: 700, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap'}}>
                  {c.label}{c.label && c.note ? ' · ' : ''}<span style={{letterSpacing: '0.04em', fontWeight: 500}}>{c.note}</span>
                </div>
              )}
              <div style={{fontSize: fit(c.value, Math.min(56, h * 0.42), c.right ? 560 : 720, 0.6), fontWeight: 800, color: 'white', letterSpacing: '-0.02em', marginTop: 2, whiteSpace: 'nowrap'}}>{c.value}</div>
            </div>
            {c.right && <div style={{fontSize: fit(c.right, 58, 220, 0.62), fontWeight: 900, letterSpacing: '-0.03em', ...gradText}}>{c.right}</div>}
          </div>
        );
      })}
      {s.total && (
        <div style={{
          position: 'absolute', left: 90, width: 900, top: top + n * (h + gap) + 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderTop: '2px dashed rgba(255,255,255,0.18)', paddingTop: 20,
          opacity: interpolate(totalS, [0, 0.4], [0, 1], clamp) * (1 - ex(n + 1)), transform: `scale(${0.9 + 0.1 * totalS}) translateY(${-ex(n + 1) * 80}px)`,
        }}>
          <div style={{fontSize: 34, fontWeight: 800, letterSpacing: '0.2em', color: 'rgba(255,255,255,0.8)'}}>{s.total.label}</div>
          <div style={{fontSize: fit(s.total.value, 92, 560), fontWeight: 900, letterSpacing: '-0.04em', ...gradText, filter: glowShadow(0.4)}}>{s.total.value}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const StatementScene: React.FC<{s: Statement; i: number}> = ({s, i}) => {
  const frame = useCurrentFrame();
  const e = exitSpring(frame, i);
  const s1 = sp(frame, s.f, {damping: 12, stiffness: 150});
  const dot = 0.55 + 0.45 * Math.abs(Math.sin((frame / FPS) * Math.PI * 1.6));
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 640, fontFamily, textAlign: 'center'}}>
      {s.pill && (
        <div style={{...reveal(s1, e), display: 'flex', alignItems: 'center', gap: 14, padding: '14px 30px', borderRadius: 999, border: '1.5px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.06)', fontSize: 28, fontWeight: 700, letterSpacing: '0.18em', color: 'rgba(255,255,255,0.85)'}}>
          <div style={{width: 16, height: 16, borderRadius: 99, background: P.accent, opacity: dot, boxShadow: `0 0 18px ${P.accent}`}} />{s.pill}
        </div>
      )}
      {s.big && <div style={{...reveal(s1, e, 80), fontSize: fit(s.big, 168), fontWeight: 900, letterSpacing: '-0.04em', marginTop: 30, ...gradText}}>{s.big}</div>}
      {(s.lines ?? []).map((l, k) => {
        const big = l.size === 'l';
        return (
          <div key={k} style={{...reveal(sp(frame, l.f, big ? {damping: 13, stiffness: 170} : undefined), e), fontSize: fit(l.text, big ? 110 : 70, 960, 0.58), fontWeight: big ? 900 : 800, color: 'white', letterSpacing: big ? '-0.03em' : '-0.01em', marginTop: big ? 10 : 6}}>{l.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

const CtaScene: React.FC<{s: Cta}> = ({s}) => {
  const frame = useCurrentFrame();
  const s1 = sp(frame, s.f, {damping: 10, stiffness: 170, mass: 0.9});
  const bar = interpolate(frame - s.f, [6, 34], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{alignItems: 'center', top: 760, fontFamily, textAlign: 'center'}}>
      <div style={{opacity: interpolate(s1, [0, 0.3], [0, 1], clamp), transform: `scale(${interpolate(s1, [0, 1], [1.5, 1])})`, fontSize: fit(s.big, 220), fontWeight: 900, letterSpacing: '-0.05em', lineHeight: 1.05, ...gradText, filter: glowShadow()}}>{s.big}</div>
      <div style={{height: 10, width: 560 * bar, borderRadius: 10, background: GRAD, marginTop: 18, boxShadow: `0 0 30px rgba(${P.glow},0.6)`}} />
      {s.sub && <div style={{...reveal(sp(frame, s.subF)), fontSize: fit(s.sub, 66, 960, 0.58), fontWeight: 800, color: 'white', marginTop: 40}}>{s.sub}</div>}
    </AbsoluteFill>
  );
};

const clean = (t: string) => t.replace(/[.,!?;:"]/g, '');

// Word-by-word captions for scenes whose on-screen text doesn't already repeat the voiceover.
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const i = SCENES.findIndex((s, k) => frame >= s.f && frame < endOf(k));
  if (i < 0) return null;
  const sc = SCENES[i];
  const want = sc.type === 'list' ? sc.captions !== false : sc.type === 'statement' ? sc.captions === true : false;
  if (!want || frame >= endOf(i) - 12) return null;
  const inScene = D.words.filter((w) => w.startMs >= (sc.f / FPS) * 1000 - 50 && w.startMs < (endOf(i) / FPS) * 1000);
  const pages: Word[][] = [];
  let cur: Word[] = [];
  for (const w of inScene) {
    cur.push(w);
    if (cur.length === 3 || /[.,!?;:]$/.test(w.text)) { pages.push(cur); cur = []; }
  }
  if (cur.length) pages.push(cur);
  const ms = (frame / FPS) * 1000;
  const pi = pages.findIndex((p, k) => ms >= p[0].startMs && ms < (pages[k + 1]?.[0].startMs ?? p[p.length - 1].endMs + 300));
  if (pi < 0) return null;
  const page = pages[pi];
  const s = sp(frame, Math.round((page[0].startMs / 1000) * FPS), {damping: 15, stiffness: 240});
  return (
    <AbsoluteFill style={{top: 1450, height: 120, justifyContent: 'center', alignItems: 'center', fontFamily}}>
      <div style={{display: 'flex', gap: 20, transform: `scale(${0.85 + 0.15 * s})`, opacity: interpolate(s, [0, 0.4], [0, 1], clamp)}}>
        {page.map((w, k) => {
          const on = ms >= w.startMs && ms < (page[k + 1]?.startMs ?? Infinity);
          const ws = sp(frame, Math.round((w.startMs / 1000) * FPS), {damping: 14, stiffness: 260});
          return (
            <span key={k} style={{fontSize: fit(page.map((x) => x.text).join(' '), 66, 940, 0.66), fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.01em', color: on ? P.accent : 'white', transform: `scale(${on ? 1 + 0.08 * ws : 1}) translateY(${on ? -4 : 0}px)`, textShadow: '0 6px 24px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.6)'}}>
              {clean(w.text)}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Where the 3D model sits in each scene type (y in px from top, scale).
const target = (s: Scene) => (s.type === 'hook' ? {y: 560, k: 0.8} : s.type === 'cta' ? {y: 420, k: 0.54} : s.type === 'statement' ? {y: 300, k: 0.5} : {y: 300, k: 0.42});

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const model = useGltf(D.hasModel ? 'model.glb' : null);

  // Model choreography: drop in spinning, then glide to each scene's spot with a flip on every scene change.
  const entry = sp(frame, 0, {damping: 13, stiffness: 70, mass: 1.1});
  const t0 = target(SCENES[0]);
  let y = interpolate(entry, [0, 1], [-400, t0.y]);
  let k = t0.k;
  let flips = 0;
  for (let i = 1; i < SCENES.length; i++) {
    const a = target(SCENES[i - 1]);
    const b = target(SCENES[i]);
    const m = sp(frame, SCENES[i].f - 8, {damping: 200}, 40);
    y += (b.y - a.y) * m;
    k += (b.k - a.k) * m;
    flips += sp(frame, SCENES[i].f, {damping: 22, stiffness: 60});
  }
  y += 8 * Math.sin(t * 2.2);
  const spin = t * 1.3 + interpolate(frame, [0, 75], [5 * Math.PI, 0], {...clamp, easing: Easing.out(Easing.cubic)}) + 2 * Math.PI * flips;
  const tilt = -0.18 + 0.06 * Math.sin(t * 1.5);

  const pops = SCENES.flatMap((s) => (s.type === 'hook' ? [s.bigF] : s.type === 'list' ? [...s.items.map((c) => c.f), ...(s.total ? [s.total.f] : [])] : []));

  return (
    <AbsoluteFill style={{fontFamily, backgroundColor: '#050507'}}>
      <Background glowY={y} glowScale={model ? k : k * 0.6} />
      {model && <Model3D model={model} x={0} y={(960 - y) / PX_PER_UNIT} scale={k} spin={spin} tilt={tilt} rotate={D.modelRotate} />}
      {SCENES.map((s, i) => {
        if (frame < s.f - 2 || frame >= endOf(i) + 20) return null;
        if (s.type === 'hook') return <HookScene key={i} s={s} i={i} />;
        if (s.type === 'list') return <ListScene key={i} s={s} i={i} />;
        if (s.type === 'statement') return <StatementScene key={i} s={s} i={i} />;
        return <CtaScene key={i} s={s} />;
      })}
      <Captions />

      <Audio src={staticFile('vo.wav')} />
      <Audio src={staticFile('music.wav')} volume={(fr) => interpolate(fr, [0, 12, D.voEndF, D.voEndF + 40], [0, 0.3, 0.3, 0.55], clamp)} />
      {SCENES.slice(1).map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, s.f - 10)} durationInFrames={40}><Audio src={staticFile('whoosh.wav')} volume={0.45} /></Sequence>
      ))}
      {pops.map((f, i) => (
        <Sequence key={`p${i}`} from={f} durationInFrames={20}><Audio src={staticFile('pop.wav')} volume={0.3} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
