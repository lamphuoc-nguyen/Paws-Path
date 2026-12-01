import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Loader2, Lock, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Advancement, AdvancementState, AdvancementTab } from "../../services/booksApi";
import { useGamePrefs } from "../../utils/gamePrefs";
import { playSfx, playUiSound } from "../../utils/uiSound";
import { MAI_CHIBI } from "../HUD/skin/uiSkin";
import type { MaiExpression } from "../HUD/skin/uiSkin";
import { advancementIcon } from "./advancementIcons";
import {
    ChronicleCloseStud,
    ChronicleFolioFrame,
    ChronicleTabSvg,
    ChronicleTrophySvg,
    ClaimedWaxSealSvg,
    MiniWaxCheckSvg,
    MysteryLockSvg,
} from "./chronicle/AdvancementChronicleArt";
import "./chronicle/advancementChronicle.css";

const NODE = 60;
const GAP_X = 38;
const GAP_Y = 18;

type Placed = { adv: Advancement; x: number; y: number };

/** Lays a tab's tree out left-to-right: depth → column, leaves stacked in DFS order. */
function layoutTree(list: Advancement[]): { nodes: Placed[]; width: number; height: number } {
    const children = new Map<string | null, Advancement[]>();
    for (const a of list) children.set(a.parent, [...(children.get(a.parent) ?? []), a]);
    const placed: Placed[] = [];
    let row = 0;
    const visit = (a: Advancement, depth: number): number => {
        const kids = children.get(a.code) ?? [];
        let y: number;
        if (kids.length === 0) {
            y = row++;
        } else {
            const ys = kids.map((k) => visit(k, depth + 1));
            y = (ys[0] + ys[ys.length - 1]) / 2;
        }
        placed.push({ adv: a, x: depth, y });
        return y;
    };
    (children.get(null) ?? []).forEach((root) => visit(root, 0));
    const cols = Math.max(1, ...placed.map((p) => p.x + 1));
    return {
        nodes: placed.map((p) => ({ ...p, x: p.x * (NODE + GAP_X), y: p.y * (NODE + GAP_Y) })),
        width: cols * NODE + (cols - 1) * GAP_X,
        height: Math.max(1, row) * NODE + Math.max(0, row - 1) * GAP_Y,
    };
}

const reducedMotion = () =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Props = {
    open: boolean;
    onClose: () => void;
    state: AdvancementState | null;
    error: boolean;
    claiming: string | null;
    onClaim: (code: string) => void;
};

/**
 * Explorer's Illuminated Chronicle (`AdvancementBook.tsx`):
 *   - Mahogany & Riveted Brass Open-Folio Achievement Tree
 *   - 4 Bespoke Brass Bookmark Tabs with live unclaimed reward pips
 *   - High-contrast ivory tree medallions (TASK / GOAL / CHALLENGE) with animated golden ink branches
 *   - Rich Illuminated Showcase & Claim Stage with expressive Mai, bubbling XP progress tube & wax seals
 */
export default function AdvancementBook({ open, onClose, state, error, claiming, onClaim }: Props) {
    const { t } = useTranslation("books");
    const { lessonMotion } = useGamePrefs();
    const motion = lessonMotion || !reducedMotion();

    const [tab, setTab] = useState<AdvancementTab>("EXPLORER");
    const [selectedCode, setSelectedCode] = useState<string | null>(null);
    const [showRight, setShowRight] = useState(false);
    const [maiJump, setMaiJump] = useState(0);

    // Esc closes the Chronicle cleanly.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                playSfx("bookClose", 0.4);
                setShowRight(false);
                onClose();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    const all = useMemo(() => state?.advancements ?? [], [state]);
    const inTab = useMemo(() => all.filter((a) => a.tab === tab), [all, tab]);
    const layout = useMemo(() => layoutTree(inTab), [inTab]);
    const byCode = useMemo(() => new Map(inTab.map((a) => [a.code, a])), [inTab]);
    const selected = byCode.get(selectedCode ?? "") ?? inTab.find((a) => a.reached && !a.claimed) ?? inTab[0] ?? null;

    const done = all.filter((a) => a.reached).length;
    const totalReady = all.filter((a) => a.reached && !a.claimed).length;
    const nextReadyInTab = inTab.find((a) => a.reached && !a.claimed && a.code !== selected?.code) ?? null;

    const tabs = (state?.tabs ?? ["EXPLORER", "NATURALIST", "GEOLOGIST", "DEDICATION"]).map((key) => {
        const list = all.filter((a) => a.tab === key);
        return {
            key,
            label: t(`advancements.tabs.${key}`),
            done: list.filter((a) => a.reached).length,
            total: list.length,
            ready: list.filter((a) => a.reached && !a.claimed).length,
        };
    });

    if (!open) return null;

    const closeBook = () => {
        playSfx("bookClose", 0.4);
        setShowRight(false);
        onClose();
    };

    const nameOf = (a: Advancement) => (a.unlocked ? t(`advancements.items.${a.code}.name`) : t("advancements.hidden"));
    const sel = selected;
    const pos = new Map(layout.nodes.map((n) => [n.adv.code, n]));

    const selState = sel
        ? sel.claimed
            ? "claimed"
            : sel.reached
                ? "ready"
                : sel.unlocked
                    ? "progress"
                    : "locked"
        : "locked";

    const maiMood: MaiExpression =
        selState === "claimed" ? "starry" : selState === "ready" ? "cheer" : selState === "progress" ? "amazed" : "cozy";

    const maiLine =
        selState === "claimed"
            ? t("advancements.maiClaimed")
            : selState === "ready"
                ? t("advancements.maiReady")
                : selState === "progress"
                    ? t("advancements.maiProgress")
                    : t("advancements.maiLocked");

    const overallPct = all.length > 0 ? Math.round((done / all.length) * 100) : 0;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="chronicle-title"
            className={`ac-root fixed inset-0 z-50 flex items-center justify-center bg-[#091224]/72 p-2.5 backdrop-blur-[3px] sm:p-4 ${motion ? "ac-motion" : ""}`}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) closeBook();
            }}
        >
            <div className="ac-cabinet ac-cabinet-enter flex max-h-[88vh] w-full max-w-5xl flex-col">
                <ChronicleFolioFrame />

                {/* ── 1. Chronicle Header Nameplate, Overall Mastery & Close Stud ── */}
                <header className="relative z-[2] mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="ac-nameplate">
                            <ChronicleTrophySvg size={28} />
                            <h2 id="chronicle-title" className="font-display text-sm font-extrabold uppercase tracking-wider sm:text-base">
                                {t("advancements.title")}
                            </h2>
                            {state && (
                                <span className="rounded-full bg-[#341b04] px-2 py-0.5 text-xs font-extrabold text-amber-200 tabular-nums">
                                    {done}/{all.length}
                                </span>
                            )}
                        </div>

                        {state && (
                            <div className="hidden items-center gap-2 sm:flex">
                                <div className="relative h-3 w-28 overflow-hidden rounded-full border border-[#8a5c1d] bg-[#1e120a] shadow-inner">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-[#10b981] via-[#4ade80] to-[#fde047] transition-all duration-700"
                                        style={{ width: `${Math.max(overallPct, done > 0 ? 6 : 0)}%` }}
                                    />
                                </div>
                                <span className="text-xs font-extrabold text-[#653e14] tabular-nums">{overallPct}%</span>
                            </div>
                        )}

                        {totalReady > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500 bg-gradient-to-b from-amber-100 to-amber-200 px-2.5 py-0.5 text-xs font-black text-[#7c2d12] shadow-sm">
                                <Sparkles size={13} aria-hidden="true" className="text-amber-700" />
                                {t("advancements.readyCount", { count: totalReady })}
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        aria-label={t("advancements.close")}
                        onClick={closeBook}
                        className="ac-stud-btn border-0 bg-transparent p-0"
                    >
                        <ChronicleCloseStud size={38} />
                    </button>
                </header>

                {/* ── 2. Four Bespoke Brass Bookmark Tabs ── */}
                <div role="tablist" aria-label={t("advancements.title")} className="ac-tabs relative z-[2] mb-2.5">
                    {tabs.map((item) => (
                        <button
                            key={item.key}
                            type="button"
                            role="tab"
                            aria-selected={tab === item.key}
                            onClick={() => {
                                playSfx("pageTurn", 0.35);
                                setTab(item.key);
                                setSelectedCode(null);
                                setShowRight(false);
                            }}
                            className="ac-tab"
                        >
                            <ChronicleTabSvg tab={item.key} size={19} />
                            <span className="truncate">{item.label}</span>
                            <span className="rounded-full bg-[#341b04]/12 px-1.5 py-0.5 text-[11px] font-black tabular-nums">
                                {item.done}/{item.total}
                            </span>
                            {item.ready > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white shadow"
                                >
                                    {item.ready}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Loading / Error Banner */}
                {(!state || error) && (
                    <p
                        role={error ? "alert" : "status"}
                        className={`relative z-[2] mb-2 rounded-xl border-2 px-3 py-2 text-center text-sm font-bold ${
                            error ? "border-red-400 bg-red-50 text-red-900" : "border-[#cfa766] bg-[#fffaf0] text-[#653e14]"
                        }`}
                    >
                        {error ? t("advancements.error") : t("advancements.loading")}
                    </p>
                )}

                {/* ── 3. Open-Book Two-Page Folio Spread ── */}
                <div className="ac-spread relative z-[2] min-h-0 flex-1">
                    {/* LEFT PAGE: Cartographer's Constellation Skill Tree */}
                    <section
                        aria-label={t(`advancements.tabs.${tab}`)}
                        className={`ac-tree-page ${showRight ? "hidden min-[820px]:block" : "block"}`}
                    >
                        <div className="relative mx-auto my-2" style={{ width: layout.width + 16, height: layout.height + 16 }}>
                            {/* Animated Golden Ink Tree Connectors */}
                            <svg
                                aria-hidden="true"
                                className="pointer-events-none absolute left-2 top-2 overflow-visible"
                                width={layout.width}
                                height={layout.height}
                            >
                                {layout.nodes
                                    .filter((n) => n.adv.parent && pos.has(n.adv.parent))
                                    .map((n) => {
                                        const p = pos.get(n.adv.parent!)!;
                                        const x1 = p.x + NODE;
                                        const y1 = p.y + NODE / 2;
                                        const x2 = n.x;
                                        const y2 = n.y + NODE / 2;
                                        const mid = x1 + GAP_X / 2;
                                        const reachedPath = n.adv.reached;
                                        const lit = n.adv.unlocked;
                                        const d = `M ${x1} ${y1} H ${mid} V ${y2} H ${x2}`;
                                        return (
                                            <g key={n.adv.code}>
                                                <path
                                                    d={d}
                                                    fill="none"
                                                    stroke={reachedPath ? "#78350f" : lit ? "#7c5324" : "#c7a36b"}
                                                    strokeWidth={reachedPath ? 5.5 : lit ? 4 : 2.8}
                                                    strokeDasharray={lit ? undefined : "5 5"}
                                                    strokeLinejoin="round"
                                                    strokeLinecap="round"
                                                />
                                                {reachedPath && (
                                                    <path
                                                        d={d}
                                                        fill="none"
                                                        stroke="#fde047"
                                                        strokeWidth="2.4"
                                                        strokeDasharray="6 6"
                                                        strokeLinejoin="round"
                                                        strokeLinecap="round"
                                                        className="ac-dash-flow"
                                                    />
                                                )}
                                            </g>
                                        );
                                    })}
                            </svg>

                            {/* Interactive Sculpted Medallion Nodes */}
                            <ul className="relative left-2 top-2">
                                {layout.nodes.map(({ adv, x, y }) => {
                                    const isSel = adv.code === sel?.code;
                                    const ready = adv.reached && !adv.claimed;
                                    const nodeState = adv.claimed ? "claimed" : ready ? "ready" : adv.unlocked ? "progress" : "locked";

                                    return (
                                        <li key={adv.code} className="absolute" style={{ left: x, top: y, width: NODE, height: NODE }}>
                                            {ready && (
                                                <span
                                                    aria-hidden="true"
                                                    className="ac-beacon pointer-events-none absolute inset-[-5px] rounded-2xl border-2 border-amber-500"
                                                />
                                            )}
                                            <button
                                                type="button"
                                                data-frame={adv.frame}
                                                data-state={nodeState}
                                                aria-pressed={isSel}
                                                aria-label={`${nameOf(adv)}, ${t(`advancements.frame.${adv.frame}`)}, ${
                                                    adv.claimed
                                                        ? t("advancements.claimed")
                                                        : adv.reached
                                                            ? t("advancements.ready")
                                                            : adv.unlocked
                                                                ? t("advancements.inProgress")
                                                                : t("advancements.locked")
                                                }`}
                                                onClick={() => {
                                                    playSfx("pop", 0.3);
                                                    setSelectedCode(adv.code);
                                                    setShowRight(true);
                                                }}
                                                className="ac-node-btn"
                                            >
                                                {adv.unlocked ? (
                                                    <img
                                                        src={advancementIcon(adv.code)}
                                                        alt=""
                                                        aria-hidden="true"
                                                        className={`h-full w-full object-contain ${
                                                            adv.reached
                                                                ? "drop-shadow-[0_2px_2px_rgba(0,0,0,0.28)]"
                                                                : "opacity-80 saturate-75"
                                                        }`}
                                                    />
                                                ) : (
                                                    <MysteryLockSvg size={28} />
                                                )}

                                                {adv.claimed && (
                                                    <span className="pointer-events-none absolute -bottom-1.5 -right-1.5">
                                                        <MiniWaxCheckSvg size={21} />
                                                    </span>
                                                )}
                                                {ready && (
                                                    <span
                                                        aria-hidden="true"
                                                        className="pointer-events-none absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-amber-200 bg-red-600 px-1 text-[11px] font-black text-white shadow"
                                                    >
                                                        !
                                                    </span>
                                                )}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    </section>

                    {/* RIGHT PAGE: Illuminated Achievement Showcase & Claim Stage */}
                    <section
                        aria-label={sel ? nameOf(sel) : t("advancements.title")}
                        className={`ac-detail-page ${showRight ? "flex" : "hidden min-[820px]:flex"}`}
                    >
                        {/* Mobile Back Button */}
                        <button
                            type="button"
                            onClick={() => {
                                playUiSound("click");
                                setShowRight(false);
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1 self-start rounded-xl border border-[#b48332] bg-[#fff9ea] px-3 text-xs font-extrabold text-[#5c3406] min-[820px]:hidden"
                        >
                            <ChevronLeft size={16} aria-hidden="true" />
                            <span>{t("advancements.back")}</span>
                        </button>

                        {sel && (
                            <div key={sel.code} className="ac-card-in flex flex-1 flex-col gap-3">
                                {/* Deep Observatory Medallion Hero */}
                                <div className="relative overflow-hidden rounded-2xl border-2 border-[#c9912c] bg-gradient-to-br from-[#122442] via-[#1c405c] to-[#113936] p-4 text-white shadow-md">
                                    <div className="flex items-center gap-3.5">
                                        <div
                                            className={`relative flex h-18 w-18 shrink-0 items-center justify-center border-2 p-2 shadow-lg ${
                                                sel.frame === "GOAL" ? "rounded-full" : "rounded-2xl"
                                            } ${
                                                sel.unlocked
                                                    ? sel.frame === "CHALLENGE"
                                                        ? "border-violet-300 bg-gradient-to-b from-[#fffef8] to-[#ede9fe]"
                                                        : "border-amber-300 bg-gradient-to-b from-[#fffef8] to-[#fef3c7]"
                                                    : "border-amber-200/40 bg-[#2a1d14]"
                                            }`}
                                            style={{ width: 68, height: 68 }}
                                        >
                                            {sel.unlocked ? (
                                                <img
                                                    src={advancementIcon(sel.code)}
                                                    alt=""
                                                    aria-hidden="true"
                                                    className={`h-full w-full object-contain ${sel.reached ? "" : "opacity-80 saturate-75"}`}
                                                />
                                            ) : (
                                                <MysteryLockSvg size={32} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <span
                                                className={`inline-block rounded-full px-2.5 py-0.5 font-display text-[11px] font-black uppercase tracking-wider ${
                                                    sel.frame === "CHALLENGE"
                                                        ? "border border-violet-300 bg-violet-700 text-violet-50"
                                                        : sel.frame === "GOAL"
                                                            ? "border border-amber-300 bg-amber-600 text-white"
                                                            : "border border-sky-300/60 bg-sky-900/90 text-sky-100"
                                                }`}
                                            >
                                                {t(`advancements.frame.${sel.frame}`)}
                                            </span>
                                            <h3 className="mt-1 font-display text-lg font-extrabold leading-tight text-amber-100 sm:text-xl">
                                                {nameOf(sel)}
                                            </h3>
                                            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-0.5 text-xs font-extrabold text-amber-300">
                                                ★ {t("advancements.reward", { xp: sel.rewardXp })}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Mission Description & Bubbling Brass Progress Tube */}
                                <div className="rounded-2xl border-2 border-[#cfa766] bg-[#fffef9] p-3.5 shadow-sm">
                                    <p className="text-sm font-semibold leading-relaxed text-[#2c1706] sm:text-[15px]">
                                        {sel.unlocked
                                            ? t(`advancements.items.${sel.code}.desc`, { target: sel.target })
                                            : t("advancements.hiddenDesc", {
                                                parent: byCode.get(sel.parent ?? "") ? nameOf(byCode.get(sel.parent!)!) : "",
                                            })}
                                    </p>

                                    {sel.unlocked && (
                                        <div className="mt-3 space-y-1.5">
                                            <div className="flex items-center justify-between text-xs font-black text-[#653e14]">
                                                <span>
                                                    {sel.reached ? t("advancements.ready") : t("advancements.inProgress")}
                                                </span>
                                                <span className="tabular-nums text-[#8a4d0e]">
                                                    {sel.value} / {sel.target}
                                                </span>
                                            </div>
                                            <div
                                                role="progressbar"
                                                aria-label={nameOf(sel)}
                                                aria-valuemin={0}
                                                aria-valuemax={sel.target}
                                                aria-valuenow={sel.value}
                                                className="relative h-4 w-full overflow-hidden rounded-full border-2 border-[#b4802a] bg-[#1e120a] shadow-inner"
                                            >
                                                <div
                                                    className="relative h-full rounded-full transition-[width] duration-700"
                                                    style={{
                                                        width: `${Math.min(100, (sel.value / Math.max(1, sel.target)) * 100)}%`,
                                                        background: sel.reached
                                                            ? "linear-gradient(90deg, #10b981 0%, #4ade80 55%, #fde047 100%)"
                                                            : "linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)",
                                                    }}
                                                >
                                                    {sel.value > 0 && (
                                                        <span className="ac-bubble absolute bottom-0 left-[40%] h-1.5 w-1.5 rounded-full bg-white/80" />
                                                    )}
                                                </div>
                                                <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-0.5 h-1 rounded-full bg-white/25" />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Expressive Brass-Locket Mai Encouragement Strip */}
                                <div className="flex items-center gap-3 rounded-2xl border border-[#cfa766] bg-gradient-to-r from-[#fffdf6] to-[#f8e8c6] px-3 py-2.5 shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            playUiSound("click");
                                            setMaiJump((j) => j + 1);
                                        }}
                                        aria-label={nameOf(sel)}
                                        className="ac-mai-locket"
                                    >
                                        <img
                                            key={maiJump}
                                            src={MAI_CHIBI[maiMood]}
                                            alt=""
                                            aria-hidden="true"
                                            className={`h-12 w-12 object-contain ${maiJump > 0 ? "ac-mai-hop" : "ac-mai-bob"}`}
                                        />
                                    </button>
                                    <p className="min-w-0 flex-1 text-xs font-bold leading-snug text-[#3d2107] sm:text-sm">
                                        {maiLine}
                                    </p>
                                </div>

                                {/* Claim Action Stage */}
                                <div className="mt-auto flex flex-col items-center gap-2.5 pt-2">
                                    {sel.claimed ? (
                                        <div className="flex items-center gap-3 rounded-2xl border-2 border-emerald-700 bg-emerald-50/95 px-5 py-2.5 shadow-sm">
                                            <ClaimedWaxSealSvg size={44} />
                                            <div className="text-left">
                                                <p className="font-display text-sm font-black uppercase tracking-wider text-emerald-900">
                                                    {t("advancements.claimed")}
                                                </p>
                                                <p className="text-xs font-bold text-emerald-800">
                                                    ★ {t("advancements.reward", { xp: sel.rewardXp })}
                                                </p>
                                            </div>
                                        </div>
                                    ) : sel.reached ? (
                                        <button
                                            type="button"
                                            disabled={claiming !== null}
                                            onClick={() => onClaim(sel.code)}
                                            aria-label={t("advancements.claimAria", { name: nameOf(sel), xp: sel.rewardXp })}
                                            className="ac-claim-btn w-full font-display uppercase tracking-wide"
                                        >
                                            {claiming === sel.code ? (
                                                <Loader2 size={18} aria-hidden="true" className="animate-spin" />
                                            ) : (
                                                <Sparkles size={18} aria-hidden="true" />
                                            )}
                                            <span>
                                                {claiming === sel.code
                                                    ? t("advancements.claiming")
                                                    : t("advancements.claim", { xp: sel.rewardXp })}
                                            </span>
                                        </button>
                                    ) : (
                                        <div className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border-2 border-[#c49752] bg-[#fff9ea] px-4 py-2 text-sm font-extrabold text-[#653e14]">
                                            <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>{sel.unlocked ? t("advancements.inProgress") : t("advancements.locked")}</span>
                                        </div>
                                    )}

                                    {/* 1-Click Jump to Next Unclaimed Reward in Tab */}
                                    {nextReadyInTab && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                playSfx("pop", 0.3);
                                                setSelectedCode(nextReadyInTab.code);
                                            }}
                                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-amber-500 bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-[#7c2d12] transition hover:bg-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                                        >
                                            <Sparkles size={13} aria-hidden="true" />
                                            <span>{t("advancements.jumpReady")}</span>
                                            <ChevronRight size={14} aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
