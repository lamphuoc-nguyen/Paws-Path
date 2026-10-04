import { useEffect, useState } from 'react';
import { Check, Shuffle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import Modal from '../ui/Modal';
import GameButton from '../HUD/skin/GameButton';
import SkinFrame from '../HUD/skin/SkinFrame';
import { playUiSound } from '../../utils/uiSound';
import {
    AVATAR_STYLES,
    avatarCredit,
    avatarPreviewUri,
    avatarUri,
    makeAvatarCode,
    parseAvatarCode,
    preloadAvatarStyles,
    randomSeed,
    useAvatarStylesVersion,
} from '../../utils/avatar';
import type { AvatarStyleId } from '../../utils/avatar';

const CANDIDATES = 12;

type Props = {
    /** Saved avatar code, or null for the default look. */
    current: string | null;
    /** Seed of the default avatar (the player's name), for the preview when nothing is saved. */
    fallbackSeed: string;
    onSave: (code: string | null) => Promise<unknown>;
    onClose: () => void;
};

const freshSeeds = (keep?: string) => {
    const seeds = Array.from({ length: CANDIDATES }, randomSeed);
    if (keep) seeds[0] = keep;
    return seeds;
};

/**
 * Pick a DiceBear avatar: choose a style, then one of 12 random faces (shuffle for more).
 * Avatars are drawn in the browser; only "style:seed" is saved. No photo uploads, by design.
 */
export default function AvatarPicker({ current, fallbackSeed, onSave, onClose }: Props) {
    const { t } = useTranslation('avatar');
    const saved = parseAvatarCode(current);
    const [style, setStyle] = useState<AvatarStyleId>(saved?.style ?? 'adventurer');
    const [seeds, setSeeds] = useState<string[]>(() => freshSeeds(saved?.seed));
    const [seed, setSeed] = useState<string>(saved?.seed ?? seeds[0]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(false);
    // Style artwork loads on demand: fetch every style for the picker and redraw as each arrives.
    useAvatarStylesVersion();
    useEffect(() => preloadAvatarStyles(), []);

    const chosen = makeAvatarCode(style, seed);
    const credit = avatarCredit(style);
    const styleName = (id: AvatarStyleId) => t(`styles.${id}`);

    const shuffle = () => {
        playUiSound('switch');
        const next = freshSeeds();
        setSeeds(next);
        setSeed(next[0]);
    };

    const save = async (code: string | null) => {
        setSaving(true);
        setError(false);
        try {
            await onSave(code);
            playUiSound('click');
            onClose();
        } catch {
            setError(true);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal open onClose={onClose} title={t('title')} size="lg" tone="game">
            <div className="flex flex-col gap-4 text-[#2b2f45]">
                {/* Preview */}
                <div className="flex items-center gap-4">
                    <SkinFrame skin="portrait" className="h-24 w-24 shrink-0 overflow-hidden bg-[#2b2f45]">
                        <img src={avatarPreviewUri(style, seed)} alt={t('previewAlt', { style: styleName(style) })} className="h-full w-full" />
                    </SkinFrame>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm">{t('subtitle')}</p>
                        <p className="mt-1 text-xs text-[#4a4f68]">{t('privacy')}</p>
                    </div>
                </div>

                {/* Style */}
                <fieldset>
                    <legend className="mb-1.5 text-xs font-extrabold uppercase tracking-wide">{t('styleHeading')}</legend>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                        {AVATAR_STYLES.map(({ id }) => {
                            const active = id === style;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                        playUiSound('click');
                                        setStyle(id);
                                    }}
                                    className={`flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11px] font-bold leading-tight transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700 ${
                                        active ? 'bg-[#1f9d55] text-white' : 'bg-white hover:bg-[#e6e8f0]'
                                    }`}
                                >
                                    <img src={avatarPreviewUri(id, seed)} alt="" aria-hidden="true" className="h-12 w-12 rounded-lg" />
                                    {styleName(id)}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>

                {/* Faces */}
                <fieldset>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                        <legend className="text-xs font-extrabold uppercase tracking-wide">{t('faceHeading')}</legend>
                        <GameButton size="sm" color="blue" icon={<Shuffle className="h-4 w-4" aria-hidden="true" />} onClick={shuffle}>
                            {t('shuffle')}
                        </GameButton>
                    </div>
                    <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {seeds.map((s, i) => {
                            const active = s === seed;
                            return (
                                <button
                                    key={s}
                                    type="button"
                                    aria-pressed={active}
                                    aria-label={t('faceAria', { n: i + 1 })}
                                    onClick={() => {
                                        playUiSound('click');
                                        setSeed(s);
                                    }}
                                    className={`relative rounded-xl p-1 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700 ${
                                        active ? 'bg-[#1f9d55]' : 'bg-white hover:bg-[#e6e8f0]'
                                    }`}
                                >
                                    <img src={avatarPreviewUri(style, s)} alt="" aria-hidden="true" className="aspect-square w-full rounded-lg" />
                                    {active && (
                                        <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#1f9d55] text-white ring-2 ring-white">
                                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </fieldset>

                {error && (
                    <p role="alert" className="text-sm font-bold text-[#b91c1c]">
                        {t('error')}
                    </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                        type="button"
                        disabled={saving || current === null}
                        onClick={() => void save(null)}
                        className="flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#0b4f8a] hover:underline disabled:opacity-40 disabled:hover:no-underline"
                    >
                        <img src={avatarUri(null, fallbackSeed)} alt="" aria-hidden="true" className="h-7 w-7 rounded-md" />
                        {t('useDefault')}
                    </button>
                    <GameButton color="green" loading={saving} disabled={saving || chosen === current} onClick={() => void save(chosen)}>
                        {t('save')}
                    </GameButton>
                </div>

                <p className="text-[11px] leading-snug text-[#4a4f68]">
                    {credit.source ? (
                        <a href={credit.source} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                            {t('credit', { title: credit.title, creator: credit.creator, license: credit.license })}
                        </a>
                    ) : (
                        t('credit', { title: credit.title, creator: credit.creator, license: credit.license })
                    )}
                </p>
            </div>
        </Modal>
    );
}
