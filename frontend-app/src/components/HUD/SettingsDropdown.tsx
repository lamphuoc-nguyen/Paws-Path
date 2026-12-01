import React, { useCallback, useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Cloud, CloudRain, Gauge, LogOut, Thermometer, Wind, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import type { GraphicsTier, WeatherLayer, WeatherStatus } from '../../hooks/useWeather';
import { setGamePref, useGamePrefs } from '../../utils/gamePrefs';
import { playSfx, playUiSound, useSoundEnabled } from '../../utils/uiSound';
import { stopMaiVoice, useMaiVoiceEnabled } from '../../utils/maiVoice';
import { ThemeSelectorCards } from '../theme/ThemeSelector';
import Modal from '../ui/Modal';
import {
  AirshipCheckSeal,
  AirshipConsoleFrame,
  AirshipGearDial,
  BrassGearEmblem,
  ObservatoryPorthole,
  WeatherBayBackdrop,
  WeatherStationPlaque,
} from './airship/AirshipArt';
import { AIRSHIP_ART } from './airship/airshipAssets';
import GameIcon from './skin/GameIcon';
import './airship/airshipSettings.css';

interface SettingsDropdownProps {
  graphicsTier: GraphicsTier;
  onGraphicsChange: (tier: GraphicsTier) => void;
  weatherLayer: WeatherLayer;
  setWeatherLayer: (layer: WeatherLayer) => void;
  weatherStatus: WeatherStatus;
  showWindOverlay: boolean;
  setShowWindOverlay: (val: boolean) => void;
  onReturnToLobby?: () => void;
  /** Fog of war (stored by usePassport; also switchable in the passport). */
  fogEnabled?: boolean;
  onFogChange?: (on: boolean) => void;
  /** Starts Mai's tutorial again (from the lobby). */
  onReplayTutorial?: () => void;
}

const TIERS: readonly GraphicsTier[] = ['low', 'medium', 'high'];

const WEATHER_OPTIONS: ReadonlyArray<{ id: WeatherLayer; Icon: LucideIcon }> = [
  { id: 'none', Icon: X },
  { id: 'clouds', Icon: Cloud },
  { id: 'precipitation', Icon: CloudRain },
  { id: 'temp', Icon: Thermometer },
  { id: 'wind', Icon: Wind },
  { id: 'pressure', Icon: Gauge },
];

const STATUS_STYLE: Record<Exclude<WeatherStatus, 'idle'>, { dot: string; text: string }> = {
  loading: { dot: 'bg-amber-400 motion-safe:animate-pulse', text: 'text-amber-200' },
  ok: { dot: 'bg-emerald-400 shadow-[0_0_6px_#4ade80]', text: 'text-emerald-200' },
  error: { dot: 'bg-red-400', text: 'text-red-200' },
};

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Physical brass sliding toggle switch used inside the Airship console bays. */
function BrassSwitch({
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
      className="air-switch-row"
    >
      <span className="flex min-w-0 items-center gap-2.5 text-sm font-bold leading-snug">
        {icon ?? <Icon className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />}
        <span>{label}</span>
      </span>
      <span aria-hidden="true" className="air-switch-track" data-on={checked}>
        <span className="air-switch-knob" />
      </span>
    </button>
  );
}

/**
 * SettingsDropdown
 *
 * Top-right spinning gear trigger that opens the Airship Captain's Brass Control Deck
 * inside an accessible Modal (`tone="bare"`): mahogany & riveted brass console housing
 * a live Weather Observatory porthole, custom-illustrated 3-tier Graphics throttle cards,
 * physical brass Game/Sound switches, Mai's tutorial plaque, and the Return to Lobby hatch.
 */
const SettingsDropdown: React.FC<SettingsDropdownProps> = ({
  graphicsTier,
  onGraphicsChange,
  weatherLayer,
  setWeatherLayer,
  weatherStatus,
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
  const [maiVoiceOn, setMaiVoiceOn] = useMaiVoiceEnabled();
  const gamePrefs = useGamePrefs();
  const [isOpen, setIsOpen] = useState(false);
  const [factIndex, setFactIndex] = useState(0);
  const [jiggleKey, setJiggleKey] = useState(0);

  const weatherFacts = t(`weather.station.facts.${weatherLayer}`, { returnObjects: true });
  const factList = Array.isArray(weatherFacts) ? (weatherFacts as string[]) : [];
  const activeFact = factList.length > 0 ? factList[factIndex % factList.length] : '';

  const gearId = useId();
  const graphicsHeadingId = useId();
  const graphicsHintId = useId();
  const gameHeadingId = useId();
  const weatherHeadingId = useId();
  const cloudsNoteId = useId();

  const motion = gamePrefs.lessonMotion || !reducedMotion();
  const ambient = graphicsTier !== 'low';

  const openModal = useCallback(() => {
    playSfx('popupOpen', 0.45);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    playSfx('popupClose', 0.4);
    setIsOpen(false);
  }, []);

  // Moving wind particles can be drawn over the colour layers (the wind map has its own arrows).
  const canOverlayWind =
    weatherLayer === 'temp' || weatherLayer === 'precipitation' || weatherLayer === 'pressure';
  const statusKey =
    weatherStatus === 'ok' ? (graphicsTier === 'high' ? 'animating' : 'loaded') : weatherStatus;
  const statusStyle = weatherStatus === 'idle' ? null : STATUS_STYLE[weatherStatus];

  return (
    <div
      className={[
        'relative',
        motion ? 'air-motion lesson-motion' : '',
        ambient ? '' : 'air-calm',
      ].join(' ')}
    >
      {/* 1. Top-right Airship Clockwork Dial trigger */}
      <button
        id={gearId}
        type="button"
        aria-label={t('settings.title')}
        title={t('settings.title')}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => (isOpen ? closeModal() : openModal())}
        data-track="settings.open"
        className="air-trigger-btn z-50"
      >
        <AirshipGearDial open={isOpen} activeWeather={weatherLayer !== 'none'} />
      </button>

      {/* 2. Accessible Centered Airship Control Deck Modal */}
      <Modal
        open={isOpen}
        title={t('settings.title')}
        onClose={closeModal}
        size="lg"
        tone="bare"
      >
        <div
          className={[
            'air-root',
            motion ? 'air-motion lesson-motion' : '',
            ambient ? '' : 'air-calm',
          ].join(' ')}
        >
          <div className="air-console flex max-h-[90dvh] flex-col">
            <AirshipConsoleFrame />

            {/* Header: Brass Captain's Nameplate + Quick Sound Switch + Crimson Close Stud */}
            <div className="relative z-[1] mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="air-nameplate font-display text-sm font-extrabold uppercase tracking-wider leading-normal">
                <BrassGearEmblem />
                <span>{t('settings.title')}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={soundOn}
                  onClick={() => {
                    const next = !soundOn;
                    setSoundOn(next);
                    if (next) playUiSound('switch');
                    else stopMaiVoice();
                  }}
                  className="air-sound-pill"
                >
                  <GameIcon name={soundOn ? 'soundOn' : 'soundOff'} size={20} />
                  <span className="hidden sm:inline">{t('settings.sound')}</span>
                  <span aria-hidden="true" className="air-switch-track" data-on={soundOn}>
                    <span className="air-switch-knob" />
                  </span>
                </button>

                <button
                  type="button"
                  aria-label={t('settings.close')}
                  title={t('settings.close')}
                  onClick={closeModal}
                  className="air-close-btn"
                >
                  <span className="air-close-stud">
                    <GameIcon name="close" size={16} />
                  </span>
                </button>
              </div>
            </div>

            {/* Scrollable Body on small phones; wide 2-bay Airship deck on md+ */}
            <div className="scroll-dark scroll-slim relative z-[1] grid grid-cols-1 gap-3.5 overflow-y-auto overscroll-contain pr-0.5 md:grid-cols-12">
              {/* LEFT BAY: Weather Observatory Porthole + 6 Weather Instruments */}
              <section
                role="group"
                aria-labelledby={weatherHeadingId}
                className="air-bay flex flex-col justify-between md:col-span-5"
              >
                <WeatherBayBackdrop weatherLayer={weatherLayer} />

                <div className="relative z-[1]">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <h3 id={weatherHeadingId} className="air-bay-label">
                      <GameIcon name="storm" size={16} />
                      <span>{t('weather.heading')}</span>
                    </h3>
                    {/* Live status badge (stays mounted for screen-reader announcements) */}
                    <p role="status" className="min-h-[1rem] text-xs font-bold leading-normal">
                      {statusStyle && weatherLayer !== 'none' && (
                        <span className={`inline-flex items-center gap-1.5 ${statusStyle.text}`}>
                          <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${statusStyle.dot}`} />
                          <span>{t(`weather.status.${statusKey}`)}</span>
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Bolted Brass Observatory Porthole */}
                  <ObservatoryPorthole weatherLayer={weatherLayer} fogEnabled={fogEnabled} />

                  {/* 6 Weather Layer Instruments in a balanced 2×3 grid */}
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {WEATHER_OPTIONS.map(({ id, Icon }) => {
                      const active = weatherLayer === id;
                      const disabled = graphicsTier === 'low' && id === 'clouds';
                      return (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={active}
                          disabled={disabled}
                          aria-describedby={disabled ? cloudsNoteId : undefined}
                          data-track={`settings.weather.${id}`}
                          onClick={() => {
                            playUiSound('click');
                            setWeatherLayer(id);
                          }}
                          className="air-weather-btn"
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{t(`weather.${id}`)}</span>
                          {active && (
                            <span className="absolute -right-2 -top-2">
                              <AirshipCheckSeal size={22} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="relative z-[1] mt-3 space-y-2 pb-0.5">
                  {canOverlayWind && (
                    <div className="rounded-lg border border-amber-300/30 bg-slate-950/65 px-1 backdrop-blur-[2px]">
                      <BrassSwitch
                        checked={showWindOverlay}
                        onChange={setShowWindOverlay}
                        label={t('weather.particles')}
                      />
                    </div>
                  )}

                  {activeFact && (
                    <WeatherStationPlaque
                      weatherLayer={weatherLayer}
                      title={t('weather.station.title')}
                      fact={activeFact}
                      tapHint={t('weather.station.tapHint')}
                      jiggleKey={jiggleKey}
                      onTap={() => {
                        playSfx('pop', 0.4);
                        setFactIndex((n) => n + 1);
                        setJiggleKey((k) => k + 1);
                      }}
                    />
                  )}

                  {graphicsTier === 'low' && (
                    <p id={cloudsNoteId} className="rounded-md bg-slate-950/55 px-2 py-1 text-xs leading-snug text-amber-200">
                      {t('weather.cloudsNeedsGraphics')}
                    </p>
                  )}
                  {graphicsTier !== 'high' && (
                    <p className="rounded-md bg-slate-950/55 px-2 py-1 text-xs leading-snug text-slate-200">
                      {t('weather.staticNote')}
                    </p>
                  )}
                </div>
              </section>

              {/* RIGHT BAY: Graphics Engine Throttle + Cabin Game Switches + Captain Actions */}
              <div className="flex flex-col gap-3 md:col-span-7">
                {/* Graphics Engine Throttle (3 Custom-Illustrated Cards) */}
                <section role="group" aria-labelledby={graphicsHeadingId} className="air-bay">
                  <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 id={graphicsHeadingId} className="air-bay-label">
                      <GameIcon name="planet" size={16} />
                      <span>{t('graphics.heading')}</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {TIERS.map((tier) => {
                      const active = graphicsTier === tier;
                      return (
                        <button
                          key={tier}
                          id={`btn-graphics-${tier}`}
                          type="button"
                          aria-pressed={active}
                          aria-describedby={active ? graphicsHintId : undefined}
                          title={t(`graphics.hint.${tier}`)}
                          onClick={() => {
                            if (!active) {
                              playUiSound('switch');
                              onGraphicsChange(tier);
                            }
                          }}
                          className="air-tier-card"
                        >
                          <span className="relative block w-full overflow-hidden bg-slate-900">
                            <img
                              src={AIRSHIP_ART.tier[tier]}
                              alt=""
                              decoding="async"
                              className="air-tier-img"
                            />
                            {active && (
                              <span className="absolute right-1.5 top-1.5">
                                <AirshipCheckSeal size={22} />
                              </span>
                            )}
                          </span>
                          <span
                            className={`flex items-center justify-center gap-1.5 px-1.5 py-1.5 text-xs font-extrabold leading-normal ${
                              active ? 'bg-emerald-600 text-white' : 'bg-slate-950/95 text-amber-100'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                active ? 'bg-amber-200 shadow-[0_0_6px_#fde047]' : 'bg-slate-600'
                              }`}
                            />
                            <span className="truncate">{t(`graphics.${tier}`)}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <p id={graphicsHintId} className="mt-2 text-xs leading-snug text-amber-100/85">
                    {t(`graphics.hint.${graphicsTier}`)}
                  </p>
                </section>

                {/* UI Theme Selector (Classic Explorer vs. Polar Aurora Winter) */}
                <ThemeSelectorCards />

                {/* Cabin Switches (Game Preferences) */}
                <section role="group" aria-labelledby={gameHeadingId} className="air-bay flex-1">
                  <h3 id={gameHeadingId} className="air-bay-label mb-1">
                    <GameIcon name="crown" size={16} />
                    <span>{t('settings.game.heading')}</span>
                  </h3>

                  <div className="divide-y divide-amber-200/10">
                    {onFogChange && fogEnabled !== undefined && (
                      <BrassSwitch
                        checked={fogEnabled}
                        onChange={onFogChange}
                        label={t('settings.game.fog')}
                        icon={<GameIcon name="cloud" size={22} />}
                      />
                    )}
                    <BrassSwitch
                      checked={gamePrefs.achievementPopups}
                      onChange={(on) => setGamePref('achievementPopups', on)}
                      label={t('settings.game.achievementPopups')}
                      icon={<GameIcon name="trophy" size={22} />}
                    />
                    <BrassSwitch
                      checked={gamePrefs.xpPopups}
                      onChange={(on) => setGamePref('xpPopups', on)}
                      label={t('settings.game.xpPopups')}
                      icon={<GameIcon name="xp" size={22} />}
                    />
                    <BrassSwitch
                      checked={gamePrefs.titleEffects}
                      onChange={(on) => setGamePref('titleEffects', on)}
                      label={t('settings.game.titleEffects')}
                      icon={<GameIcon name="crown" size={22} />}
                    />
                    <BrassSwitch
                      checked={maiVoiceOn}
                      onChange={(on) => setMaiVoiceOn(on)}
                      label={t('settings.game.maiVoice')}
                      icon={
                        <img
                          src={AIRSHIP_ART.maiChibi}
                          alt=""
                          aria-hidden="true"
                          className="h-6 w-6 object-contain"
                        />
                      }
                    />
                    <BrassSwitch
                      checked={gamePrefs.lessonMotion}
                      onChange={(on) => setGamePref('lessonMotion', on)}
                      label={t('settings.game.lessonMotion')}
                      icon={<GameIcon name="storm" size={22} />}
                    />
                  </div>

                  <p className="mt-2 text-xs leading-snug text-slate-300/85">
                    {t('settings.game.note')}
                  </p>
                </section>

                {/* Captain's Action Strip: Mai's Tutorial + Back to Lobby */}
                {(onReplayTutorial || onReturnToLobby) && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    {onReplayTutorial && (
                      <button
                        type="button"
                        data-track="settings.replay_tutorial"
                        onClick={() => {
                          playUiSound('click');
                          setIsOpen(false);
                          onReplayTutorial();
                        }}
                        className="air-action-gold flex-1"
                      >
                        <img
                          src={AIRSHIP_ART.maiChibi}
                          alt=""
                          aria-hidden="true"
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                        <span>{tTutorial('replay')}</span>
                      </button>
                    )}

                    {onReturnToLobby && (
                      <button
                        type="button"
                        data-track="settings.return_lobby"
                        onClick={() => {
                          playUiSound('click');
                          setIsOpen(false);
                          onReturnToLobby();
                        }}
                        className="air-action-red sm:shrink-0"
                      >
                        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{t('lobby.return')}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SettingsDropdown;
