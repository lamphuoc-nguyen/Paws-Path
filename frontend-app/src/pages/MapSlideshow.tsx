import { ChevronLeft, ChevronRight, Globe, Info, Maximize, Minimize, MapPin, Pause, Play, Presentation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { Chip } from '../components/teacher/parts';
import { useFormatters } from '../components/teacher/useFormatters';
import { Card, PageHeader } from '../components/ui/PageHeader';
import TeacherShell from '../layouts/TeacherShell';

// Static presentation content; the visible text for each slide lives in the `teacher` namespace.
const SLIDES = [
  { id: 'world', coordinates: { lat: 20, lng: 0, zoom: 1.5 }, tone: 'bg-emerald-300', icon: '🌍' },
  { id: 'africa', coordinates: { lat: 8.7832, lng: 34.5085, zoom: 3 }, tone: 'bg-amber-300', icon: '🌍' },
  { id: 'oceans', coordinates: { lat: 0, lng: -160, zoom: 2 }, tone: 'bg-sky-300', icon: '🌊' },
  { id: 'asia', coordinates: { lat: 34.0479, lng: 100.6197, zoom: 2.5 }, tone: 'bg-rose-300', icon: '🏮' },
  { id: 'europe', coordinates: { lat: 54.526, lng: 15.2551, zoom: 3.5 }, tone: 'bg-indigo-300', icon: '🏰' },
  { id: 'americas', coordinates: { lat: 15.5994, lng: -90.15, zoom: 2.5 }, tone: 'bg-lime-300', icon: '🦅' },
] as const;

const CONTROL =
  'flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent';

const CONTINENTS =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 400\'%3E%3Cpath fill=\'%2334d399\' d=\'M180 80 Q220 60 260 90 Q290 110 270 160 Q250 180 200 170 Q160 160 150 120 Q140 90 180 80Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M100 160 Q140 140 180 170 Q190 200 160 230 Q120 210 90 180 Q70 160 100 160Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M280 160 Q320 140 360 170 Q370 200 340 230 Q300 210 270 180 Q250 160 280 160Z\'/%3E%3Cpath fill=\'%2334d399\' d=\'M150 240 Q190 220 230 250 Q240 280 210 310 Q170 290 130 260 Q110 240 150 240Z\'/%3E%3C/svg%3E")';

const MapSlideshow = () => {
  const { t } = useTranslation('teacher');
  const f = useFormatters();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  const slide = SLIDES[current];
  const next = () => setCurrent((p) => (p + 1) % SLIDES.length);
  const prev = () => setCurrent((p) => (p - 1 + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setCurrent((p) => (p + 1) % SLIDES.length), 5000);
    return () => window.clearInterval(id);
  }, [playing]);

  // Keep state in sync when the user leaves fullscreen with Esc.
  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void stageRef.current?.requestFullscreen?.();
    }
  }

  const ns = slide.coordinates.lat >= 0 ? t('map.dir.N') : t('map.dir.S');
  const ew = slide.coordinates.lng >= 0 ? t('map.dir.E') : t('map.dir.W');
  const slideTitle = t(`map.slides.${slide.id}.title`);
  const slideRegion = t(`map.slides.${slide.id}.region`);

  return (
    <TeacherShell title={t('map.title')}>
      <PageHeader
        title={t('map.title')}
        subtitle={t('map.subtitle')}
        actions={
          <Link
            to="/class-management"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
          >
            <Presentation className="h-4 w-4" aria-hidden="true" />
            {t('map.startSession')}
          </Link>
        }
      />

      <section aria-roledescription="carousel" aria-label={t('map.carouselLabel')}>
        {/* Stage: globe + controls (fullscreen target) */}
        <div ref={stageRef} className="flex flex-col overflow-hidden rounded-3xl bg-ink text-white shadow-xl">
          <div
            className="relative flex aspect-[4/3] w-full items-center justify-center sm:aspect-video"
            style={{ backgroundImage: 'radial-gradient(ellipse at center, #1A1A4E 0%, #090F43 70%, #000 100%)' }}
          >
            <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold backdrop-blur-sm sm:left-6 sm:top-6">
              <span aria-hidden="true" className="text-xl">{slide.icon}</span>
              {slideRegion}
            </span>
            <div role="img" aria-label={t('map.globeAlt', { title: slideTitle })} className="relative aspect-square w-[58%] max-w-[460px]">
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-500/40 to-brand-400/30 blur-3xl" />
              <div className="relative h-full w-full overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-slate-800 via-blue-900/60 to-slate-900 shadow-[0_0_60px_rgba(62,167,254,0.25),inset_0_-20px_40px_rgba(0,0,0,0.5)]">
                <div className="absolute inset-0 opacity-60" style={{ backgroundImage: CONTINENTS, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div
                  className="absolute inset-0 opacity-10"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, transparent, transparent 20px, rgba(255,255,255,0.3) 20px, rgba(255,255,255,0.3) 21px), repeating-linear-gradient(90deg, transparent, transparent 20px, rgba(255,255,255,0.3) 20px, rgba(255,255,255,0.3) 21px)',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-4 py-3 sm:px-6">
            <p className="text-sm font-semibold text-white/90">
              {t('map.slideOf', { current: f.number(current + 1), total: f.number(SLIDES.length) })}
            </p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={prev} className={CONTROL} aria-label={t('map.prev')}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-pressed={playing}
                aria-label={playing ? t('map.pause') : t('map.play')}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-ink transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
              </button>
              <button type="button" onClick={next} className={CONTROL} aria-label={t('map.next')}>
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-pressed={fullscreen}
              aria-label={fullscreen ? t('map.exitFullscreen') : t('map.enterFullscreen')}
              className={CONTROL}
            >
              {fullscreen ? <Minimize className="h-5 w-5" aria-hidden="true" /> : <Maximize className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Details */}
        <Card className="mt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${slide.tone}`}>
                {slide.icon}
              </span>
              <div className="min-w-0" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
                <h2 className="text-lg font-extrabold text-ink">{slideTitle}</h2>
                <p className="text-sm text-muted">{slideRegion}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowInfo((s) => !s)}
              aria-expanded={showInfo}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-bold text-brand transition hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              {showInfo ? t('map.hideInfo') : t('map.showInfo')}
            </button>
          </div>
          {showInfo && (
            <div className="mt-5 border-t border-slate-100 pt-5">
              <div className="mb-4 flex flex-wrap gap-2">
                <Chip tone="slate">
                  <MapPin className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  {t('map.coords', { lat: f.decimal(Math.abs(slide.coordinates.lat)), ns, lng: f.decimal(Math.abs(slide.coordinates.lng)), ew })}
                </Chip>
                <Chip tone="slate">{t('map.zoom', { zoom: f.decimal(slide.coordinates.zoom) })}</Chip>
              </div>
              <p className="leading-relaxed text-ink">{t(`map.slides.${slide.id}.description`)}</p>
            </div>
          )}
        </Card>

        {/* Thumbnails */}
        <h2 className="mb-3 mt-8 flex items-center gap-2 text-base font-extrabold text-ink">
          <Globe className="h-5 w-5 text-brand" aria-hidden="true" />
          {t('map.slidesHeading')}
        </h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {SLIDES.map((s, index) => {
            const active = index === current;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={active ? 'true' : undefined}
                  onClick={() => setCurrent(index)}
                  className={`flex h-full min-h-[44px] w-full flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 ${
                    active ? 'border-brand bg-white shadow-md' : 'border-transparent bg-white/70 hover:bg-white'
                  }`}
                >
                  <span aria-hidden="true" className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl ${s.tone}`}>
                    {s.icon}
                  </span>
                  <span className="text-sm font-bold text-ink">{t(`map.slides.${s.id}.title`)}</span>
                  <span className="text-xs text-muted">{t(`map.slides.${s.id}.region`)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </TeacherShell>
  );
};

export default MapSlideshow;
