import { useEffect, useMemo, useState } from "react";
import { Lock, MapPin } from "lucide-react";
import { useTranslation } from "react-i18next";

import { booksApi } from "../../services/booksApi";
import type { DiscoveryBookData, DiscoveryFind, DiscoveryType } from "../../services/booksApi";
import { playSfx } from "../../utils/uiSound";
import { BOOK_SPRITES, SLOT_CURSOR_FRAMES, bookSkin } from "../titles/bookSkin";
import BookShell from "./BookShell";

type Tab = "FLORA" | "FAUNA" | "MINERAL" | "LAYER";

/** Soil layers: discovery id → geology i18n key + artwork (see GeologicalStratification). */
const LAYERS: { id: string; key: string; image: string }[] = [
    { id: "Topsoil Horizon (A)", key: "topsoil", image: "/images/geology/topsoil.png" },
    { id: "Subsoil Horizon (B)", key: "subsoil", image: "/images/geology/subsoil.png" },
    { id: "Parent Material (C)", key: "parent", image: "/images/geology/parent-material.png" },
    { id: "Bedrock (R)", key: "bedrock", image: "/images/geology/bedrock.png" },
];

const TAB_ICON: Record<Tab, string> = {
    FLORA: "/images/crops/tea-leaves.png",
    FAUNA: "/images/animals/buffalo.png",
    MINERAL: "/images/ores/gold.png",
    LAYER: "/images/geology/topsoil.png",
};

/** Some catalog icons are relative ("icons/x.png") and don't exist: fall back to a placeholder. */
function iconOf(url: string | null): string {
    return url && url.startsWith("/") ? url : "/book-ui-pack/Sprites/UI_TravelBook_IconStar01e.png";
}

type Item = {
    id: string;
    name: string;
    image: string;
    description: string | null;
    foundIn: { slug: string; name: string }[];
    finds: DiscoveryFind[];
};

/** Everything the player can discover (plants, animals, minerals, soil layers) and where they found it. */
export default function DiscoveryBook({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { t, i18n } = useTranslation("books");
    const { t: tGeo } = useTranslation("geology");
    const [data, setData] = useState<DiscoveryBookData | null>(null);
    const [error, setError] = useState(false);
    const [tab, setTab] = useState<Tab>("FLORA");
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [showRight, setShowRight] = useState(false);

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
        const map: Record<Tab, Item[]> = { FLORA: [], FAUNA: [], MINERAL: [], LAYER: [] };
        if (!data) return map;
        for (const e of data.entries) {
            map[e.type as DiscoveryType]?.push({
                id: e.id,
                name: e.name,
                image: iconOf(e.iconUrl),
                description: e.description,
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
    }, [data, tGeo]);

    const items = itemsByTab[tab];
    const selected = items.find((x) => x.id === selectedId) ?? items[0] ?? null;
    const total = Object.values(itemsByTab).reduce((n, list) => n + list.length, 0);
    const found = Object.values(itemsByTab).reduce((n, list) => n + list.filter((x) => x.finds.length > 0).length, 0);
    const dateFmt = useMemo(() => new Intl.DateTimeFormat(i18n.language, { day: "numeric", month: "short", year: "numeric" }), [i18n.language]);

    const tabs = (["FLORA", "FAUNA", "MINERAL", "LAYER"] as Tab[]).map((key) => ({
        key,
        label: t(`discovery.tabs.${key}`),
        icon: TAB_ICON[key],
        count: `${itemsByTab[key].filter((x) => x.finds.length > 0).length}/${itemsByTab[key].length}`,
    }));

    const isFound = !!selected && selected.finds.length > 0;
    const foundSlugs = new Set(selected?.finds.map((f) => f.provinceSlug));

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
                                    <img
                                        src={item.image}
                                        alt=""
                                        aria-hidden="true"
                                        className={`h-full max-h-12 w-full object-contain ${got ? "drop-shadow-[0_2px_0_rgba(0,0,0,0.4)]" : "opacity-40 [filter:brightness(0)]"}`}
                                    />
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
            }
            right={
                selected && (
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
                                <ul className="mt-1 flex flex-wrap gap-1">
                                    {selected.foundIn.map((p) => (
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
