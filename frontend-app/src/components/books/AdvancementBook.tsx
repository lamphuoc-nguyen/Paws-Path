import { useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Advancement, AdvancementState, AdvancementTab } from "../../services/booksApi";
import { playSfx } from "../../utils/uiSound";
import { BOOK_SPRITES, SLOT_CURSOR_FRAMES, bookSkin } from "../titles/bookSkin";
import BookShell from "./BookShell";
import { TAB_ICONS, advancementIcon } from "./advancementIcons";

const NODE = 56;
const GAP_X = 36;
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

const FRAME_RING: Record<Advancement["frame"], string> = {
    TASK: "",
    GOAL: "ring-2 ring-offset-2 ring-offset-[#ffd7a0] ring-[#b45309] rounded-[14px]",
    CHALLENGE: "ring-[3px] ring-offset-2 ring-offset-[#ffd7a0] ring-[#7c3aed] rounded-[14px] shadow-[0_0_14px_rgba(124,58,237,0.55)]",
};

type Props = {
    open: boolean;
    onClose: () => void;
    state: AdvancementState | null;
    error: boolean;
    claiming: string | null;
    onClaim: (code: string) => void;
};

/** Advancement trees per tab (Minecraft-style): reaching a node reveals its children. */
export default function AdvancementBook({ open, onClose, state, error, claiming, onClaim }: Props) {
    const { t } = useTranslation("books");
    const [tab, setTab] = useState<AdvancementTab>("EXPLORER");
    const [selectedCode, setSelectedCode] = useState<string | null>(null);
    const [showRight, setShowRight] = useState(false);

    const all = useMemo(() => state?.advancements ?? [], [state]);
    const inTab = useMemo(() => all.filter((a) => a.tab === tab), [all, tab]);
    const layout = useMemo(() => layoutTree(inTab), [inTab]);
    const byCode = useMemo(() => new Map(inTab.map((a) => [a.code, a])), [inTab]);
    const selected = byCode.get(selectedCode ?? "") ?? inTab.find((a) => a.reached && !a.claimed) ?? inTab[0] ?? null;

    const done = all.filter((a) => a.reached).length;
    const tabs = (state?.tabs ?? ["EXPLORER", "NATURALIST", "GEOLOGIST", "DEDICATION"]).map((key) => {
        const list = all.filter((a) => a.tab === key);
        return { key, label: t(`advancements.tabs.${key}`), icon: TAB_ICONS[key], count: `${list.filter((a) => a.reached).length}/${list.length}` };
    });

    const nameOf = (a: Advancement) => (a.unlocked ? t(`advancements.items.${a.code}.name`) : t("advancements.hidden"));
    const sel = selected;
    const pos = new Map(layout.nodes.map((n) => [n.adv.code, n]));

    return (
        <BookShell
            open={open}
            onClose={() => {
                playSfx("bookClose", 0.4);
                setShowRight(false);
                onClose();
            }}
            title={t("advancements.title")}
            counter={state ? `${done}/${all.length}` : undefined}
            tabs={tabs}
            activeTab={tab}
            onTab={(key) => {
                playSfx("pageTurn", 0.35);
                setTab(key);
                setSelectedCode(null);
                setShowRight(false);
            }}
            leftLabel={t(`advancements.tabs.${tab}`)}
            rightLabel={sel ? nameOf(sel) : t("advancements.title")}
            showRight={showRight}
            onBack={() => setShowRight(false)}
            backLabel={t("advancements.back")}
            status={
                (!state || error) && (
                    <p role={error ? "alert" : "status"} className="mb-1 text-center text-xs font-bold text-[#ffd7a0]">
                        {error ? t("advancements.error") : t("advancements.loading")}
                    </p>
                )
            }
            left={
                <div className="relative m-2" style={{ width: layout.width, height: layout.height }}>
                    {/* Connectors: elbow lines from each parent's right edge to the child's left edge. */}
                    <svg aria-hidden="true" className="absolute inset-0 overflow-visible" width={layout.width} height={layout.height}>
                        {layout.nodes
                            .filter((n) => n.adv.parent && pos.has(n.adv.parent))
                            .map((n) => {
                                const p = pos.get(n.adv.parent!)!;
                                const x1 = p.x + NODE;
                                const y1 = p.y + NODE / 2;
                                const x2 = n.x;
                                const y2 = n.y + NODE / 2;
                                const mid = x1 + GAP_X / 2;
                                const lit = n.adv.unlocked;
                                return (
                                    <polyline
                                        key={n.adv.code}
                                        points={`${x1},${y1} ${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                                        fill="none"
                                        stroke={lit ? "#4a3328" : "#c9a06a"}
                                        strokeWidth={lit ? 4 : 3}
                                        strokeDasharray={lit ? undefined : "4 4"}
                                        strokeLinejoin="miter"
                                    />
                                );
                            })}
                    </svg>

                    <ul>
                        {layout.nodes.map(({ adv, x, y }) => {
                            const isSel = adv.code === sel?.code;
                            const ready = adv.reached && !adv.claimed;
                            return (
                                <li key={adv.code} className="absolute" style={{ left: x, top: y, width: NODE, height: NODE }}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            playSfx("pop", 0.3);
                                            setSelectedCode(adv.code);
                                            setShowRight(true);
                                        }}
                                        aria-pressed={isSel}
                                        aria-label={`${nameOf(adv)}, ${t(`advancements.frame.${adv.frame}`)}, ${
                                            adv.claimed ? t("advancements.claimed") : adv.reached ? t("advancements.ready") : adv.unlocked ? t("advancements.inProgress") : t("advancements.locked")
                                        }`}
                                        className={`relative flex h-full w-full items-center justify-center p-1 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309] ${FRAME_RING[adv.frame]} ${
                                            ready ? "motion-safe:animate-pulse" : ""
                                        }`}
                                        style={bookSkin(adv.unlocked ? "slot" : "slotLocked")}
                                    >
                                        {adv.unlocked ? (
                                            <img
                                                src={advancementIcon(adv.code)}
                                                alt=""
                                                aria-hidden="true"
                                                className={`h-full w-full object-contain [image-rendering:auto] ${adv.reached ? "drop-shadow-[0_2px_0_rgba(0,0,0,0.45)]" : "opacity-45 grayscale"}`}
                                            />
                                        ) : (
                                            <span aria-hidden="true" className="text-xl font-black text-[#9a8a7a]">?</span>
                                        )}
                                        {adv.claimed && (
                                            <img src={BOOK_SPRITES.tick} alt="" aria-hidden="true" className="absolute -bottom-1 -right-1 h-4 w-5 [image-rendering:pixelated]" />
                                        )}
                                        {ready && (
                                            <span aria-hidden="true" className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-black text-white">!</span>
                                        )}
                                        {isSel && (
                                            <img
                                                src={SLOT_CURSOR_FRAMES[0]}
                                                alt=""
                                                aria-hidden="true"
                                                className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] max-w-none [image-rendering:pixelated]"
                                            />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            }
            right={
                sel && (
                    <>
                        <div className="flex items-start gap-3">
                            <span className="flex h-16 w-16 shrink-0 items-center justify-center p-1.5" style={bookSkin(sel.unlocked ? "slot" : "slotLocked")}>
                                {sel.unlocked ? (
                                    <img src={advancementIcon(sel.code)} alt="" aria-hidden="true" className={`h-full w-full object-contain ${sel.reached ? "" : "opacity-45 grayscale"}`} />
                                ) : (
                                    <Lock className="h-6 w-6 text-[#9a8a7a]" aria-hidden="true" />
                                )}
                            </span>
                            <div className="min-w-0">
                                <p className={`text-[11px] font-black uppercase tracking-widest ${sel.frame === "CHALLENGE" ? "text-[#7c3aed]" : sel.frame === "GOAL" ? "text-[#b45309]" : "opacity-70"}`}>
                                    {t(`advancements.frame.${sel.frame}`)}
                                </p>
                                <h3 className="text-lg font-black leading-tight">{nameOf(sel)}</h3>
                            </div>
                        </div>
                        <img src={BOOK_SPRITES.line} alt="" aria-hidden="true" className="my-2 h-[4px] w-full [image-rendering:pixelated]" />

                        <p className="text-sm leading-relaxed">
                            {sel.unlocked
                                ? t(`advancements.items.${sel.code}.desc`, { target: sel.target })
                                : t("advancements.hiddenDesc", { parent: byCode.get(sel.parent ?? "") ? nameOf(byCode.get(sel.parent!)!) : "" })}
                        </p>

                        {sel.unlocked && (
                            <div className="mt-3 flex items-center gap-2">
                                <div
                                    role="progressbar"
                                    aria-label={nameOf(sel)}
                                    aria-valuemin={0}
                                    aria-valuemax={sel.target}
                                    aria-valuenow={sel.value}
                                    className="h-3 flex-1 overflow-hidden border-2 border-[#4a3328] bg-[#f5c98a]"
                                >
                                    <div className="h-full bg-[#e07b39] transition-[width] duration-700" style={{ width: `${Math.min(100, (sel.value / sel.target) * 100)}%` }} />
                                </div>
                                <span className="text-xs font-black tabular-nums">
                                    {sel.value}/{sel.target}
                                </span>
                            </div>
                        )}

                        <div className="mt-auto flex flex-col items-center gap-1 pt-4">
                            <p className="text-xs font-bold">{t("advancements.reward", { xp: sel.rewardXp })}</p>
                            {sel.claimed ? (
                                <p className="inline-flex min-h-[44px] items-center gap-2 text-sm font-black uppercase text-[#047857]">
                                    <img src={BOOK_SPRITES.tick} alt="" aria-hidden="true" className="h-4 w-5 [image-rendering:pixelated]" />
                                    {t("advancements.claimed")}
                                </p>
                            ) : sel.reached ? (
                                <button
                                    type="button"
                                    disabled={claiming !== null}
                                    onClick={() => onClaim(sel.code)}
                                    aria-label={t("advancements.claimAria", { name: nameOf(sel), xp: sel.rewardXp })}
                                    className="min-h-[44px] min-w-[160px] px-4 text-sm font-black uppercase tracking-wide text-[#4a3328] transition hover:brightness-105 active:translate-y-0.5 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#b45309]"
                                    style={bookSkin("bannerSelected")}
                                >
                                    {claiming === sel.code ? t("advancements.claiming") : t("advancements.claim", { xp: sel.rewardXp })}
                                </button>
                            ) : (
                                <p className="inline-flex min-h-[44px] items-center gap-2 text-sm font-bold">
                                    <Lock className="h-4 w-4" aria-hidden="true" />
                                    {sel.unlocked ? t("advancements.inProgress") : t("advancements.locked")}
                                </p>
                            )}
                        </div>
                    </>
                )
            }
        />
    );
}
