import { useEffect, useRef, useState } from 'react';
import type { MapRef } from 'react-map-gl/maplibre';
import { Radar, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { localized } from '../../services/landmarkApi';
import { distanceKm } from '../../services/wondersApi';
import type { Wonder } from '../../services/wondersApi';
import { playSfx } from '../../utils/uiSound';
import { SPARKLE_MIN_ZOOM } from '../MapLayers/WondersLayer';
import GamePanel from './skin/GamePanel';

const LEVEL_COLORS = ['#3b82f6', '#22d3ee', '#facc15', '#f97316', '#dc2626'];
const LEVEL_KEYS = ['freezing', 'cold', 'warm', 'hot', 'onFire'] as const;

function levelFor(km: number, radiusKm: number): number {
    if (km > 4000) return 0;
    if (km > 1500) return 1;
    if (km > 500) return 2;
    if (km > Math.max(radiusKm * 2, 60)) return 3;
    return 4;
}

type Props = {
    wonder: Wonder;
    mapRef: React.RefObject<MapRef | null>;
    onStop: () => void;
};

/** Hot/cold radar for the tracked wonder: warmth from the map centre's distance to it. */
export default function WonderRadar({ wonder, mapRef, onStop }: Props) {
    const { t, i18n } = useTranslation('wonders');
    const [reading, setReading] = useState<{ level: number; zoom: number }>({ level: 0, zoom: 0 });
    const lastLevel = useRef<number | null>(null);

    useEffect(() => {
        const map = mapRef.current?.getMap();
        if (!map) return;
        let frame = 0;
        const read = () => {
            frame = 0;
            const c = map.getCenter();
            const level = levelFor(distanceKm(c.lat, c.lng, wonder.latitude, wonder.longitude), wonder.radiusKm);
            if (lastLevel.current !== null && level > lastLevel.current) playSfx('pop', 0.3);
            lastLevel.current = level;
            setReading({ level, zoom: map.getZoom() });
        };
        const onMove = () => {
            if (!frame) frame = requestAnimationFrame(read);
        };
        read();
        map.on('move', onMove);
        return () => {
            map.off('move', onMove);
            if (frame) cancelAnimationFrame(frame);
            lastLevel.current = null;
        };
    }, [mapRef, wonder]);

    const { level, zoom } = reading;
    const label = t(`radar.${LEVEL_KEYS[level]}`);
    const hint = level === 4 ? (zoom < SPARKLE_MIN_ZOOM ? t('radar.zoomIn') : t('radar.lookForSparkle')) : t('radar.keepLooking');

    return (
        <GamePanel
            as="aside"
            aria-label={t('radar.aria')}
            title={
                <span className="flex items-center gap-1.5">
                    <Radar className="h-4 w-4" aria-hidden="true" />
                    {t('radar.title')}
                </span>
            }
            headerColor="yellow"
            headerExtra={
                <button
                    type="button"
                    onClick={onStop}
                    aria-label={t('radar.stop')}
                    title={t('radar.stop')}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4a2c00] hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b2545]"
                >
                    <X className="h-5 w-5" aria-hidden="true" />
                </button>
            }
            className="pointer-events-auto fixed bottom-24 left-1/2 z-[55] w-[min(20rem,calc(100vw-1rem))] -translate-x-1/2 sm:bottom-auto sm:top-4"
            bodyClassName="flex flex-col gap-1.5"
        >
            <p className="line-clamp-2 text-xs italic text-[#3b3f58]">{localized(i18n.language, wonder.riddleVi, wonder.riddleEn)}</p>
            <div className="flex gap-1" aria-hidden="true">
                {LEVEL_COLORS.map((c, i) => (
                    <span
                        key={c}
                        className={`h-2.5 flex-1 rounded-full transition-colors duration-300 ${i === level && level === 4 ? 'motion-safe:animate-pulse' : ''}`}
                        style={{ background: i <= level ? c : '#d4d7e2' }}
                    />
                ))}
            </div>
            <p role="status" aria-live="polite" className="text-sm font-extrabold" style={{ color: level >= 2 ? '#9a3412' : '#1e40af' }}>
                {label} <span className="font-semibold text-[#3b3f58]">· {hint}</span>
            </p>
        </GamePanel>
    );
}
