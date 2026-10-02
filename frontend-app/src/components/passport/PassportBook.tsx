import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import Modal from "../ui/Modal";
import GameButton from "../HUD/skin/GameButton";
import { GameWell } from "../HUD/skin/GamePanel";
import { skinStyle } from "../HUD/skin/SkinFrame";
import { buttonPiece } from "../HUD/skin/uiSkin";
import { localized } from "../../services/landmarkApi";
import { playSfx } from "../../utils/uiSound";
import type { LandmarkSummary } from "../../services/landmarkApi";
import type { PassportStamp } from "../../services/passportApi";
import { COUNTRY_REGION, REGIONS } from "./countryRegions";
import type { Region } from "./countryRegions";

type Props = {
    open: boolean;
    onClose: () => void;
    landmarks: LandmarkSummary[];
    stamps: Map<string, PassportStamp>;
    stampXp: number;
    loading: boolean;
    error: boolean;
    onRetry: () => void;
    fogEnabled: boolean;
    onFogChange: (on: boolean) => void;
    /** A stamped landmark: open its card. */
    onOpenLandmark: (landmark: LandmarkSummary) => void;
    /** Not stamped yet: fly to the country so the player finds the marker themselves. */
    onFlyTo: (landmark: LandmarkSummary) => void;
};

type Filter = Region | "all";

/** Small tilt per stamp so the page looks hand-stamped (stable per landmark). */
function tilt(id: string): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
    return (Math.abs(h) % 15) - 7;
}

export default function PassportBook({
    open,
    onClose,
    landmarks,
    stamps,
    stampXp,
    loading,
    error,
    onRetry,
    fogEnabled,
    onFogChange,
    onOpenLandmark,
    onFlyTo,
}: Props) {
    const { t, i18n } = useTranslation("passport");
    const lang = i18n.language;
    const [filter, setFilter] = useState<Filter>("all");

    const dateFmt = useMemo(() => new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" }), [lang]);

    const sorted = useMemo(() => {
        const collator = new Intl.Collator(lang);
        return [...landmarks].sort((a, b) =>
            collator.compare(localized(lang, a.countryNameVi, a.countryNameEn), localized(lang, b.countryNameVi, b.countryNameEn))
        );
    }, [landmarks, lang]);

    const counts = useMemo(() => {
        const c: Record<Filter, { count: number; total: number }> = {
            all: { count: 0, total: 0 },
            asia: { count: 0, total: 0 },
            europe: { count: 0, total: 0 },
            africa: { count: 0, total: 0 },
            americas: { count: 0, total: 0 },
            oceania: { count: 0, total: 0 },
        };
        for (const l of landmarks) {
            const stamped = stamps.has(l.id) ? 1 : 0;
            const region = COUNTRY_REGION[l.countryIso2];
            c.all.total++;
            c.all.count += stamped;
            if (region) {
                c[region].total++;
                c[region].count += stamped;
            }
        }
        return c;
    }, [landmarks, stamps]);

    const visible = filter === "all" ? sorted : sorted.filter((l) => COUNTRY_REGION[l.countryIso2] === filter);
    const percent = counts.all.total ? Math.round((counts.all.count / counts.all.total) * 100) : 0;

    return (
        <Modal open={open} onClose={onClose} title={t("title")} size="lg" tone="game">
            <div className="flex flex-col gap-3">
                <p className="text-sm text-[#3b3f58]">{t("subtitle", { xp: stampXp })}</p>

                <GameWell className="flex flex-col gap-2 px-3 py-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-[#2b2f45]">{t("summary", { count: counts.all.count, total: counts.all.total })}</p>
                        <label className="flex min-h-[40px] cursor-pointer items-center gap-2 text-sm font-bold text-[#2b2f45]">
                            <input
                                type="checkbox"
                                checked={fogEnabled}
                                onChange={(e) => {
                                    playSfx(e.target.checked ? "toggleOn" : "toggleOff", 0.4);
                                    onFogChange(e.target.checked);
                                }}
                                aria-describedby="passport-fog-hint"
                                className="h-5 w-5 accent-[#0b4f8a]"
                            />
                            {t("fog")}
                        </label>
                    </div>
                    <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={counts.all.total}
                        aria-valuenow={counts.all.count}
                        aria-label={t("summary", { count: counts.all.count, total: counts.all.total })}
                        className="h-3 overflow-hidden rounded-full bg-[#d4d7e2]"
                    >
                        <div className="h-full rounded-full bg-gradient-to-r from-[#f5b301] to-[#b91c1c] transition-[width] duration-700" style={{ width: `${percent}%` }} />
                    </div>
                    <p id="passport-fog-hint" className="text-xs text-[#4a4f68]">
                        {t("fogHint")}
                    </p>
                </GameWell>

                <div role="group" aria-label={t("regionsLabel")} className="flex flex-wrap gap-1.5">
                    {(["all", ...REGIONS] as Filter[]).map((r) => {
                        const active = filter === r;
                        return (
                            <button
                                key={r}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setFilter(r)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 px-3 text-xs font-extrabold text-[#2b2f45] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/60"
                                style={skinStyle(buttonPiece(active ? "yellow" : "grey", "rectangle", active ? "depth_gloss" : "border"))}
                            >
                                {t(`regions.${r}`)}
                                <span className="tabular-nums text-[#4a4f68]">{t("regionCount", counts[r])}</span>
                            </button>
                        );
                    })}
                </div>

                {loading && stamps.size === 0 && (
                    <p role="status" className="text-xs font-semibold text-[#3b3f58]">
                        {t("loading")}
                    </p>
                )}
                {error && (
                    <div role="alert" className="flex items-center gap-3">
                        <p className="text-sm font-bold text-[#b91c1c]">{t("error")}</p>
                        <GameButton size="sm" color="blue" onClick={onRetry}>
                            {t("retry", { ns: "common" })}
                        </GameButton>
                    </div>
                )}

                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                    {visible.map((l) => {
                        const stamp = stamps.get(l.id);
                        const country = localized(lang, l.countryNameVi, l.countryNameEn);
                        const name = localized(lang, l.nameVi, l.nameEn);
                        if (stamp) {
                            const date = dateFmt.format(new Date(stamp.stampedAt));
                            return (
                                <li key={l.id}>
                                    <button
                                        type="button"
                                        onClick={() => onOpenLandmark(l)}
                                        aria-label={t("openLandmark", { name, country, date })}
                                        className="group flex h-full w-full flex-col items-center gap-1 rounded-xl p-2 text-center transition hover:bg-[#fff1e6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/60"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-double border-[#b91c1c] bg-[#fff5f5] text-xl font-black tracking-wider text-[#b91c1c] shadow-[inset_0_0_0_3px_#fff5f5,inset_0_0_0_5px_rgba(185,28,28,0.5)] transition group-hover:scale-105"
                                            style={{ transform: `rotate(${tilt(l.id)}deg)` }}
                                        >
                                            {l.countryIso2}
                                        </span>
                                        <span className="line-clamp-2 text-xs font-extrabold leading-tight text-[#2b2f45]">{name}</span>
                                        <span className="text-[11px] leading-tight text-[#4a4f68]">{country}</span>
                                        <span className="text-[10px] font-bold uppercase tracking-wide text-[#b91c1c]">{t("stampedOn", { date })}</span>
                                    </button>
                                </li>
                            );
                        }
                        return (
                            <li key={l.id}>
                                <button
                                    type="button"
                                    onClick={() => onFlyTo(l)}
                                    aria-label={t("flyTo", { country })}
                                    className="flex h-full w-full flex-col items-center gap-1 rounded-xl p-2 text-center transition hover:bg-[#eef0f6] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0b2545]/60"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-[#9aa0b5] bg-[#eef0f6] font-game text-xl text-[#9aa0b5]"
                                    >
                                        ?
                                    </span>
                                    <span className="text-xs font-extrabold leading-tight text-[#2b2f45]">{country}</span>
                                    <span className="text-[11px] italic leading-tight text-[#4a4f68]">{t("notVisited")}</span>
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </Modal>
    );
}
