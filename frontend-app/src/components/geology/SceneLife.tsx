import { memo } from 'react';
import type { CSSProperties } from 'react';

import { motionCss } from '../learn/visuals/motion';

/**
 * Small pixel-art life that keeps the cross-section moving: birds, butterflies, falling leaves (or
 * fireflies at night) and grass in the sky, and earthworms, an ant tunnel, a beetle grub and seeping
 * water in the ground. Purely decorative: nothing here can be clicked or read out.
 *
 * Sprites are rows of characters (one per pixel, '.' is empty) drawn as crisp SVG squares. Each
 * mover sits in a full-size wrapper and moves by translating that wrapper, so percentages are of the
 * scene, not of the sprite. Without motion the wrappers keep their inline resting transform.
 */

type Sprite = readonly string[];
type Colors = Record<string, string>;

function Pix({ rows, colors, px, className, style }: { rows: Sprite; colors: Colors; px: number; className?: string; style?: CSSProperties }) {
  const w = rows[0].length;
  const h = rows.length;
  return (
    <svg
      width={w * px}
      height={h * px}
      viewBox={`0 0 ${w} ${h}`}
      shapeRendering="crispEdges"
      className={className}
      style={{ display: 'block', ...style }}
    >
      {rows.flatMap((row, y) =>
        [...row].map((ch, x) => (ch === '.' ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[ch]} />)),
      )}
    </svg>
  );
}

/** Two frames that swap (wings, legs); the first one is the still picture. */
function Flip({ a, b, colors, px, speed }: { a: Sprite; b: Sprite; colors: Colors; px: number; speed: number }) {
  return (
    <span className="relative block">
      <Pix rows={a} colors={colors} px={px} className="sl-fa" style={{ animationDuration: `${speed}s` }} />
      <Pix rows={b} colors={colors} px={px} className="sl-fb absolute left-0 top-0" style={{ animationDuration: `${speed}s` }} />
    </span>
  );
}

// ─── Sprites ───────────────────────────────────────────────────────────────────

const BIRD_UP: Sprite = ['#.....#', '.#...#.', '..#k#..', '.......'];
const BIRD_DOWN: Sprite = ['.......', '...k...', '.#####.', '#.....#'];
const BIRD_COLORS: Colors = { '#': '#2b2f45', k: '#4a4f68' };

const FLY_OPEN: Sprite = ['XX.b.XX', 'XXXbXXX', '.XybyX.', 'XX.b.XX'];
const FLY_SHUT: Sprite = ['...b...', '..XbX..', '..ybX..', '...b...'];
const BUTTERFLIES: Colors[] = [
  { X: '#fde047', y: '#f59e0b', b: '#2b2f45' },
  { X: '#fb923c', y: '#7c2d12', b: '#2b2f45' },
  { X: '#f8fafc', y: '#93c5fd', b: '#2b2f45' },
];

const LEAF: Sprite = ['.gg', 'gGg', 'g..'];
const LEAVES: Colors[] = [
  { g: '#65a30d', G: '#3f6212' },
  { g: '#f59e0b', G: '#b45309' },
  { g: '#84cc16', G: '#4d7c0f' },
];

const FIREFLY: Sprite = ['.y.', 'yYy', '.y.'];
const FIREFLY_COLORS: Colors = { y: '#d9f99d', Y: '#fefce8' };

const TUFT_A: Sprite = ['..g...', '.gG.g.', 'gGgGg.', 'GgGgGg'];
const TUFT_B: Sprite = ['....g.', 'g..gG.', 'Gg.gGg', 'gGgGgG'];
const TUFT_COLORS: Colors = { g: '#4ade80', G: '#15803d' };

const WORM_ARCH: Sprite = ['..pppp..', '.p....p.', 'p......h'];
const WORM_FLAT: Sprite = ['........', '........', 'pppppppP'];
const WORM_COLORS: Colors = { p: '#f9a8d4', P: '#db2777', h: '#db2777' };

const ANT_A: Sprite = ['...k.k', 'aaa.kk', '.l.l.l'];
const ANT_B: Sprite = ['...k.k', 'aaa.kk', 'l.l.l.'];
const ANT_COLORS: Colors = { a: '#1c1917', k: '#292524', l: '#44403c' };

const GRUB: Sprite = ['..ccc.', '.ccccc', 'cc..hc', 'cc....', '.ccc..'];
const GRUB_COLORS: Colors = { c: '#fef3c7', h: '#92400e' };

const DROP: Sprite = ['.w.', 'wbw', '.w.'];
const DROP_COLORS: Colors = { w: '#7dd3fc', b: '#e0f2fe' };

// ─── Placement (fixed, so the scene looks the same on every visit) ─────────────

const BIRDS = [
  { top: '12%', dur: 26, delay: -4, px: 3 },
  { top: '20%', dur: 34, delay: -19, px: 2 },
  { top: '9%', dur: 30, delay: -12, px: 2 },
];
const FLIES = [
  { left: '18%', bottom: '24%', dur: 11, delay: 0 },
  { left: '52%', bottom: '32%', dur: 13, delay: -5 },
  { left: '78%', bottom: '20%', dur: 10, delay: -8 },
];
const FALLING = [
  { left: '12%', dur: 9, delay: -2 },
  { left: '37%', dur: 11, delay: -7 },
  { left: '64%', dur: 10, delay: -4 },
  { left: '86%', dur: 12, delay: -9 },
];
const FIREFLIES = Array.from({ length: 9 }, (_, i) => ({
  left: `${8 + ((i * 41) % 84)}%`,
  bottom: `${12 + ((i * 23) % 38)}%`,
  dur: 5 + (i % 4),
  delay: -i * 1.3,
}));
const TUFTS = Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 100) / 22 + ((i * 7) % 3)}%`, b: i % 3 === 0, delay: -(i % 5) * 0.7 }));

const WORMS = [
  { left: '48%', top: '9%', dur: 22, delay: 0 },
  { left: '70%', top: '16%', dur: 26, delay: -11 },
  { left: '86%', top: '7%', dur: 20, delay: -6 },
];
const ANTS = [0, 1, 2, 3, 4].map((i) => ({ dur: 14, delay: -i * 2.8 }));
const DRIPS = [
  { left: '50%', dur: 7, delay: 0 },
  { left: '63%', dur: 9, delay: -3 },
  { left: '77%', dur: 8, delay: -6 },
];

const CSS = `
  .sl-fb { opacity: 0; }
  @keyframes sl-fa { 0%, 49.9% { opacity: 1; } 50%, 100% { opacity: 0; } }
  @keyframes sl-fb { 0%, 49.9% { opacity: 0; } 50%, 100% { opacity: 1; } }
  @keyframes sl-fly { from { transform: translateX(-6%); } to { transform: translateX(104%); } }
  @keyframes sl-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(10px); } }
  @keyframes sl-flutter {
    0%, 100% { transform: translate(0, 0); }
    25% { transform: translate(46px, -28px); }
    50% { transform: translate(90px, 4px); }
    75% { transform: translate(38px, 22px); }
  }
  @keyframes sl-fall {
    0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
    10% { opacity: 1; }
    50% { transform: translate(28px, 50%) rotate(160deg); }
    90% { opacity: 1; }
    100% { transform: translate(-6px, 100%) rotate(340deg); opacity: 0; }
  }
  @keyframes sl-glow {
    0%, 100% { opacity: 0.15; transform: translate(0, 0); }
    50% { opacity: 1; transform: translate(14px, -18px); }
  }
  @keyframes sl-sway { 0%, 100% { transform: skewX(-6deg); } 50% { transform: skewX(6deg); } }
  @keyframes sl-crawl {
    0% { transform: translateX(0) scaleX(1); }
    47% { transform: translateX(70px) scaleX(1); }
    50% { transform: translateX(70px) scaleX(-1); }
    97% { transform: translateX(0) scaleX(-1); }
    100% { transform: translateX(0) scaleX(1); }
  }
  @keyframes sl-march {
    0% { transform: translateX(48%); opacity: 0; }
    6%, 94% { opacity: 1; }
    100% { transform: translateX(88%); opacity: 0; }
  }
  @keyframes sl-squirm { 0%, 100% { transform: scale(1) rotate(0deg); } 50% { transform: scale(1.08, 0.94) rotate(-6deg); } }
  @keyframes sl-drip {
    0% { transform: translateY(50%); opacity: 0; }
    12% { opacity: 1; }
    85% { opacity: 1; }
    100% { transform: translateY(79%); opacity: 0; }
  }
  @media (prefers-reduced-motion: no-preference) {
    .sl-fa { animation: sl-fa steps(1) infinite; }
    .sl-fb { animation: sl-fb steps(1) infinite; }
    .sl-fly { animation: sl-fly linear infinite; }
    .sl-bob { animation: sl-bob 3.2s ease-in-out infinite; }
    .sl-flutter { animation: sl-flutter ease-in-out infinite; }
    .sl-fall { animation: sl-fall linear infinite; }
    .sl-glow { animation: sl-glow ease-in-out infinite; }
    .sl-sway { animation: sl-sway 2.6s ease-in-out infinite; }
    .sl-crawl { animation: sl-crawl steps(36) infinite; }
    .sl-march { animation: sl-march linear infinite; }
    .sl-squirm { animation: sl-squirm 2.4s ease-in-out infinite; }
    .sl-drip { animation: sl-drip ease-in infinite; }
  }
`;

const wrap = 'pointer-events-none absolute inset-0';

/** Life in the sky and on the field. `night` swaps day life for fireflies; `wet` grounds the butterflies. */
export const SkyLife = memo(function SkyLife({ night, wet, grassFilter }: { night: boolean; wet: boolean; grassFilter?: string }) {
  return (
    <div aria-hidden="true" className={wrap}>
      <style>{motionCss(CSS)}</style>
      {!night &&
        BIRDS.map((b, i) => (
          <div
            key={`bird-${i}`}
            className={`sl-fly ${wrap}`}
            style={{ transform: `translateX(${20 + i * 27}%)`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}
          >
            <div className="sl-bob absolute left-0" style={{ top: b.top, animationDelay: `${b.delay}s` }}>
              <Flip a={BIRD_UP} b={BIRD_DOWN} colors={BIRD_COLORS} px={b.px} speed={0.5} />
            </div>
          </div>
        ))}
      {!night &&
        !wet &&
        FLIES.map((f, i) => (
          <div
            key={`fly-${i}`}
            className="sl-flutter absolute z-[31]"
            style={{ left: f.left, bottom: f.bottom, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}
          >
            <Flip a={FLY_OPEN} b={FLY_SHUT} colors={BUTTERFLIES[i % BUTTERFLIES.length]} px={3} speed={0.3} />
          </div>
        ))}
      {!night &&
        FALLING.map((l, i) => (
          <div key={`leaf-${i}`} className={wrap} style={{ top: '40%' }}>
            <div
              className="sl-fall absolute top-0 h-full"
              style={{ left: l.left, opacity: 0, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s` }}
            >
              <Pix rows={LEAF} colors={LEAVES[i % LEAVES.length]} px={3} />
            </div>
          </div>
        ))}
      {night &&
        FIREFLIES.map((f, i) => (
          <div
            key={`firefly-${i}`}
            className="sl-glow absolute z-[31]"
            style={{ left: f.left, bottom: f.bottom, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, filter: 'drop-shadow(0 0 4px #bef264)' }}
          >
            <Pix rows={FIREFLY} colors={FIREFLY_COLORS} px={2} />
          </div>
        ))}
      {/* A fringe of grass along the edge of the soil, in front of the field and behind the plants. */}
      <div className="absolute inset-x-0 bottom-0 z-[25] h-4" style={{ filter: grassFilter }}>
        {TUFTS.map((t, i) => (
          <div key={`tuft-${i}`} className="sl-sway absolute bottom-0 origin-bottom" style={{ left: t.left, animationDelay: `${t.delay}s` }}>
            <Pix rows={t.b ? TUFT_B : TUFT_A} colors={TUFT_COLORS} px={3} />
          </div>
        ))}
      </div>
    </div>
  );
});

/** Life in the soil: worms in the topsoil, ants and a grub in the subsoil, water seeping deeper down. */
export const GroundLife = memo(function GroundLife() {
  return (
    <div aria-hidden="true" className={`${wrap} z-[7]`}>
      <style>{motionCss(CSS)}</style>
      {WORMS.map((w, i) => (
        <div
          key={`worm-${i}`}
          className="sl-crawl absolute"
          style={{ left: w.left, top: w.top, animationDuration: `${w.dur}s`, animationDelay: `${w.delay}s` }}
        >
          <Flip a={WORM_ARCH} b={WORM_FLAT} colors={WORM_COLORS} px={4} speed={0.9} />
        </div>
      ))}

      {/* An ant tunnel across the subsoil, with ants marching along it. */}
      <div className="absolute h-[18px] rounded-full bg-[#f5d0a9]/30 shadow-[inset_0_4px_0_rgba(0,0,0,0.45),0_2px_0_rgba(255,236,210,0.18)]" style={{ left: '47%', right: '10%', top: '35%' }} />
      <div className={wrap} style={{ top: '35%' }}>
        {ANTS.map((a, i) => (
          <div
            key={`ant-${i}`}
            className={`sl-march ${wrap}`}
            style={{ transform: `translateX(${52 + i * 7}%)`, animationDuration: `${a.dur}s`, animationDelay: `${a.delay}s` }}
          >
            <div className="absolute left-0 top-[4px]">
              <Flip a={ANT_A} b={ANT_B} colors={ANT_COLORS} px={3} speed={0.25} />
            </div>
          </div>
        ))}
      </div>

      <div className="sl-squirm absolute" style={{ left: '62%', top: '42%' }}>
        <Pix rows={GRUB} colors={GRUB_COLORS} px={4} />
      </div>

      {DRIPS.map((d, i) => (
        <div
          key={`drip-${i}`}
          className={`sl-drip ${wrap}`}
          style={{ transform: `translateY(${56 + i * 6}%)`, opacity: 0.85, animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }}
        >
          <div className="absolute top-0" style={{ left: d.left }}>
            <Pix rows={DROP} colors={DROP_COLORS} px={3} />
          </div>
        </div>
      ))}
    </div>
  );
});
