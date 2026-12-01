import { useTranslation } from "react-i18next";

import type { PetCode } from "../../../services/shopApi";
import type { StickerAlbum as Album } from "../../../services/stickerApi";
import { useGamePrefs } from "../../../utils/gamePrefs";
import { playSfx } from "../../../utils/uiSound";
import PawsCompanion from "../../companion/PawsCompanion";
import "./lobbyWidgets.css";

function prefersReducedMotion(): boolean {
    return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Floating grassy wildflower cloud-turf island that Paws rests on over the 3D ocean. */
function MeadowCloudPerch() {
    return (
        <svg
            viewBox="0 0 132 46"
            className="pointer-events-none absolute bottom-0.5 left-1/2 z-0 h-11 w-[132px] -translate-x-1/2 drop-shadow-[0_6px_12px_rgba(5,20,48,0.45)]"
            aria-hidden="true"
        >
            {/* Soft floating sky-cloud cushion under the turf */}
            <path
                d="M24 34 C12 34 10 22 22 20 C26 12 42 12 48 18 C58 10 78 10 86 18 C96 13 110 16 110 24 C120 26 118 36 106 36 Z"
                fill="#ffffff"
                opacity=".92"
            />
            {/* Lush sunlit meadow turf dome */}
            <ellipse cx="66" cy="22" rx="44" ry="12" fill="#22c55e" stroke="#15803d" strokeWidth="1.8" />
            <ellipse cx="66" cy="19.5" rx="37" ry="8" fill="#4ade80" />
            {/* Soft shadow under Paws */}
            <ellipse cx="66" cy="19.5" rx="22" ry="4.8" fill="#15803d" opacity=".32" />
            {/* Swaying tiny wildflowers */}
            <g className="cm-flower">
                <path d="M29 22 Q27 14 25 11" stroke="#15803d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                <circle cx="25" cy="10" r="3" fill="#fef08a" stroke="#d97706" strokeWidth=".9" />
            </g>
            <g className="cm-flower" style={{ animationDelay: "1.1s" }}>
                <path d="M103 21 Q105 13 107 10" stroke="#15803d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                <circle cx="107" cy="9.5" r="2.8" fill="#f9a8d4" stroke="#db2777" strokeWidth=".9" />
            </g>
            <circle cx="38" cy="24" r="1.8" fill="#fffbeb" />
            <circle cx="94" cy="24" r="1.8" fill="#fde047" />
        </svg>
    );
}

/** Tiny golden butterfly fluttering playfully beside Paws. */
function MeadowButterfly() {
    return (
        <svg
            width="20"
            height="18"
            viewBox="0 0 24 20"
            aria-hidden="true"
            className="cm-butterfly pointer-events-none absolute -right-1 top-2"
        >
            <path d="M12 10 C7 3 2 5 4 11 C5 14 9 13 12 10 Z" fill="#fde047" stroke="#b45309" strokeWidth="1" />
            <path d="M12 10 C17 3 22 5 20 11 C19 14 15 13 12 10 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
            <circle cx="12" cy="10" r="1.5" fill="#78350f" />
        </svg>
    );
}

/** Gently oscillating brass-and-coral compass rose for the translucent whisper ribbon. */
function WhisperCompassIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="shrink-0" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" fill="#0d264c" stroke="#fde68a" strokeWidth="1.6" />
            <g className="cm-compass">
                <polygon points="12,4.2 14.4,12 12,13.6 9.6,12" fill="#f43f5e" />
                <polygon points="12,19.8 14.4,12 12,10.4 9.6,12" fill="#fef3c7" />
            </g>
            <circle cx="12" cy="12" r="1.6" fill="#fbbf24" />
        </svg>
    );
}

/**
 * Cozy Companion Meadow Perch + Tactile Stitched Hardcover Sticker Scrapbook
 * (replaces the floating puppy + blocky rectangular yellow Album button).
 */
export function CompanionMeadowDock({
    album,
    petAccessory,
    onOpenAlbum,
}: {
    album: Album;
    petAccessory?: PetCode | null;
    onOpenAlbum: () => void;
}) {
    const { t } = useTranslation("game");
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    return (
        <div
            className={`pointer-events-auto flex flex-wrap items-end justify-center gap-4 ${motion ? "gp-motion" : ""}`}
        >
            {/* Paws resting on a floating wildflower cloud-turf perch */}
            <div className="relative flex flex-col items-center">
                <MeadowButterfly />
                <div className="relative z-10">
                    <PawsCompanion companion={album.companion} accessory={petAccessory} size={90} />
                </div>
                <MeadowCloudPerch />
            </div>

            {/* Tactile Stitched Hardcover Sticker Scrapbook with Peeking Die-Cut Stickers */}
            <button
                type="button"
                onClick={() => {
                    playSfx("bookOpen");
                    onOpenAlbum();
                }}
                data-track="lobby.album"
                aria-label={t("lobby.album", { earned: album.earned, total: album.total })}
                className="sb-book mb-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
            >
                {/* Peeking die-cut Star & Lotus stickers sticking out the top of the scrapbook */}
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="sb-peek-sticker sb-peek-sticker-1 pointer-events-none absolute -top-3.5 right-10 -rotate-12 drop-shadow-sm"
                >
                    <circle cx="12" cy="12" r="10.5" fill="#ffffff" />
                    <path
                        d="M12 4.5 L14.2 9.4 L19.5 10 L15.5 13.6 L16.6 18.8 L12 16.2 L7.4 18.8 L8.5 13.6 L4.5 10 L9.8 9.4 Z"
                        fill="#fbbf24"
                        stroke="#b45309"
                        strokeWidth="1"
                    />
                </svg>
                <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    className="sb-peek-sticker sb-peek-sticker-2 pointer-events-none absolute -top-3 right-3 rotate-12 drop-shadow-sm"
                >
                    <circle cx="12" cy="12" r="10" fill="#ffffff" />
                    <path d="M5 17 L11 7 L14.5 12.5 L16.5 9.5 L20 17 Z" fill="#10b981" stroke="#065f46" strokeWidth="1" strokeLinejoin="round" />
                </svg>

                {/* Scrapbook Cover Content */}
                <div className="flex flex-col items-start text-left">
                    <span className="font-display text-sm font-black uppercase leading-none tracking-wide text-[#451a03]">
                        {t("lobby.albumTitle")}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#fef3c7] px-2 py-0.5 text-xs font-black tabular-nums text-[#9a3412] ring-1 ring-[#f59e0b]/60">
                        <span aria-hidden="true">★</span>
                        {album.earned} / {album.total}
                    </span>
                </div>
            </button>
        </div>
    );
}

/** Translucent Sky-Compass Whisper Ribbon over the 3D ocean (replaces clunky white hint box). */
export function CompassWhisperHint({ text }: { text: string }) {
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !prefersReducedMotion();

    return (
        <div
            className={`cm-whisper pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-extrabold tracking-wide text-[#fffbeb] max-md:hidden ${
                motion ? "gp-motion" : ""
            }`}
        >
            <WhisperCompassIcon />
            <span>{text}</span>
        </div>
    );
}
