import { Box, Move, RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import type { CardStamp } from '../../hooks/usePassport';
import { localized } from '../../services/landmarkApi';
import type { LandmarkDetail } from '../../services/landmarkApi';
import { getFlagEmoji } from '../../utils/mapHelpers';
import { MASCOT } from './daily/dailyAssets';
import GameButton from './skin/GameButton';
import GameIcon from './skin/GameIcon';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import SkinFrame from './skin/SkinFrame';

type Props = {
    detail: LandmarkDetail | null;
    loading: boolean;
    error: boolean;
    in3D: boolean;
    orbiting: boolean;
    onRetry: () => void;
    onClose: () => void;
    onView3D: () => void;
    onExit3D: () => void;
    onResumeOrbit: () => void;
    /** Passport stamp for this landmark (null while stamping, or for guests). */
    stamp?: CardStamp | null;
};

/** Info card for a selected world landmark (pack window; bottom sheet on phones). */
export default function LandmarkCard({ detail, loading, error, in3D, orbiting, onRetry, onClose, onView3D, onExit3D, onResumeOrbit, stamp = null }: Props) {
    const { t, i18n } = useTranslation('landmarks');
    const { t: tPassport } = useTranslation('passport');
    const { t: tMap } = useTranslation('mapui');
    // Shares its spot with the wonder card, which opens in the same place.
    const { ref: panelRef, style: dragStyle, handleProps: dragHandle } = useDraggablePanel<HTMLElement>('pawpaths_place_card_offset');
    const lang = i18n.language;
    const cardStamp = detail && stamp?.landmarkId === detail.id ? stamp : null;

    const name = detail ? localized(lang, detail.nameVi, detail.nameEn) : t('card.loading');
    const country = detail ? localized(lang, detail.countryNameVi, detail.countryNameEn) : '';
    const category = detail ? (lang.startsWith('vi') && detail.categoryVi ? detail.categoryVi : detail.categoryEn) : null;
    const wantsVi = lang.startsWith('vi');
    const description = detail ? (wantsVi && detail.descriptionVi ? detail.descriptionVi : detail.descriptionEn) : null;
    const englishFallback = !!detail && wantsVi && !detail.descriptionVi && !!detail.descriptionEn;
    const wikiUrl = detail ? (wantsVi && detail.wikipediaVi ? detail.wikipediaVi : detail.wikipediaEn) : null;
    const coords = detail
        ? `${Math.abs(detail.latitude).toFixed(3)}°${detail.latitude >= 0 ? 'N' : 'S'}, ${Math.abs(detail.longitude).toFixed(3)}°${detail.longitude >= 0 ? 'E' : 'W'}`
        : '';

    return (
        <GamePanel
            as="aside"
            ref={panelRef}
            style={dragStyle}
            aria-label={t('card.aria', { name })}
            title={
                <span {...dragHandle} title={tMap('panelDrag.moveHint')} className="block cursor-grab touch-none select-none active:cursor-grabbing">
                    {name}
                </span>
            }
            headerColor="yellow"
            headerExtra={
                <div className="flex shrink-0 items-center gap-1">
                    <button
                        type="button"
                        {...dragHandle}
                        aria-label={tMap('panelDrag.move')}
                        title={tMap('panelDrag.moveHint')}
                        className="flex h-8 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:cursor-grabbing"
                    >
                        <Move className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <GameIconButton label={t('card.close')} sprite="close" size={40} onClick={onClose} />
                </div>
            }
            className="pointer-events-auto fixed inset-x-2 bottom-2 z-[65] max-h-[72dvh] sm:inset-x-auto sm:bottom-auto sm:left-6 sm:top-[306px] sm:w-[340px] sm:max-h-[calc(100dvh-326px)]"
            bodyClassName="flex flex-col gap-2 overflow-y-auto"
        >
            {loading && !detail && (
                <p role="status" className="py-8 text-center text-sm font-semibold">
                    {t('card.loading')}
                </p>
            )}

            {error && !detail && (
                <div role="alert" className="flex flex-col items-center gap-3 py-6 text-center">
                    <p className="text-sm font-bold text-[#b91c1c]">{t('card.error')}</p>
                    <GameButton size="sm" color="blue" onClick={onRetry}>
                        {t('retry', { ns: 'common' })}
                    </GameButton>
                </div>
            )}

            {detail && (
                <>
                    {detail.imageUrl && (
                        <figure>
                            <SkinFrame skin="portrait" className="h-44 w-full overflow-hidden bg-[#2b2f45]">
                                <img src={detail.imageUrl} alt={name} className="h-full w-full object-cover" loading="lazy" />
                            </SkinFrame>
                            {detail.imageLicense && (
                                <figcaption className="mt-0.5 px-1 text-[11px] leading-snug text-[#4a4f68]">
                                    <a href={detail.imagePageUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                                        {detail.imageArtist
                                            ? t('card.photoCredit', { artist: detail.imageArtist, license: detail.imageLicense })
                                            : t('card.photoCreditNoArtist', { license: detail.imageLicense })}
                                    </a>
                                </figcaption>
                            )}
                        </figure>
                    )}

                    {cardStamp && (
                        <div className="flex items-center gap-3 px-1">
                            <span
                                aria-hidden="true"
                                className={`flex h-14 w-14 shrink-0 -rotate-[10deg] items-center justify-center rounded-full border-4 border-double border-[#b91c1c] bg-[#fff5f5] text-lg font-black tracking-wider text-[#b91c1c] shadow-[inset_0_0_0_3px_#fff5f5,inset_0_0_0_5px_rgba(185,28,28,0.5)] ${cardStamp.isNew ? 'motion-safe:animate-stamp-slam' : ''}`}
                            >
                                {detail.countryIso2}
                            </span>
                            <p className="flex flex-col text-sm leading-tight">
                                {cardStamp.isNew ? (
                                    <>
                                        <span className="font-extrabold uppercase tracking-wide text-[#b91c1c]">{tPassport('card.newStamp')}</span>
                                        {/* Plain font: Kenney Future draws "X" like "H". */}
                                        <span className="text-base font-extrabold text-[#0b4f8a]">{tPassport('card.xp', { xp: cardStamp.xpAwarded })}</span>
                                    </>
                                ) : (
                                    <span className="font-semibold text-[#4a4f68]">
                                        {tPassport('card.stampedOn', {
                                            date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(cardStamp.stampedAt)),
                                        })}
                                    </span>
                                )}
                            </p>
                        </div>
                    )}

                    <GameWell className="px-2 py-1.5 text-sm">
                        <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1">
                            <dt className="flex items-center gap-1.5 font-bold text-[#4a4f68]">
                                <GameIcon name="planet" size={20} />
                                {t('card.country')}
                            </dt>
                            <dd className="font-semibold">
                                <span aria-hidden="true">{getFlagEmoji(detail.countryIso2)} </span>
                                {country}
                            </dd>
                            {category && (
                                <>
                                    <dt className="flex items-center gap-1.5 font-bold text-[#4a4f68]">
                                        <GameIcon name="star" size={20} />
                                        {t('card.category')}
                                    </dt>
                                    <dd className="font-semibold first-letter:uppercase">{category}</dd>
                                </>
                            )}
                            <dt className="flex items-center gap-1.5 font-bold text-[#4a4f68]">
                                <GameIcon name="pin" size={20} />
                                {t('card.coordinates')}
                            </dt>
                            <dd className="font-semibold tabular-nums">{coords}</dd>
                        </dl>
                    </GameWell>

                    <div className="flex flex-wrap gap-2">
                        {in3D ? (
                            <>
                                <GameButton size="sm" color="grey" icon={<Box className="h-4 w-4" aria-hidden="true" />} onClick={onExit3D} className="flex-1">
                                    {t('card.exit3d')}
                                </GameButton>
                                {!orbiting && (
                                    <GameButton size="sm" color="blue" icon={<RotateCw className="h-4 w-4" aria-hidden="true" />} onClick={onResumeOrbit} aria-label={t('card.orbit')} title={t('card.orbit')}>
                                        <span className="sr-only">{t('card.orbit')}</span>
                                    </GameButton>
                                )}
                            </>
                        ) : (
                            <GameButton size="md" color="green" icon={<Box className="h-5 w-5" aria-hidden="true" />} onClick={onView3D} className="flex-1">
                                {t('card.view3d')}
                            </GameButton>
                        )}
                    </div>
                    {in3D && orbiting && (
                        <p role="status" className="px-1 text-xs font-semibold text-[#4a4f68]">
                            {t('card.orbiting')}
                        </p>
                    )}

                    {/* Mai, the guide, tells the fact in a speech bubble. */}
                    <div className="flex items-end gap-2">
                        <img src={MASCOT} alt="" aria-hidden="true" draggable={false} className="h-20 w-auto shrink-0 select-none drop-shadow-[0_3px_3px_rgba(0,0,0,0.25)]" />
                        <GameWell className="relative min-w-0 flex-1 px-2 py-1.5">
                            <span aria-hidden="true" className="absolute -left-1 bottom-5 h-3 w-3 rotate-45 border-b-2 border-l-2 border-[#989aaf] bg-white" />
                            <p className="mb-0.5 text-xs font-extrabold uppercase tracking-wide text-[#b45309]">{t('card.funFact')}</p>
                            {englishFallback && (
                                <p className="mb-1 text-[11px] font-bold text-[#9a4a06]" lang={lang}>
                                    {t('card.englishOnly')}
                                </p>
                            )}
                            <p className="text-sm leading-relaxed" lang={englishFallback ? 'en' : lang}>
                                {description ?? t('card.noDescription')}
                            </p>
                        </GameWell>
                    </div>

                    {wikiUrl && (
                        <a
                            href={wikiUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-1.5 self-start rounded-lg px-1 text-sm font-bold text-[#0b4f8a] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/60"
                        >
                            <GameIcon name="book" size={22} />
                            {t('card.readMore')}
                        </a>
                    )}
                    <p className="px-1 text-[11px] text-[#4a4f68]">{t('card.textCredit')}</p>
                </>
            )}
        </GamePanel>
    );
}
