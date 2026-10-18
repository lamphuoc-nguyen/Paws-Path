import { useEffect, useMemo, useState } from "react";
import { Lock, MapPin, Mountain, Radar } from "lucide-react";
import { useTranslation } from "react-i18next";

import { booksApi } from "../../services/booksApi";
import type { DiscoveryBookData, DiscoveryFind, DiscoveryPlace, DiscoveryType } from "../../services/booksApi";
import { localized } from "../../services/landmarkApi";
import type { Wonder } from "../../services/wondersApi";
import { playSfx } from "../../utils/uiSound";
import { BOOK_SPRITES, SLOT_CURSOR_FRAMES, bookSkin } from "../titles/bookSkin";
import BookShell from "./BookShell";

type Tab = "WONDER" | "FLORA" | "FAUNA" | "MINERAL" | "LAYER";

/** Soil layers: discovery id → geology i18n key + artwork (see GeologicalStratification). */
const LAYERS: { id: string; key: string; image: string }[] = [
    { id: "Topsoil Horizon (A)", key: "topsoil", image: "/images/geology/topsoil.png" },
    { id: "Subsoil Horizon (B)", key: "subsoil", image: "/images/geology/subsoil.png" },
    { id: "Parent Material (C)", key: "parent", image: "/images/geology/parent-material.png" },
    { id: "Bedrock (R)", key: "bedrock", image: "/images/geology/bedrock.png" },
];

const TAB_ICON: Record<Tab, string> = {
    WONDER: "/book-ui-pack/Sprites/UI_TravelBook_IconStar01a.png",
    FLORA: "/images/crops/tea-leaves.png",
    FAUNA: "/images/animals/buffalo.png",
    MINERAL: "/images/ores/gold.png",
    LAYER: "/images/geology/topsoil.png",
};

/** Some catalog icons are relative ("icons/x.png") and don't exist: fall back to a placeholder. */
function iconOf(url: string | null): string {
    return url && url.startsWith("/") ? url : "/book-ui-pack/Sprites/UI_TravelBook_IconStar01e.png";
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

/**
 * Everything the player can discover (hidden wonders, plants, animals, minerals, soil layers) and
 * where they found it. Undiscovered wonders show their riddle and can be tracked with the radar.
 */
export default function DiscoveryBook({ open, onClose, wonders, trackedCode, onTrack, onVisit }: Props) {
    const { t, i18n } = useTranslation("books");
    const { t: tGeo } = useTranslation("geology");
    const [data, setData] = useState<DiscoveryBookData | null>(null);
    const [error, setError] = useState(false);
    const [tab, setTab] = useState<Tab>("WONDER");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [showRight, setShowRight] = useState(false);
    const [area, setArea] = useState<Area>("ALL");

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

    const itemsByTab = useMemo(() => {
        const map: Record<Tab, Item[]> = { WONDER: [], FLORA: [], FAUNA: [], MINERAL: [], LAYER: [] };
        const lang = i18n.language;
        for (const w of wonders) {
            map.WONDER.push({
                id: w.code,
                name: localized(lang, w.nameVi, w.nameEn),
                image: w.imageUrl ?? TAB_ICON.WONDER,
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
    const dateFmt = useMemo(() => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short", year: "numeric" }), [i18n.language]);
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
        icon: TAB_ICON[key],
        count: `${itemsByTab[key].filter((x) => x.finds.length > 0).length}/${itemsByTab[key].length}`,
    }));

    const isFound = !!selected && selected.finds.length > 0;
    const foundSlugs = new Set(selected?.finds.map((f) => f.provinceSlug));
    // "Found in", one group per country (the catalog lists places sorted by country).
    const placesByCountry = new Map<string, DiscoveryPlace[]>();
    for (const p of selected?.foundIn ?? []) {
        const key = p.countryIso2 ?? "";
        placesByCountry.set(key, [...(placesByCountry.get(key) ?? []), p]);
    }

    return (
        <BookShell
            open={open}
            onClose={() => {
                playSfx("bookClose", 0.4);
                setShowRight(false);
                onClose();
            }}
            title={t("discovery.title")}
            counter={data ? `${found}/${total}` : undefined}
            tabs={tabs}
            activeTab={tab}
            onTab={(key) => {
                playSfx("pageTurn", 0.35);
                setTab(key);
                setSelectedId(null);
                setShowRight(false);
            }}
            leftLabel={t(`discovery.tabs.${tab}`)}
            rightLabel={selected ? (isFound ? selected.name : t("discovery.unknown")) : t("discovery.title")}
            showRight={showRight}
            onBack={() => setShowRight(false)}
            backLabel={t("discovery.back")}
            status={
                (!data || error) && (
                    <p role={error ? "alert" : "status"} className="mb-1 text-center text-xs font-bold text-[#ffd7a0]">
                        {error ? t("discovery.error") : t("discovery.loading")}
                    </p>
                )
            }
            left={
                <>
                {hasAreas && (
                    <div role="group" aria-label={t("discovery.areaFilter")} className="mb-2 flex flex-wrap gap-1">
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
                                    className={`px-2 py-0.5 text-xs font-black focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309] ${
                                        area === a ? "bg-[#4a3328] text-[#ffd7a0]" : "bg-[#f5c98a] hover:bg-[#ffd7a0]"
                                    }`}
                                >
                                    {t(`discovery.areas.${a}`)}{" "}
                                    <span className="tabular-nums opacity-80">
                                        {list.filter((x) => x.finds.length > 0).length}/{list.length}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {items.map((item) => {
                        const got = item.finds.length > 0;
                        const isSel = item.id === selected?.id;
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
                                    className="relative flex aspect-square w-full items-center justify-center transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309]"
                                    style={bookSkin(got ? "slot" : "slotLocked")}
                                >
                                    {item.wonder ? (
                                        got ? (
                                            <img src={item.image} alt="" aria-hidden="true" className="h-full w-full object-cover" />
                                        ) : (
                                            <span aria-hidden="true" className="text-2xl font-black text-[#9a8a7a]">?</span>
                                        )
                                    ) : (
                                        <img
                                            src={item.image}
                                            alt=""
                                            aria-hidden="true"
                                            className={`h-full max-h-12 w-full object-contain ${got ? "drop-shadow-[0_2px_0_rgba(0,0,0,0.4)]" : "opacity-40 [filter:brightness(0)]"}`}
                                        />
                                    )}
                                    {item.wonder && item.id === trackedCode && (
                                        <Radar aria-hidden="true" className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-[#facc15] p-0.5 text-[#4a2c00]" />
                                    )}
                                    {isSel && (
                                        <img
                                            src={SLOT_CURSOR_FRAMES[0]}
                                            alt=""
                                            aria-hidden="true"
                                            className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] max-w-none motion-safe:animate-pulse [image-rendering:pixelated]"
                                        />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                </>
            }
            right={
                selected?.wonder ? (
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
                ) : selected && (
                    <>
                        <div
                            className="relative mb-2 flex h-36 items-center justify-center"
                            style={{ background: "radial-gradient(circle at 50% 55%, rgba(255,255,255,0.7), transparent 70%)" }}
                        >
                            <img
                                src={selected.image}
                                alt=""
                                aria-hidden="true"
                                className={`h-28 w-28 object-contain ${isFound ? "drop-shadow-[0_3px_0_rgba(0,0,0,0.35)]" : "opacity-40 [filter:brightness(0)]"}`}
                            />
                            {!isFound && (
                                <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 bg-[#4a3328] px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-[#ffd7a0]">
                                    <Lock className="h-3 w-3" aria-hidden="true" />
                                    {t("discovery.notFound")}
                                </span>
                            )}
                        </div>

                        <h3 className="text-lg font-black">{isFound ? selected.name : t("discovery.unknown")}</h3>
                        <p className="text-[11px] font-black uppercase tracking-widest opacity-70">{t(`discovery.kind.${tab}`)}</p>
                        <img src={BOOK_SPRITES.line} alt="" aria-hidden="true" className="my-2 h-[4px] w-full [image-rendering:pixelated]" />

                        {isFound ? (
                            <p className="text-sm leading-relaxed">{selected.description ?? t("discovery.noDescription")}</p>
                        ) : (
                            <p className="text-sm italic leading-relaxed">{t("discovery.hint")}</p>
                        )}

                        {selected.foundIn.length > 0 && (
                            <>
                                <h4 className="mt-3 text-xs font-black uppercase tracking-widest">{t("discovery.foundIn")}</h4>
                                <div className="mt-1 space-y-1.5">
                                    {[...placesByCountry].map(([iso, places]) => (
                                        <div key={iso}>
                                            {placesByCountry.size > 1 && iso && (
                                                <p className="text-[11px] font-black uppercase tracking-wide opacity-70">{countryNames?.of(iso) ?? iso}</p>
                                            )}
                                            <ul className="flex flex-wrap gap-1">
                                                {places.map((p) => (
                                                    <li
                                                        key={p.slug}
                                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-xs font-bold ${
                                                            foundSlugs.has(p.slug) ? "bg-[#4a3328] text-[#ffd7a0]" : "bg-[#f5c98a]"
                                                        }`}
                                                    >
                                                        <MapPin className="h-3 w-3" aria-hidden="true" />
                                                        {p.name}
                                                        {foundSlugs.has(p.slug) && <span className="sr-only">{t("discovery.youFoundHere")}</span>}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}

                        {isFound && (
                            <>
                                <h4 className="mt-3 text-xs font-black uppercase tracking-widest">{t("discovery.yourFinds")}</h4>
                                <ul className="mt-1 space-y-0.5 text-xs">
                                    {selected.finds.map((f, i) => (
                                        <li key={`${f.provinceSlug}-${i}`} className="flex justify-between gap-2">
                                            <span className="font-bold">{f.provinceName}</span>
                                            {f.discoveredAt && <span className="tabular-nums">{dateFmt.format(new Date(f.discoveredAt))}</span>}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </>
                )
            }
        />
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
        <>
            <div className="relative mb-2 flex h-36 items-center justify-center overflow-hidden" style={bookSkin("slot")}>
                {found && wonder.imageUrl ? (
                    <img src={wonder.imageUrl} alt={name} className="h-full w-full object-cover" />
                ) : (
                    <span aria-hidden="true" className="text-5xl font-black text-[#c9a06a]">?</span>
                )}
            </div>
            <p className="text-[11px] font-black uppercase tracking-widest opacity-70">{tW(`kind.${wonder.kind}`)}</p>
            <h3 className="text-lg font-black">{found ? name : t("discovery.unknown")}</h3>
            <img src={BOOK_SPRITES.line} alt="" aria-hidden="true" className="my-2 h-[4px] w-full [image-rendering:pixelated]" />

            {found ? (
                <>
                    <p className="text-sm leading-relaxed">{localized(lang, wonder.factVi, wonder.factEn)}</p>
                    <p className="mt-2 text-xs">{tW("card.foundOn", { date: dateFmt.format(new Date(wonder.foundAt!)) })}</p>
                    {wonder.imageLicense && (
                        <p className="mt-1 text-[10px] opacity-75">
                            {wonder.imageArtist
                                ? tW("card.photoCredit", { artist: wonder.imageArtist, license: wonder.imageLicense })
                                : tW("card.photoCreditNoArtist", { license: wonder.imageLicense })}
                        </p>
                    )}
                    <div className="mt-auto flex justify-center pt-4">
                        <button
                            type="button"
                            onClick={() => onVisit(wonder)}
                            className="inline-flex min-h-[44px] min-w-[160px] items-center justify-center gap-2 px-4 text-sm font-black uppercase tracking-wide text-[#4a3328] transition hover:brightness-105 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309]"
                            style={bookSkin("bannerSelected")}
                        >
                            <Mountain className="h-4 w-4" aria-hidden="true" />
                            {tW("book.visit")}
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <h4 className="text-xs font-black uppercase tracking-widest">{tW("book.riddle")}</h4>
                    <p className="mt-1 text-sm italic leading-relaxed">{localized(lang, wonder.riddleVi, wonder.riddleEn)}</p>
                    <p className="mt-2 text-xs">{tW("book.howTo")}</p>
                    <div className="mt-auto flex justify-center pt-4">
                        <button
                            type="button"
                            onClick={() => onTrack(tracked ? null : wonder.code)}
                            aria-pressed={tracked}
                            className="inline-flex min-h-[44px] min-w-[170px] items-center justify-center gap-2 px-4 text-sm font-black uppercase tracking-wide text-[#4a3328] transition hover:brightness-105 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309]"
                            style={bookSkin(tracked ? "banner" : "bannerSelected")}
                        >
                            <Radar className="h-4 w-4" aria-hidden="true" />
                            {tracked ? tW("book.untrack") : tW("book.track")}
                        </button>
                    </div>
                </>
            )}
        </>
    );
}
