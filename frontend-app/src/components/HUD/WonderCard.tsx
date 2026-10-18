import { Mountain, Move, RotateCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useDraggablePanel } from '../../hooks/useDraggablePanel';
import { localized } from '../../services/landmarkApi';
import type { Wonder } from '../../services/wondersApi';
import GameButton from './skin/GameButton';
import GameIcon from './skin/GameIcon';
import GameIconButton from './skin/GameIconButton';
import GamePanel, { GameWell } from './skin/GamePanel';
import SkinFrame from './skin/SkinFrame';

type Props = {
    wonder: Wonder;
    /** XP just earned by discovering it (shows the celebration banner). */
    justFoundXp: number | null;
    in3D: boolean;
    orbiting: boolean;
    onClose: () => void;
    onView3D: () => void;
    onExit3D: () => void;
    onResumeOrbit: () => void;
    /** Opens the lesson about this kind of place, when there is one. */
    onLearn?: () => void;
};

/** Fact card for a found hidden wonder (same placement as the landmark card). */
export default function WonderCard({ wonder, justFoundXp, in3D, orbiting, onClose, onView3D, onExit3D, onResumeOrbit, onLearn }: Props) {
    const { t: tLearn } = useTranslation('learn');
    const { t, i18n } = useTranslation('wonders');
    const { t: tMap } = useTranslation('mapui');
    const { ref: panelRef, style: dragStyle, handleProps: dragHandle } = useDraggablePanel<HTMLElement>('pawpaths_place_card_offset');
    const lang = i18n.language;
    const name = localized(lang, wonder.nameVi, wonder.nameEn);
    const fact = localized(lang, wonder.factVi, wonder.factEn);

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
            headerColor={wonder.kind === 'ANCIENT' ? 'blue' : 'green'}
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
            {justFoundXp !== null && (
                <p role="status" className="motion-safe:animate-pop-in flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#fde047] to-[#f59e0b] px-3 py-1.5 text-center text-sm font-black text-[#4a2c00]">
                    <GameIcon name="star" size={22} className="motion-safe:animate-twinkle" />
                    {t('card.found')} {justFoundXp > 0 && <span className="whitespace-nowrap">+{justFoundXp} XP</span>}
                </p>
            )}

            {wonder.imageUrl && (
                <figure>
                    <SkinFrame skin="portrait" className="h-44 w-full overflow-hidden bg-[#2b2f45]">
                        <img src={wonder.imageUrl} alt={name} className="h-full w-full object-cover" loading="lazy" />
                    </SkinFrame>
                    {wonder.imageLicense && (
                        <figcaption className="mt-0.5 px-1 text-[11px] leading-snug text-[#4a4f68]">
                            <a href={wonder.imagePageUrl ?? undefined} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                                {wonder.imageArtist
                                    ? t('card.photoCredit', { artist: wonder.imageArtist, license: wonder.imageLicense })
                                    : t('card.photoCreditNoArtist', { license: wonder.imageLicense })}
                            </a>
                        </figcaption>
                    )}
                </figure>
            )}

            <p className="px-1 text-[11px] font-black uppercase tracking-widest text-[#4a4f68]">{t(`kind.${wonder.kind}`)}</p>

            <div className="flex flex-wrap gap-2">
                {in3D ? (
                    <>
                        <GameButton size="sm" color="grey" icon={<Mountain className="h-4 w-4" aria-hidden="true" />} onClick={onExit3D} className="flex-1">
                            {t('card.exit3d')}
                        </GameButton>
                        {!orbiting && (
                            <GameButton size="sm" color="blue" icon={<RotateCw className="h-4 w-4" aria-hidden="true" />} onClick={onResumeOrbit} aria-label={t('card.orbit')} title={t('card.orbit')}>
                                <span className="sr-only">{t('card.orbit')}</span>
                            </GameButton>
                        )}
                    </>
                ) : (
                    <GameButton size="md" color="green" icon={<Mountain className="h-5 w-5" aria-hidden="true" />} onClick={onView3D} className="flex-1">
                        {t('card.view3d')}
                    </GameButton>
                )}
            </div>

            <GameWell className="px-2 py-1.5">
                <p className="text-sm leading-relaxed">{fact}</p>
            </GameWell>
            {onLearn && (
                <GameButton size="sm" color="yellow" icon={<GameIcon name="book" size={20} />} onClick={onLearn} className="w-full !normal-case !tracking-normal">
                    {tLearn('wonderLink')}
                </GameButton>
            )}
            {wonder.foundAt && (
                <p className="px-1 text-xs text-[#4a4f68]">
                    {t('card.foundOn', { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(wonder.foundAt)) })}
                </p>
            )}
        </GamePanel>
    );
}
