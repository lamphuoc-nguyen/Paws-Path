import React from 'react';
import type { GraphicsTier } from '../../hooks/useWeather';

interface GraphicsToggleProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
}

const TIERS: Array<{ tier: GraphicsTier; label: string; icon: string; title: string }> = [
  { tier: 'low',    label: 'Low',  icon: '🔋', title: 'Low — Mercator, no sky, no animation' },
  { tier: 'medium', label: 'Med',  icon: '⚡', title: 'Medium — Globe + sky, static weather' },
  { tier: 'high',   label: 'High', icon: '🚀', title: 'High — Globe + sky + animated weather' },
];

/**
 * GraphicsToggle
 *
 * Three-button pill that lets the user switch between Low / Medium / High
 * graphics quality tiers. Persisting to localStorage is handled by the
 * `onGraphicsChange` callback in the parent.
 */
const GraphicsToggle = React.memo(function GraphicsToggle({ graphicsTier, onGraphicsChange }: GraphicsToggleProps) {
  return (
    <>
      <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-widest px-1.5 pb-0.5 border-b border-white/10">
        ⚙️ Graphics
      </p>
      <div className="flex items-center gap-0.5 bg-gray-800/60 rounded-lg p-0.5">
        {TIERS.map(({ tier, label, icon, title }) => (
          <button
            key={tier}
            id={`btn-graphics-${tier}`}
            onClick={() => onGraphicsChange(tier)}
            title={title}
            className={[
              'flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold transition-all duration-200',
              graphicsTier === tier
                ? tier === 'low'
                  ? 'bg-slate-600 text-white shadow shadow-slate-500/30'
                  : tier === 'medium'
                    ? 'bg-amber-600 text-white shadow shadow-amber-500/30'
                    : 'bg-cyan-600 text-white shadow shadow-cyan-500/30'
                : 'text-gray-500 hover:text-gray-300',
            ].join(' ')}
          >
            <span>{icon}</span>{label}
          </button>
        ))}
      </div>
    </>
  );
});

export default GraphicsToggle;
