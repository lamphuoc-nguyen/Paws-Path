import type { CSSProperties } from 'react';

/**
 * Pixel ribbons for the review games' result screens, cut from the ribbon sheets by
 * scripts/ribbons/cut-ribbons.py. They are tiny PNGs scaled up with crisp pixels.
 */
const PIXELATED: CSSProperties = { imageRendering: 'pixelated' };

type RibbonColor = 'blue' | 'green';

/** The result title on an arched ribbon; it overlaps the top edge of the panel below it. */
export function ResultRibbon({ title, color }: { title: string; color: RibbonColor }) {
  return (
    <div className="relative z-10 mx-auto -mb-5 w-full max-w-[320px] motion-safe:animate-pop-in">
      <img src={`/ribbons/title-${color}.png`} alt="" aria-hidden="true" draggable="false" className="block h-auto w-full drop-shadow-[0_3px_0_rgba(0,0,0,0.25)]" style={PIXELATED} />
      {/* Text sits on the ribbon's front band (measured from the sprite). */}
      <h2 className="absolute inset-x-[17%] bottom-[34%] top-[6%] flex items-center justify-center text-center text-[clamp(14px,4.5vw,19px)] font-black uppercase leading-tight tracking-wide text-[#1b2440]">
        {title}
      </h2>
    </div>
  );
}

/**
 * The score on a medal with bows: gold from 80%, silver from 50%, bronze otherwise (every finished
 * game earns a medal). {@code label} is read out instead of the short score.
 */
export function ResultMedal({ score, max, label }: { score: number; max: number; label: string }) {
  const ratio = max > 0 ? score / max : 0;
  const tier = ratio >= 0.8 ? 'gold' : ratio >= 0.5 ? 'silver' : 'bronze';
  return (
    <div role="img" aria-label={label} className="relative mx-auto w-full max-w-[264px] motion-safe:animate-pop-in">
      <img src={`/ribbons/medal-${tier}.png`} alt="" aria-hidden="true" draggable="false" className="block h-auto w-full" style={PIXELATED} />
      <span aria-hidden="true" className="absolute inset-x-[34%] bottom-[22%] top-[12%] flex items-center justify-center text-center text-xl font-black tabular-nums leading-none text-[#1b2440]">
        {score}/{max}
      </span>
    </div>
  );
}
