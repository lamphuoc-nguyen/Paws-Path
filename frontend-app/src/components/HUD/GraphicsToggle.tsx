import { memo, useId } from 'react';
import { Battery, Rocket, Zap } from 'lucide-react';
import GameIcon from './skin/GameIcon';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { GraphicsTier } from '../../hooks/useWeather';
import GameButton from './skin/GameButton';

interface GraphicsToggleProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
}

const TIERS: ReadonlyArray<{ tier: GraphicsTier; Icon: LucideIcon }> = [
  { tier: 'low', Icon: Battery },
  { tier: 'medium', Icon: Zap },
  { tier: 'high', Icon: Rocket },
];

/** Focus ring that stays visible on the light-grey pack panels (the kit default is pale sky). */
const PANEL_FOCUS ='focus-visible:!ring-blue-700';

/**
 * Small "selected" tick pinned to the corner of a segmented GameButton, so the
 * active option is not signalled by colour alone. Parent button needs `relative`.
 */
export function SelectedMark() {
  return (
    <span aria-hidden="true" className="absolute -right-2 -top-2">
      <GameIcon name="checked" size={20} />
    </span>
  );
}

/**
 * GraphicsToggle
 *
 * Segmented Low / Medium / High graphics quality control built from pack
 * GameButtons (selected = green + tick, others grey; aria-pressed). Persisting
 * to localStorage is handled by the `onGraphicsChange` callback in the parent.
 */
const GraphicsToggle = memo(function GraphicsToggle({ graphicsTier, onGraphicsChange }: GraphicsToggleProps) {
  const { t } = useTranslation('mapui');
  const headingId = useId();
  const hintId = useId();

  return (
    <div role="group" aria-labelledby={headingId}>
      <h3 id={headingId} className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[#2b2f45]">
        {t('graphics.heading')}
      </h3>
      <div className="grid grid-cols-3 gap-2">
        {TIERS.map(({ tier, Icon }) => {
          const active = graphicsTier === tier;
          return (
            <GameButton
              key={tier}
              id={`btn-graphics-${tier}`}
              color={active ? 'green' : 'grey'}
              aria-pressed={active}
              aria-describedby={active ? hintId : undefined}
              title={t(`graphics.hint.${tier}`)}
              onClick={() => {
                if (!active) onGraphicsChange(tier);
              }}
              className={`relative !gap-1 !px-1 !normal-case !tracking-normal flex-col ${PANEL_FOCUS}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="leading-tight">{t(`graphics.${tier}`)}</span>
              {active && <SelectedMark />}
            </GameButton>
          );
        })}
      </div>
      <p id={hintId} className="mt-1.5 text-xs leading-snug text-[#3d4257]">
        {t(`graphics.hint.${graphicsTier}`)}
      </p>
    </div>
  );
});

export default GraphicsToggle;
