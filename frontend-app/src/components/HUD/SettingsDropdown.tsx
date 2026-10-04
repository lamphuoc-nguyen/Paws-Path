import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Cloud, CloudRain, LogOut, Thermometer, Wind, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { GraphicsTier, WeatherLayer, WeatherStatus } from '../../hooks/useWeather';
import { playUiSound, useSoundEnabled } from '../../utils/uiSound';
import { setGamePref, useGamePrefs } from '../../utils/gamePrefs';
import GraphicsToggle, { SelectedMark } from './GraphicsToggle';
import GameButton from './skin/GameButton';
import GameIcon from './skin/GameIcon';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import { UI_SPRITES } from './skin/uiSkin';

interface SettingsDropdownProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
  weatherLayer: WeatherLayer;
  setWeatherLayer: (layer: WeatherLayer) => void;
  weatherStatus: WeatherStatus;
  legendCanvasRef: React.RefObject<HTMLDivElement | null>;
  showWindOverlay: boolean;
  setShowWindOverlay: (val: boolean) => void;
  onReturnToLobby?: () => void;
  /** Fog of war (stored by usePassport; also switchable in the passport). */
  fogEnabled?: boolean;
  onFogChange?: (on: boolean) => void;
  /** Starts Mai's tutorial again (from the lobby). */
  onReplayTutorial?: () => void;
}

const WEATHER_OPTIONS: ReadonlyArray<{ id: WeatherLayer; Icon: LucideIcon }> = [
  { id: 'none', Icon: X },
  { id: 'clouds', Icon: Cloud },
  { id: 'precipitation', Icon: CloudRain },
  { id: 'temp', Icon: Thermometer },
  { id: 'wind', Icon: Wind },
];

/** Focus ring that stays visible on the light-grey pack panel (the kit default is pale sky). */
const PANEL_FOCUS = 'focus-visible:!ring-blue-700';

/** On/off switch drawn with the pack's checkbox sprites. */
function GameSwitch({
  checked,
  onChange,
  label,
  Icon = Wind,
  icon,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  Icon?: LucideIcon;
  /** Custom icon (e.g. a game icon) instead of `Icon`. */
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => {
        playUiSound('switch');
        onChange(!checked);
      }}
      className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg px-1 text-left text-sm font-bold text-[#2b2f45] transition hover:bg-black/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700"
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon ?? <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />}
        {label}
      </span>
      <img
        src={checked ? UI_SPRITES.checkGreen : UI_SPRITES.checkEmpty}
        alt=""
        aria-hidden="true"
        width={28}
        height={28}
        className="h-7 w-7 shrink-0"
      />
    </button>
  );
}

const STATUS_STYLE: Record<Exclude<WeatherStatus, 'idle'>, { dot: string; text: string }> = {
  loading: { dot: 'bg-amber-500 motion-safe:animate-pulse', text: 'text-amber-900' },
  ok: { dot: 'bg-emerald-600', text: 'text-emerald-900' },
  error: { dot: 'bg-red-600', text: 'text-red-800' },
};

const SettingsDropdown: React.FC<SettingsDropdownProps> = ({
  graphicsTier,
  onGraphicsChange,
  weatherLayer,
  setWeatherLayer,
  weatherStatus,
  legendCanvasRef,
  showWindOverlay,
  setShowWindOverlay,
  onReturnToLobby,
  fogEnabled,
  onFogChange,
  onReplayTutorial,
}) => {
  const { t } = useTranslation('mapui');
  const { t: tTutorial } = useTranslation('tutorial');
  const [soundOn, setSoundOn] = useSoundEnabled();
  const gamePrefs = useGamePrefs();
  const gameHeadingId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const gearId = useId();
  const panelId = useId();
  const titleId = useId();
  const weatherHeadingId = useId();
  const cloudsNoteId = useId();

  const close = useCallback((restoreFocus: boolean) => {
    setIsOpen(false);
    if (restoreFocus) document.getElementById(gearId)?.focus();
  }, [gearId]);

  // Move focus into the panel when it opens so keyboard users land in it.
  useEffect(() => {
    if (isOpen) document.getElementById(panelId)?.focus();
  }, [isOpen, panelId]);

  // Close on outside pointer-down and on Escape (Escape returns focus to the gear).
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const active = document.activeElement;
      if (active && active !== document.body && !rootRef.current?.contains(active)) return;
      event.stopPropagation();
      close(true);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, close]);

  const showLegend = weatherLayer === 'temp' || weatherLayer === 'precipitation';
  const statusKey =
    weatherStatus === 'ok' ? (graphicsTier === 'high' ? 'animating' : 'loaded') : weatherStatus;
  const statusStyle = weatherStatus === 'idle' ? null : STATUS_STYLE[weatherStatus];

  return (
    <div className="relative" ref={rootRef}>
      {/* 1. The trigger */}
      <GameIconButton
        id={gearId}
        label={t('settings.title')}
        color="blue"
        size={48}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => (isOpen ? close(true) : setIsOpen(true))}
        className="relative z-50 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]"
      >
        <GameIcon name="gear" size={30} className={`motion-safe:transition-transform motion-safe:duration-300 ${isOpen ? 'rotate-90' : ''}`} />
      </GameIconButton>

      {/* 2. The panel (kept mounted so the weather legend canvas stays attached) */}
      <GamePanel
        as="div"
        id={panelId}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        headerColor="green"
        title={<span id={titleId}>{t('settings.title')}</span>}
        headerExtra={
          <GameIconButton label={t('settings.close')} sprite="close" size={44} onClick={() => close(true)} />
        }
        className={`absolute right-0 top-[calc(100%+0.5rem)] z-40 w-[min(20rem,calc(100vw-1.5rem))] origin-top-right outline-none drop-shadow-[0_8px_20px_rgba(0,0,0,0.45)] motion-safe:transition-[opacity,transform,visibility] motion-safe:duration-200 ${
          isOpen ? 'visible scale-100 opacity-100' : 'pointer-events-none invisible scale-95 opacity-0'
        }`}
        bodyClassName="max-h-[calc(100dvh-10rem)] overflow-y-auto overscroll-contain"
      >
        <div className="space-y-4 p-1.5">
          {/* Graphics */}
          <GraphicsToggle graphicsTier={graphicsTier} onGraphicsChange={onGraphicsChange} />

          {/* Sound */}
          <GameWell className="px-2 py-0.5">
            <GameSwitch checked={soundOn} onChange={setSoundOn} label={t('settings.sound')} icon={<GameIcon name={soundOn ? 'soundOn' : 'soundOff'} size={22} />} />
          </GameWell>

          {/* Game (gamification effects; progress and rewards are never affected) */}
          <div role="group" aria-labelledby={gameHeadingId}>
            <h3 id={gameHeadingId} className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[#2b2f45]">
              {t('settings.game.heading')}
            </h3>
            <GameWell className="px-2 py-0.5">
              {onFogChange && fogEnabled !== undefined && (
                <GameSwitch checked={fogEnabled} onChange={onFogChange} label={t('settings.game.fog')} icon={<GameIcon name="cloud" size={22} />} />
              )}
              <GameSwitch
                checked={gamePrefs.achievementPopups}
                onChange={(on) => setGamePref('achievementPopups', on)}
                label={t('settings.game.achievementPopups')}
                icon={<GameIcon name="trophy" size={22} />}
              />
              <GameSwitch
                checked={gamePrefs.xpPopups}
                onChange={(on) => setGamePref('xpPopups', on)}
                label={t('settings.game.xpPopups')}
                icon={<GameIcon name="xp" size={22} />}
              />
              <GameSwitch
                checked={gamePrefs.titleEffects}
                onChange={(on) => setGamePref('titleEffects', on)}
                label={t('settings.game.titleEffects')}
                icon={<GameIcon name="crown" size={22} />}
              />
            </GameWell>
            <p className="mt-1.5 text-xs leading-snug text-[#3d4257]">{t('settings.game.note')}</p>
            {onReplayTutorial && (
              <GameButton
                size="sm"
                color="yellow"
                className="mt-2 w-full !normal-case !tracking-normal"
                icon={<img src="/images/AI/CHIBI_4.png" alt="" aria-hidden="true" className="h-6 w-6 object-contain" />}
                onClick={() => {
                  setIsOpen(false);
                  onReplayTutorial();
                }}
              >
                {tTutorial('replay')}
              </GameButton>
            )}
          </div>

          {/* Weather */}
          <div role="group" aria-labelledby={weatherHeadingId}>
            <h3 id={weatherHeadingId} className="mb-1.5 text-xs font-extrabold uppercase tracking-wide text-[#2b2f45]">
              {t('weather.heading')}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {WEATHER_OPTIONS.map(({ id, Icon }) => {
                const active = weatherLayer === id;
                const disabled = graphicsTier === 'low' && id === 'clouds';
                return (
                  <GameButton
                    key={id}
                    color={active ? 'green' : 'grey'}
                    aria-pressed={active}
                    disabled={disabled}
                    aria-describedby={disabled ? cloudsNoteId : undefined}
                    onClick={() => setWeatherLayer(id)}
                    className={`relative !px-2 !normal-case !tracking-normal ${id === 'none' ? 'col-span-2' : ''} ${PANEL_FOCUS}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="leading-tight">{t(`weather.${id}`)}</span>
                    {active && <SelectedMark />}
                  </GameButton>
                );
              })}
            </div>

            {graphicsTier === 'low' && (
              <p id={cloudsNoteId} className="mt-1.5 text-xs leading-snug text-[#3d4257]">
                {t('weather.cloudsNeedsGraphics')}
              </p>
            )}
            {graphicsTier !== 'high' && (
              <p className="mt-1.5 text-xs leading-snug text-[#3d4257]">{t('weather.staticNote')}</p>
            )}

            {/* Particle overlay switch + colour legend */}
            {showLegend && (
              <GameWell className="mt-3 px-2 py-1.5">
                <GameSwitch checked={showWindOverlay} onChange={setShowWindOverlay} label={t('weather.particles')} />
                <hr className="my-1.5 border-t-2 border-[#d4d7e2]" />
                <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#3d4257]">{t('weather.legendLabel')}</p>
                <div ref={legendCanvasRef} aria-hidden="true" className="h-2.5 w-full overflow-hidden rounded" />
                <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#3d4257]">
                  <span>{weatherLayer === 'temp' ? '-10°C' : '0'}</span>
                  <span>{weatherLayer === 'temp' ? '50°C' : '50+ mm/h'}</span>
                </div>
              </GameWell>
            )}

            {/* Layer status (live region stays mounted so changes are announced) */}
            <p role="status" className="mt-2 min-h-[1rem] text-xs font-semibold">
              {statusStyle && weatherLayer !== 'none' && (
                <span className={`flex items-center gap-2 ${statusStyle.text}`}>
                  <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${statusStyle.dot}`} />
                  {t(`weather.status.${statusKey}`)}
                </span>
              )}
            </p>
          </div>

          {onReturnToLobby && (
            <>
              <hr className="border-t-2 border-[#b8bccb]" />
              <GameButton
                color="red"
                icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                onClick={() => {
                  setIsOpen(false);
                  onReturnToLobby();
                }}
                className={`w-full !normal-case !tracking-normal ${PANEL_FOCUS}`}
              >
                {t('lobby.return')}
              </GameButton>
            </>
          )}
        </div>
      </GamePanel>
    </div>
  );
};

export default SettingsDropdown;
