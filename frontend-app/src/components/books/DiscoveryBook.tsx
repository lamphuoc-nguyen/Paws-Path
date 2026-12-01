import { useEffect, useMemo, useState } from "react";
import {
    BookOpen,
    Calendar,
    CheckCircle2,
    ChevronLeft,
    Compass,
    Lock,
    MapPin,
    Mountain,
    Radar,
    Sparkles,
    X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { booksApi } from "../../services/booksApi";
import type { DiscoveryBookData, DiscoveryFind, DiscoveryPlace, DiscoveryType } from "../../services/booksApi";
import { localized } from "../../services/landmarkApi";
import type { Wonder } from "../../services/wondersApi";
import { playSfx } from "../../utils/uiSound";
import Modal from "../ui/Modal";
import {
    DiscoveryFolioFrame,
    DiscoveryTabGlyph,
    MysterySlotEmblem,
    MysteryWonderPlate,
    OrnatePageDivider,
} from "./discovery/DiscoveryAtlasArt";
import type { DiscoveryTabKey } from "./discovery/DiscoveryAtlasArt";
import "./discovery/discoveryAtlas.css";

type Tab = DiscoveryTabKey;

/** Soil layers: discovery id → geology i18n key + artwork (see GeologicalStratification). */
const LAYERS: { id: string; key: string; image: string }[] = [
    { id: "Topsoil Horizon (A)", key: "topsoil", image: "/images/geology/topsoil.png" },
    { id: "Subsoil Horizon (B)", key: "subsoil", image: "/images/geology/subsoil.png" },
    { id: "Parent Material (C)", key: "parent", image: "/images/geology/parent-material.png" },
    { id: "Bedrock (R)", key: "bedrock", image: "/images/geology/bedrock.png" },
];

const FALLBACK_ICON = "/book-ui-pack/Sprites/UI_TravelBook_IconStar01e.png";

/** Some catalog icons are relative ("icons/x.png") and don't exist: fall back to a placeholder. */
function iconOf(url: string | null): string {
    return url && url.startsWith("/") ? url : FALLBACK_ICON;
}

/** Area filter for plants, animals and minerals: Vietnam, Asia's sub-regions and Europe. */
type Area = "ALL" | "VN" | "SEA" | "EAS" | "SAS" | "CWA" | "EU";
const AREAS: Area[] = ["ALL", "VN", "SEA", "EAS", "SAS", "CWA", "EU"];
const AREA_TABS = new Set<Tab>(["FLORA", "FAUNA", "MINERAL"]);
/** Asian countries outside Southeast Asia, by sub-region (any other Asian country counts as Southeast Asia). */
const ASIA_AREA: Record<string, Area> = {
    CN: "EAS", JP: "EAS", KR: "EAS", MN: "EAS",
    IN: "SAS", PK: "SAS", BD: "SAS", LK: "SAS", NP: "SAS",
    KZ: "CWA", IR: "CWA", SA: "CWA",
};

function areaOf(p: DiscoveryPlace): Area {
    if (p.countryIso2 === "VN") return "VN";
    if (p.continent === "EU") return "EU";
    return ASIA_AREA[p.countryIso2 ?? ""] ?? "SEA";
}

function inArea(item: Item, area: Area): boolean {
    return area === "ALL" || item.foundIn.some((p) => areaOf(p) === area);
}

type Item = {
    id: string;
    name: string;
    image: string;
    description: string | null;
    foundIn: DiscoveryPlace[];
    finds: DiscoveryFind[];
    /** Set for the Wonders tab. */
    wonder?: Wonder;
};

type Props = {
    open: boolean;
    onClose: () => void;
    wonders: Wonder[];
    trackedCode: string | null;
    onTrack: (code: string | null) => void;
    /** Fly to a found wonder and show it in 3D. */
    onVisit: (w: Wonder) => void;
};

type FolioViewProps = {
    onClose: () => void;
    wonders: Wonder[];
    data: DiscoveryBookData | null;
    error: boolean;
    trackedCode: string | null;
    onTrack: (code: string | null) => void;
    onVisit: (w: Wonder) => void;
    initialTab?: Tab;
    initialSelectedId?: string | null;
};

/**
 * Inner Naturalist's Illustrated Field Atlas spread (exported cleanly for standalone previews).
 */
export function DiscoveryBookFolio({
    onClose,
    wonders,
    data,
    error,
    trackedCode,
    onTrack,
    onVisit,
    initialTab = "WONDER",
    initialSelectedId = null,
}: FolioViewProps) {
    const { t, i18n } = useTranslation("books");
    const { t: tCommon } = useTranslation("common");
    const { t: tGeo } = useTranslation("geology");
    const [tab, setTab] = useState<Tab>(initialTab);
    const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
    const [showRight, setShowRight] = useState(false);
    const [area, setArea] = useState<Area>("ALL");

    const itemsByTab = useMemo(() => {
        const map: Record<Tab, Item[]> = { WONDER: [], FLORA: [], FAUNA: [], MINERAL: [], LAYER: [] };
        const lang = i18n.language;
        for (const w of wonders) {
            map.WONDER.push({
                id: w.code,
                name: localized(lang, w.nameVi, w.nameEn),
                image: w.imageUrl ?? FALLBACK_ICON,
                description: localized(lang, w.factVi, w.factEn),
                foundIn: [],
                finds: w.foundAt ? [{ provinceSlug: "", provinceName: "", discoveredAt: w.foundAt }] : [],
                wonder: w,
            });
        }
        if (!data) return map;
        for (const e of data.entries) {
            map[e.type as DiscoveryType]?.push({
                id: e.id,
                name: localized(lang, e.nameVi, e.name),
                image: iconOf(e.iconUrl),
                description: e.description ? localized(lang, e.descriptionVi, e.description) : e.descriptionVi,
                foundIn: e.foundIn,
                finds: e.discoveries,
            });
        }
        for (const layer of LAYERS) {
            map.LAYER.push({
                id: layer.id,
                name: tGeo(`layers.${layer.key}.name`),
                image: layer.image,
                description: tGeo(`layers.${layer.key}.description`),
                foundIn: [],
                finds: data.layers.find((l) => l.id === layer.id)?.discoveries ?? [],
            });
        }
        return map;
    }, [data, tGeo, wonders, i18n.language]);

    const hasAreas = AREA_TABS.has(tab);
    const items = hasAreas ? itemsByTab[tab].filter((x) => inArea(x, area)) : itemsByTab[tab];
    const selected = items.find((x) => x.id === selectedId) ?? items[0] ?? null;
    const total = Object.values(itemsByTab).reduce((n, list) => n + list.length, 0);
    const found = Object.values(itemsByTab).reduce((n, list) => n + list.filter((x) => x.finds.length > 0).length, 0);
    const overallPct = total > 0 ? Math.min(100, Math.round((found / total) * 100)) : 0;

    const dateFmt = useMemo(
        () => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short", year: "numeric" }),
        [i18n.language],
    );
    const countryNames = useMemo(() => {
        try {
            return new Intl.DisplayNames([i18n.language], { type: "region" });
        } catch {
            return null;
        }
    }, [i18n.language]);

    const tabs = (["WONDER", "FLORA", "FAUNA", "MINERAL", "LAYER"] as Tab[]).map((key) => ({
        key,
        label: t(`discovery.tabs.${key}`),
        found: itemsByTab[key].filter((x) => x.finds.length > 0).length,
        total: itemsByTab[key].length,
    }));

    const isFound = !!selected && selected.finds.length > 0;
    const foundSlugs = new Set(selected?.finds.map((f) => f.provinceSlug));
    const placesByCountry = new Map<string, DiscoveryPlace[]>();
    for (const p of selected?.foundIn ?? []) {
        const key = p.countryIso2 ?? "";
        placesByCountry.set(key, [...(placesByCountry.get(key) ?? []), p]);
    }

    const leftLabel = t(`discovery.tabs.${tab}`);
    const rightLabel = selected ? (isFound ? selected.name : t("discovery.unknown")) : t("discovery.title");

    return (
        <div className="db-root w-full">
            <div className="db-folio">
                <DiscoveryFolioFrame />

                {/* ── Folio Header ─────────────────────────────────────────── */}
                <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="db-nameplate">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/10">
                            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </span>
                        <h2 className="font-display text-[17px] font-black uppercase tracking-wide leading-tight">
                            {t("discovery.title")}
                        </h2>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {data && total > 0 && (
                            <div className="db-counter-pill">
                                <Compass className="h-4 w-4 shrink-0 text-[var(--db-accent-ink)]" aria-hidden="true" />
                                <span className="text-xs font-black tabular-nums">
                                    {found}/{total}
                                </span>
                                <span
                                    className="hidden h-2 w-16 overflow-hidden rounded-full bg-black/15 sm:inline-block"
                                    aria-hidden="true"
                                >
                                    <span
                                        className="block h-full rounded-full"
                                        style={{ width: `${overallPct}%`, background: "var(--db-progress-fill)" }}
                                    />
                                </span>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                playSfx("bookClose", 0.4);
                                setShowRight(false);
                                onClose();
                            }}
                            aria-label={tCommon("close")}
                            className="db-close-btn cursor-pointer"
                        >
                            <X className="h-5 w-5 stroke-[2.75]" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                {/* ── Bookmark Category Ribbon Tabs ────────────────────────── */}
                <div
                    role="tablist"
                    aria-label={t("discovery.title")}
                    className="relative z-10 mb-2.5 grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:justify-center"
                >
                    {tabs.map((item) => {
                        const active = item.key === tab;
                        return (
                            <button
                                key={item.key}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                data-active={active ? "true" : "false"}
                                onClick={() => {
                                    playSfx("pageTurn", 0.35);
                                    setTab(item.key);
                                    setSelectedId(null);
                                    setShowRight(false);
                                }}
                                className="db-tab cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
                            >
                                <DiscoveryTabGlyph tab={item.key} size={18} />
                                <span>{item.label}</span>
                                <span className="db-tab-count">
                                    {item.found}/{item.total}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* ── Loading / Error Status Banner ────────────────────────── */}
                {(!data || error) && (
                    <p
                        role={error ? "alert" : "status"}
                        className="relative z-10 mb-2 rounded-full bg-black/30 px-3 py-1 text-center text-xs font-extrabold text-[#fef08a]"
                    >
                        {error ? t("discovery.error") : t("discovery.loading")}
                    </p>
                )}

                {/* ── Open Two-Page Parchment Spread ───────────────────────── */}
                <div className="db-spread relative z-10">
                    {/* Left Page: Area Filter + Specimen Grid */}
                    <section
                        aria-label={leftLabel}
                        className={`db-page-left db-scroll min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-4 ${
                            showRight ? "hidden sm:block" : ""
                        }`}
                    >
                        {hasAreas && (
                            <div
                                role="group"
                                aria-label={t("discovery.areaFilter")}
                                className="mb-3 flex flex-wrap gap-1.5"
                            >
                                {AREAS.map((a) => {
                                    const list = itemsByTab[tab].filter((x) => inArea(x, a));
                                    return (
                                        <button
                                            key={a}
                                            type="button"
                                            aria-pressed={area === a}
                                            onClick={() => {
                                                playSfx("pageTurn", 0.3);
                                                setArea(a);
                                                setSelectedId(null);
                                            }}
                                            className="db-area-pill cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                                        >
                                            <span>{t(`discovery.areas.${a}`)}</span>
                                            <span className="tabular-nums opacity-75">
                                                {list.filter((x) => x.finds.length > 0).length}/{list.length}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                            {items.map((item) => {
                                const got = item.finds.length > 0;
                                const isSel = item.id === selected?.id;
                                const isTracked = !!item.wonder && item.id === trackedCode;
                                return (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                playSfx("pageTurn", 0.3);
                                                setSelectedId(item.id);
                                                setShowRight(true);
                                            }}
                                            aria-pressed={isSel}
                                            aria-label={got ? item.name : t("discovery.unknownSlot")}
                                            data-found={got ? "true" : "false"}
                                            data-selected={isSel ? "true" : "false"}
                                            className="db-slot cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                                        >
                                            {item.wonder ? (
                                                got ? (
                                                    <>
                                                        <img
                                                            src={item.image}
                                                            alt=""
                                                            aria-hidden="true"
                                                            className="h-full w-full object-cover"
                                                        />
                                                        <span
                                                            aria-hidden="true"
                                                            className="pointer-events-none absolute inset-0 rounded-[11px] ring-2 ring-inset ring-amber-300/65"
                                                        />
                                                    </>
                                                ) : (
                                                    <MysterySlotEmblem />
                                                )
                                            ) : (
                                                <img
                                                    src={item.image}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className={`h-full max-h-14 w-full object-contain p-2 ${
                                                        got
                                                            ? "drop-shadow-[0_3px_4px_rgba(48,24,4,0.28)]"
                                                            : "opacity-35 [filter:brightness(0)]"
                                                    }`}
                                                />
                                            )}

                                            {isTracked && (
                                                <span
                                                    aria-hidden="true"
                                                    className="db-radar-badge absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#78350f] bg-[#facc15] text-[#3c1e04]"
                                                >
                                                    <Radar className="h-3 w-3" />
                                                </span>
                                            )}

                                            {isSel && (
                                                <>
                                                    <span aria-hidden="true" className="db-bracket db-bracket-tl" />
                                                    <span aria-hidden="true" className="db-bracket db-bracket-tr" />
                                                    <span aria-hidden="true" className="db-bracket db-bracket-bl" />
                                                    <span aria-hidden="true" className="db-bracket db-bracket-br" />
                                                </>
                                            )}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    {/* Right Page: Field-Note Specimen or Wonder Dossier */}
                    <section
                        aria-label={rightLabel}
                        aria-live="polite"
                        className={`db-page-right db-scroll min-h-0 flex-1 flex-col overflow-y-auto p-3.5 sm:p-4 ${
                            showRight ? "flex" : "hidden sm:flex"
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setShowRight(false)}
                            className="mb-2 inline-flex min-h-[38px] cursor-pointer items-center gap-1 self-start rounded-full border border-[var(--db-card-border)] bg-white/75 px-3 text-xs font-black uppercase text-[var(--db-ink)] sm:hidden"
                        >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                            {t("discovery.back")}
                        </button>

                        {selected?.wonder ? (
                            <WonderPage
                                wonder={selected.wonder}
                                tracked={selected.id === trackedCode}
                                onTrack={(code) => {
                                    playSfx(code ? "toggleOn" : "toggleOff", 0.4);
                                    onTrack(code);
                                }}
                                onVisit={(w) => {
                                    setShowRight(false);
                                    onVisit(w);
                                }}
                                dateFmt={dateFmt}
                            />
                        ) : (
                            selected && (
                                <>
                                    <div
                                        className="db-hero-frame relative mb-2.5 flex h-36 items-center justify-center"
                                        style={{
                                            background:
                                                "radial-gradient(circle at 50% 50%, rgba(255,255,255,0.92), var(--db-socket-fill) 78%)",
                                        }}
                                    >
                                        <div
                                            aria-hidden="true"
                                            className="pointer-events-none absolute h-28 w-28 rounded-full border border-dashed border-[var(--db-rule)]/45"
                                        />
                                        <img
                                            src={selected.image}
                                            alt=""
                                            aria-hidden="true"
                                            className={`relative z-10 h-24 w-24 object-contain ${
                                                isFound
                                                    ? "drop-shadow-[0_6px_10px_rgba(48,24,4,0.28)]"
                                                    : "opacity-35 [filter:brightness(0)]"
                                            }`}
                                        />
                                        {!isFound && (
                                            <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-full border border-[var(--db-brass-mid)] bg-[#351c08]/90 px-2.5 py-1 text-xs font-black uppercase tracking-wide text-[#fef08a] shadow-sm">
                                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                                {t("discovery.notFound")}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mb-1 flex items-center gap-2">
                                        <span className="db-kind-pill">
                                            <DiscoveryTabGlyph tab={tab} size={14} />
                                            {t(`discovery.kind.${tab}`)}
                                        </span>
                                    </div>

                                    <h3 className="font-display text-xl font-black leading-snug text-[var(--db-ink)]">
                                        {isFound ? selected.name : t("discovery.unknown")}
                                    </h3>

                                    <OrnatePageDivider />

                                    <div className="db-riddle-card">
                                        {isFound ? (
                                            <p className="text-sm font-medium leading-relaxed text-[var(--db-ink)]">
                                                {selected.description ?? t("discovery.noDescription")}
                                            </p>
                                        ) : (
                                            <p className="text-sm italic leading-relaxed text-[var(--db-ink-muted)]">
                                                {t("discovery.hint")}
                                            </p>
                                        )}
                                    </div>

                                    {selected.foundIn.length > 0 && (
                                        <div className="mt-3.5">
                                            <h4 className="mb-1.5 text-xs font-black uppercase tracking-widest text-[var(--db-ink-muted)]">
                                                {t("discovery.foundIn")}
                                            </h4>
                                            <div className="space-y-2">
                                                {[...placesByCountry].map(([iso, places]) => (
                                                    <div key={iso}>
                                                        {placesByCountry.size > 1 && iso && (
                                                            <p className="mb-1 text-xs font-black uppercase tracking-wide text-[var(--db-ink-muted)]">
                                                                {countryNames?.of(iso) ?? iso}
                                                            </p>
                                                        )}
                                                        <ul className="flex flex-wrap gap-1.5">
                                                            {places.map((p) => {
                                                                const hit = foundSlugs.has(p.slug);
                                                                return (
                                                                    <li
                                                                        key={p.slug}
                                                                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                                                                            hit
                                                                                ? "border-[var(--db-brass-mid)] bg-[var(--db-chip-active-bg)] text-[var(--db-chip-active-ink)]"
                                                                                : "border-[var(--db-card-border)] bg-[var(--db-chip-bg)] text-[var(--db-ink)]"
                                                                        }`}
                                                                    >
                                                                        <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                                                                        <span>{p.name}</span>
                                                                        {hit && (
                                                                            <span className="sr-only">
                                                                                {t("discovery.youFoundHere")}
                                                                            </span>
                                                                        )}
                                                                    </li>
                                                                );
                                                            })}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {isFound && (
                                        <div className="mt-3.5 rounded-xl border border-[var(--db-card-border)] bg-white/55 p-3">
                                            <h4 className="mb-1.5 text-xs font-black uppercase tracking-widest text-[var(--db-ink-muted)]">
                                                {t("discovery.yourFinds")}
                                            </h4>
                                            <ul className="space-y-1 text-xs">
                                                {selected.finds.map((f, i) => (
                                                    <li
                                                        key={`${f.provinceSlug}-${i}`}
                                                        className="flex items-center justify-between gap-2 text-[var(--db-ink)]"
                                                    >
                                                        <span className="font-extrabold">{f.provinceName}</span>
                                                        {f.discoveredAt && (
                                                            <span className="tabular-nums text-[var(--db-ink-muted)]">
                                                                {dateFmt.format(new Date(f.discoveredAt))}
                                                            </span>
                                                        )}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            )
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}

/**
 * Everything the player can discover (hidden wonders, plants, animals, minerals, soil layers) and
 * where they found it. Undiscovered wonders show their riddle and can be tracked with the radar.
 */
export default function DiscoveryBook({ open, onClose, wonders, trackedCode, onTrack, onVisit }: Props) {
    const { t } = useTranslation("books");
    const [data, setData] = useState<DiscoveryBookData | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        booksApi
            .discoveryBook()
            .then((d) => {
                if (cancelled) return;
                setData(d);
                setError(false);
            })
            .catch(() => !cancelled && setError(true));
        return () => {
            cancelled = true;
        };
    }, [open]);

    return (
        <Modal open={open} onClose={onClose} title={t("discovery.title")} size="xl" tone="bare">
            <DiscoveryBookFolio
                onClose={onClose}
                wonders={wonders}
                data={data}
                error={error}
                trackedCode={trackedCode}
                onTrack={onTrack}
                onVisit={onVisit}
            />
        </Modal>
    );
}

/** Right page for a hidden wonder: the riddle (and radar tracking) until found, then its facts. */
function WonderPage({
    wonder,
    tracked,
    onTrack,
    onVisit,
    dateFmt,
}: {
    wonder: Wonder;
    tracked: boolean;
    onTrack: (code: string | null) => void;
    onVisit: (w: Wonder) => void;
    dateFmt: Intl.DateTimeFormat;
}) {
    const { t, i18n } = useTranslation("books");
    const { t: tW } = useTranslation("wonders");
    const lang = i18n.language;
    const found = !!wonder.foundAt;
    const name = localized(lang, wonder.nameVi, wonder.nameEn);

    return (
        <div className="flex flex-1 flex-col">
            <div className="db-hero-frame relative mb-2.5 flex h-36 items-center justify-center">
                {found && wonder.imageUrl ? (
                    <>
                        <img src={wonder.imageUrl} alt={name} className="h-full w-full object-cover" />
                        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-950/85 px-3 py-1 text-xs font-black text-emerald-100 shadow-md backdrop-blur-xs">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            {tW("card.found")}
                        </span>
                    </>
                ) : (
                    <MysteryWonderPlate tracked={tracked} />
                )}
            </div>

            <div className="mb-1 flex items-center gap-2">
                <span className="db-kind-pill">
                    <DiscoveryTabGlyph tab="WONDER" size={14} />
                    {tW(`kind.${wonder.kind}`)}
                </span>
            </div>

            <h3 className="font-display text-lg font-black leading-snug text-[var(--db-ink)] sm:text-xl">
                {found ? name : t("discovery.unknown")}
            </h3>

            <OrnatePageDivider />

            {found ? (
                <>
                    <div className="db-riddle-card">
                        <p className="text-sm font-medium leading-relaxed text-[var(--db-ink)]">
                            {localized(lang, wonder.factVi, wonder.factEn)}
                        </p>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--db-ink-muted)]">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--db-card-border)] bg-white/65 px-2.5 py-1">
                            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {tW("card.foundOn", { date: dateFmt.format(new Date(wonder.foundAt!)) })}
                        </span>
                    </div>

                    {wonder.imageLicense && (
                        <p className="mt-1.5 text-xs leading-snug text-[var(--db-ink-muted)] opacity-85">
                            {wonder.imageArtist
                                ? tW("card.photoCredit", { artist: wonder.imageArtist, license: wonder.imageLicense })
                                : tW("card.photoCreditNoArtist", { license: wonder.imageLicense })}
                        </p>
                    )}

                    <div className="mt-auto flex justify-center pt-3">
                        <button
                            type="button"
                            onClick={() => onVisit(wonder)}
                            className="db-cta-btn cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                        >
                            <Mountain className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{tW("book.visit")}</span>
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <div className="db-riddle-card">
                        <h4 className="mb-1 flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[var(--db-ink-muted)]">
                            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{tW("book.riddle")}</span>
                        </h4>
                        <p className="text-sm font-semibold italic leading-relaxed text-[var(--db-ink)]">
                            {localized(lang, wonder.riddleVi, wonder.riddleEn)}
                        </p>
                    </div>

                    <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[var(--db-card-border)] bg-white/55 px-3 py-2 text-xs font-semibold leading-relaxed text-[var(--db-ink-muted)]">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[var(--db-accent-ink)]" aria-hidden="true" />
                        <p>{tW("book.howTo")}</p>
                    </div>

                    <div className="mt-auto flex justify-center pt-3">
                        <button
                            type="button"
                            onClick={() => onTrack(tracked ? null : wonder.code)}
                            aria-pressed={tracked}
                            data-active={tracked ? "true" : "false"}
                            className="db-cta-btn cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                        >
                            <Radar className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{tracked ? tW("book.untrack") : tW("book.track")}</span>
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
