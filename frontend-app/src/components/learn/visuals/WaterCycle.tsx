import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import GameButton from '../../HUD/skin/GameButton';
import { GameWell } from '../../HUD/skin/GamePanel';
import { playSfx } from '../../../utils/uiSound';

const STAGES = ['evaporation', 'condensation', 'precipitation', 'collection'] as const;
type Stage = (typeof STAGES)[number];

/** The water cycle: a sea-to-mountain scene where each stage lights up in turn. */
export default function WaterCycle() {
  const { t } = useTranslation('learn');
  const [stage, setStage] = useState<Stage>('evaporation');
  const on = (s: Stage) => (s === stage ? 1 : 0.2);
  const next = () => {
    playSfx('swipe', 0.3);
    setStage(STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length]);
  };

  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-display text-base font-extrabold">{t('visuals.water.title')}</h3>
      <p className="text-sm leading-snug">{t('visuals.water.lead')}</p>
      <svg viewBox="0 0 340 220" className="w-full rounded-xl" role="img" aria-label={t(`visuals.water.stages.${stage}.name`)}>
        <defs>
          <marker id="wc-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="#0b4f8a" />
          </marker>
        </defs>
        <rect width="340" height="220" fill="#cfeaff" />
        <circle cx="38" cy="34" r="18" fill="#fcd34d" stroke="#f59e0b" strokeWidth="3" />
        {/* sea, land and a mountain */}
        <rect x="0" y="172" width="160" height="48" fill="#3b82f6" />
        <path d="M150 220 L160 172 L215 150 L268 78 L300 112 L340 128 L340 220 Z" fill="#65a30d" />
        <path d="M255 96 L268 78 L281 96 L274 92 L268 98 L262 92 Z" fill="#f8fafc" />

        {/* 1. evaporation: wavy arrows rising from the sea */}
        <g opacity={on('evaporation')} className="transition-opacity duration-500">
          {[40, 80, 120].map((x) => (
            <path key={x} d={`M${x} 166 q-6 -12 0 -24 q6 -12 0 -24 q-6 -12 0 -24`} fill="none" stroke="#0b4f8a" strokeWidth="3" strokeLinecap="round" markerEnd="url(#wc-arrow)" />
          ))}
        </g>
        {/* 2. condensation: the cloud */}
        <g opacity={on('condensation') === 1 || on('precipitation') === 1 ? 1 : 0.35} className="transition-opacity duration-500">
          {[[180, 50, 18], [202, 40, 22], [226, 48, 18], [205, 58, 18]].map(([cx, cy, r]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#ffffff" stroke={stage === 'condensation' ? '#0b4f8a' : '#94a3b8'} strokeWidth="2" />
          ))}
          <path d="M140 70 L168 58" fill="none" stroke="#0b4f8a" strokeWidth="3" strokeLinecap="round" markerEnd="url(#wc-arrow)" opacity={on('condensation')} />
        </g>
        {/* 3. precipitation: rain over the mountain */}
        <g opacity={on('precipitation')} className="transition-opacity duration-500">
          {[188, 200, 212, 224, 236].map((x, i) => (
            <line key={x} x1={x} y1={78 + (i % 2) * 6} x2={x - 6} y2={108 + (i % 2) * 6} stroke="#1d4ed8" strokeWidth="3" strokeLinecap="round" />
          ))}
        </g>
        {/* 4. collection: a river back to the sea, and water soaking into the ground */}
        <g opacity={on('collection')} className="transition-opacity duration-500">
          <path d="M262 112 C 240 140, 220 150, 200 160 S 168 172, 150 180" fill="none" stroke="#2563eb" strokeWidth="5" strokeLinecap="round" markerEnd="url(#wc-arrow)" />
          <path d="M290 150 C 260 190, 220 200, 175 205" fill="none" stroke="#0b4f8a" strokeWidth="2.5" strokeDasharray="5 4" markerEnd="url(#wc-arrow)" />
        </g>
      </svg>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label={t('visuals.water.title')}>
        {STAGES.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === stage}
            onClick={() => setStage(s)}
            className={`min-h-[40px] rounded-lg px-2 text-xs font-extrabold ring-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/80 ${
              s === stage ? 'bg-[#0b4f8a] text-white ring-[#0b4f8a]' : 'bg-white ring-[#c7cbd6]'
            }`}
          >
            {i + 1}. {t(`visuals.water.stages.${s}.name`)}
          </button>
        ))}
      </div>
      <GameWell className="px-3 py-2">
        <p className="font-display text-base font-extrabold">{t(`visuals.water.stages.${stage}.name`)}</p>
        <p className="text-sm leading-snug" aria-live="polite">{t(`visuals.water.stages.${stage}.text`)}</p>
      </GameWell>
      <GameButton size="sm" color="green" sound={false} className="self-start" onClick={next}>
        {t('visuals.water.next')} →
      </GameButton>
    </div>
  );
}
