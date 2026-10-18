import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { fetchFeatureUsage, type DailyPoint, type FeatureStat, type FeatureUsageReport } from "../services/adminAnalyticsApi";
import type { UserRole } from "../types/auth";

/**
 * Admin: how often each feature is clicked, to decide what to improve next.
 * Keys come from `data-track` attributes and `trackFeature` calls (services/featureAnalytics.ts).
 */

const PERIODS = [7, 30, 90] as const;
const ROLES: (UserRole | "")[] = ["", "STUDENT", "PARENT", "TEACHER", "SCHOOL"];
const AREAS = ["", "lobby", "hud", "map", "settings"] as const;
const AREA_NAMES: Record<string, string> = { lobby: "Lobby", hud: "Map HUD", map: "Map", settings: "Settings" };

/** Readable names; unknown keys fall back to a tidied key. */
const FEATURE_NAMES: Record<string, string> = {
    "lobby.play": "Play now",
    "lobby.nav.single": "Single player",
    "lobby.nav.review": "Memory Trip (review)",
    "lobby.nav.quiz": "Memory Quiz",
    "lobby.nav.learn": "Learn (lessons)",
    "lobby.nav.shop": "Shop (top nav)",
    "lobby.news": "News",
    "lobby.event": "Event",
    "lobby.titles": "Titles",
    "lobby.avatar": "Avatar",
    "lobby.coins": "Coins → shop",
    "lobby.album": "Sticker album",
    "lobby.review_nudge": "Review reminder",
    "lobby.view_plans": "View plans",
    "lobby.daily_claim": "Daily login reward",
    "hud.avatar": "Avatar",
    "hud.titles": "Titles",
    "hud.coins": "Coins → shop",
    "hud.passport": "Passport",
    "hud.book.learn": "Learn book",
    "hud.book.mastery": "Mastery book",
    "hud.book.advancements": "Advancements book",
    "hud.book.discovery": "Discovery book",
    "hud.book.hint": "Hint",
    "hud.book.whisper": "Whisper",
    "map.province_click": "Open province (map)",
    "map.province_marker": "Open province (marker)",
    "map.regions": "Regions overlay",
    "settings.open": "Open settings",
    "settings.replay_tutorial": "Replay tutorial",
    "settings.return_lobby": "Back to lobby",
};

function featureName(key: string) {
    if (FEATURE_NAMES[key]) return FEATURE_NAMES[key];
    const rest = key.split(".").slice(1).join(" · ") || key;
    return rest.replace(/[_-]/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}
const areaOf = (key: string) => key.split(".")[0];
const fmt = (n: number) => n.toLocaleString();

/** % change vs the previous period; null when there is nothing to compare with. */
function change(cur: number, prev: number): number | null {
    if (prev === 0) return null;
    return ((cur - prev) / prev) * 100;
}

function Change({ cur, prev }: { cur: number; prev: number }) {
    const pct = change(cur, prev);
    if (pct === null) return <span className="text-slate-400">{cur > 0 ? "new" : "–"}</span>;
    const up = pct >= 0;
    return (
        <span className={up ? "text-emerald-700" : "text-rose-700"}>
            <span aria-hidden="true">{up ? "▲" : "▼"} </span>
            <span className="sr-only">{up ? "up" : "down"} </span>
            {Math.abs(pct).toFixed(0)}%
        </span>
    );
}

function StatTile({ label, value, foot }: { label: string; value: string; foot?: React.ReactNode }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-slate-900">{value}</p>
            {foot && <p className="mt-1 text-xs text-slate-500">{foot}</p>}
        </div>
    );
}

/** Clicks per day: one series, line + soft area, crosshair tooltip on hover. */
function DailyChart({ points, title }: { points: DailyPoint[]; title: string }) {
    const [hover, setHover] = useState<number | null>(null);
    const ref = useRef<SVGSVGElement>(null);
    const W = 600, H = 180, PAD_T = 12, PAD_B = 22;
    const max = Math.max(1, ...points.map((p) => p.clicks));
    const x = (i: number) => (points.length <= 1 ? W / 2 : (i / (points.length - 1)) * W);
    const y = (v: number) => PAD_T + (1 - v / max) * (H - PAD_T - PAD_B);
    const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)},${y(p.clicks)}`).join(" ");
    const area = points.length ? `${line} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : "";
    const label = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });

    function onMove(e: React.PointerEvent<SVGSVGElement>) {
        const r = ref.current?.getBoundingClientRect();
        if (!r || points.length === 0) return;
        const i = Math.round(((e.clientX - r.left) / r.width) * (points.length - 1));
        setHover(Math.max(0, Math.min(points.length - 1, i)));
    }

    const h = hover !== null ? points[hover] : null;
    return (
        <figure className="rounded-xl border border-slate-200 bg-white p-4">
            <figcaption className="mb-2 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900">Clicks per day · {title}</span>
                <span className="text-xs text-slate-500">peak {fmt(max)}</span>
            </figcaption>
            <div className="relative">
                <svg
                    ref={ref}
                    viewBox={`0 0 ${W} ${H}`}
                    preserveAspectRatio="none"
                    className="h-44 w-full touch-none"
                    role="img"
                    aria-label={`Clicks per day for ${title}, peak ${max}`}
                    onPointerMove={onMove}
                    onPointerLeave={() => setHover(null)}
                >
                    {[0.5, 1].map((f) => (
                        <line key={f} x1={0} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#e2e8f0" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    ))}
                    <line x1={0} x2={W} y1={y(0)} y2={y(0)} stroke="#94a3b8" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                    <path d={area} fill="#2563eb" fillOpacity={0.12} />
                    <path d={line} fill="none" stroke="#2563eb" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
                    {h && hover !== null && (
                        <line x1={x(hover)} x2={x(hover)} y1={PAD_T} y2={y(0)} stroke="#64748b" strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
                    )}
                </svg>
                {h && hover !== null && (
                    <>
                        <span
                            className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2563eb] ring-2 ring-white"
                            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.clicks) / H) * 100}%` }}
                        />
                        <div
                            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white shadow"
                            style={{ left: `${Math.min(90, Math.max(10, (x(hover) / W) * 100))}%` }}
                        >
                            {label(h.day)} · <b className="tabular-nums">{fmt(h.clicks)}</b> clicks
                        </div>
                    </>
                )}
                {points.length > 1 && (
                    <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                        <span>{label(points[0].day)}</span>
                        <span>{label(points[points.length - 1].day)}</span>
                    </div>
                )}
            </div>
        </figure>
    );
}

interface Insight { tone: "top" | "low" | "down" | "up"; title: string; text: string; }

/** Plain-language hints on where to spend effort. */
function insights(features: FeatureStat[], activeUsers: number): Insight[] {
    const out: Insight[] = [];
    const used = features.filter((f) => f.clicks > 0);
    if (used.length === 0) return out;

    const top = used.slice(0, 3);
    out.push({
        tone: "top",
        title: "Most used — polish first",
        text: `${top.map((f) => featureName(f.feature)).join(", ")}. Small improvements here reach the most players.`,
    });

    if (activeUsers >= 10) {
        const low = used
            .filter((f) => f.uniqueUsers / activeUsers < 0.1)
            .sort((a, b) => a.uniqueUsers - b.uniqueUsers)
            .slice(0, 3);
        if (low.length) {
            out.push({
                tone: "low",
                title: "Few players find these",
                text: `${low.map((f) => `${featureName(f.feature)} (${Math.round((f.uniqueUsers / activeUsers) * 100)}%)`).join(", ")}. Make them easier to discover, or rethink them.`,
            });
        }
    }

    const moving = features
        .filter((f) => f.previousClicks >= 20)
        .map((f) => ({ f, pct: change(f.clicks, f.previousClicks)! }));
    const falling = moving.filter((m) => m.pct <= -20).sort((a, b) => a.pct - b.pct).slice(0, 3);
    if (falling.length) {
        out.push({
            tone: "down",
            title: "Losing interest",
            text: `${falling.map((m) => `${featureName(m.f.feature)} (${m.pct.toFixed(0)}%)`).join(", ")} vs the previous period. Check for bugs or stale content.`,
        });
    }
    const rising = moving.filter((m) => m.pct >= 20).sort((a, b) => b.pct - a.pct).slice(0, 3);
    if (rising.length) {
        out.push({
            tone: "up",
            title: "Growing",
            text: `${rising.map((m) => `${featureName(m.f.feature)} (+${m.pct.toFixed(0)}%)`).join(", ")}. Worth investing in while momentum lasts.`,
        });
    }
    return out;
}

const TONE: Record<Insight["tone"], { icon: string; cls: string }> = {
    top: { icon: "★", cls: "border-blue-200 bg-blue-50" },
    low: { icon: "?", cls: "border-amber-200 bg-amber-50" },
    down: { icon: "▼", cls: "border-rose-200 bg-rose-50" },
    up: { icon: "▲", cls: "border-emerald-200 bg-emerald-50" },
};

type SortKey = "clicks" | "uniqueUsers" | "change";

export default function AdminAnalytics() {
    const { user, logout } = useAuth();
    const [days, setDays] = useState<number>(30);
    const [role, setRole] = useState<UserRole | "">("");
    const [area, setArea] = useState<string>("");
    const [selected, setSelected] = useState<string | null>(null);
    const [sort, setSort] = useState<SortKey>("clicks");
    const [report, setReport] = useState<FeatureUsageReport | null>(null);
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [featureDaily, setFeatureDaily] = useState<{ key: string; points: DailyPoint[] } | null>(null);
    const queryKey = `${days}|${role}`;
    const loading = loadedKey !== queryKey;

    useEffect(() => {
        let alive = true;
        fetchFeatureUsage(days, role || null)
            .then((r) => { if (alive) { setReport(r); setError(null); } })
            .catch((e: Error) => { if (alive) setError(e.message); })
            .finally(() => { if (alive) setLoadedKey(queryKey); });
        return () => { alive = false; };
    }, [days, role, queryKey]);

    // The daily chart follows the selected feature.
    const featureKey = selected ? `${queryKey}|${selected}` : null;
    useEffect(() => {
        if (!featureKey || !selected) return;
        let alive = true;
        fetchFeatureUsage(days, role || null, selected)
            .then((r) => { if (alive) setFeatureDaily({ key: featureKey, points: r.daily }); })
            .catch(() => {});
        return () => { alive = false; };
    }, [featureKey, selected, days, role]);
    const daily = featureKey && featureDaily?.key === featureKey ? featureDaily.points : report?.daily ?? [];

    const rows = useMemo(() => {
        const list = (report?.features ?? []).filter((f) => !area || areaOf(f.feature) === area);
        const score = (f: FeatureStat) =>
            sort === "clicks" ? f.clicks : sort === "uniqueUsers" ? f.uniqueUsers : change(f.clicks, f.previousClicks) ?? -Infinity;
        return [...list].sort((a, b) => score(b) - score(a));
    }, [report, area, sort]);

    const maxClicks = Math.max(1, ...rows.map((r) => r.clicks));
    const active = report?.activeUsers ?? 0;
    const hints = useMemo(() => (report ? insights(report.features, report.activeUsers) : []), [report]);
    const pill = (on: boolean) =>
        `rounded-full px-3 py-1.5 text-sm font-semibold transition ${on ? "bg-slate-900 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100"}`;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <header className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
                    <div>
                        <h1 className="text-lg font-bold">Feature usage</h1>
                        <p className="text-xs text-slate-500">Which features players click — to decide what to improve next</p>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                        <span className="hidden text-slate-500 sm:inline">{user?.fullName}</span>
                        <button type="button" onClick={logout} className="rounded-lg px-3 py-1.5 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100">
                            Log out
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-5">
                {/* Filters: one row above everything they affect */}
                <div className="flex flex-wrap items-center gap-2">
                    <div role="group" aria-label="Period" className="flex gap-1.5">
                        {PERIODS.map((d) => (
                            <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={pill(days === d)}>
                                {d} days
                            </button>
                        ))}
                    </div>
                    <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
                        Role
                        <select value={role} onChange={(e) => setRole(e.target.value as UserRole | "")} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm">
                            {ROLES.map((r) => <option key={r} value={r}>{r ? r.charAt(0) + r.slice(1).toLowerCase() : "All roles"}</option>)}
                        </select>
                    </label>
                </div>

                {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">Couldn't load usage: {error}</p>}

                <section aria-label="Totals" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <StatTile
                        label="Total clicks"
                        value={report ? fmt(report.totalClicks) : "…"}
                        foot={report && <><Change cur={report.totalClicks} prev={report.previousTotalClicks} /> vs previous {days} days</>}
                    />
                    <StatTile label="Active users" value={report ? fmt(active) : "…"} foot="clicked at least one feature" />
                    <StatTile
                        label="Clicks per user"
                        value={report && active ? (report.totalClicks / active).toFixed(1) : "–"}
                        foot={report && `${report.features.filter((f) => f.clicks > 0).length} features used`}
                    />
                </section>

                {hints.length > 0 && (
                    <section aria-label="What to improve" className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {hints.map((h) => (
                            <div key={h.tone} className={`rounded-xl border p-3 ${TONE[h.tone].cls}`}>
                                <p className="text-sm font-bold"><span aria-hidden="true">{TONE[h.tone].icon} </span>{h.title}</p>
                                <p className="mt-0.5 text-sm text-slate-700">{h.text}</p>
                            </div>
                        ))}
                    </section>
                )}

                <DailyChart points={daily} title={selected ? featureName(selected) : "all features"} />

                <section aria-label="Features" className="rounded-xl border border-slate-200 bg-white">
                    <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
                        <h2 className="mr-auto text-sm font-semibold">Features ranked</h2>
                        <div role="group" aria-label="Area" className="flex flex-wrap gap-1.5">
                            {AREAS.map((a) => (
                                <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)} className={pill(area === a)}>
                                    {a ? AREA_NAMES[a] : "All"}
                                </button>
                            ))}
                        </div>
                        {selected && (
                            <button type="button" onClick={() => setSelected(null)} className="text-sm font-semibold text-blue-700 hover:underline">
                                Clear chart selection
                            </button>
                        )}
                    </div>

                    {loading && !report ? (
                        <p className="p-6 text-center text-sm text-slate-500">Loading…</p>
                    ) : rows.length === 0 ? (
                        <p className="p-6 text-center text-sm text-slate-500">No clicks recorded in this period yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th scope="col" className="px-3 py-2 font-semibold">Feature</th>
                                        {([["clicks", "Clicks"], ["uniqueUsers", "Users · reach"], ["change", "Change"]] as [SortKey, string][]).map(([k, name]) => (
                                            <th key={k} scope="col" aria-sort={sort === k ? "descending" : "none"} className="px-3 py-2 font-semibold">
                                                <button type="button" onClick={() => setSort(k)} className={`uppercase tracking-wide ${sort === k ? "text-slate-900" : "hover:text-slate-700"}`}>
                                                    {name}{sort === k ? " ↓" : ""}
                                                </button>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.map((f) => {
                                        const isSel = selected === f.feature;
                                        return (
                                            <tr
                                                key={f.feature}
                                                onClick={() => setSelected(isSel ? null : f.feature)}
                                                className={`cursor-pointer border-t border-slate-100 ${isSel ? "bg-blue-50" : "hover:bg-slate-50"}`}
                                            >
                                                <th scope="row" className="px-3 py-2 text-left font-medium">
                                                    <span className="block">{featureName(f.feature)}</span>
                                                    <span className="block text-xs font-normal text-slate-500">
                                                        {AREA_NAMES[areaOf(f.feature)] ?? areaOf(f.feature)} · <code>{f.feature}</code>
                                                    </span>
                                                </th>
                                                <td className="w-[40%] px-3 py-2">
                                                    <div className="flex items-center gap-2" title={`${fmt(f.clicks)} clicks`}>
                                                        <div className="h-3 flex-1">
                                                            <div className="h-full rounded-r bg-[#2563eb]" style={{ width: `${Math.max(1, (f.clicks / maxClicks) * 100)}%` }} />
                                                        </div>
                                                        <span className="w-14 text-right tabular-nums">{fmt(f.clicks)}</span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2 tabular-nums">
                                                    {fmt(f.uniqueUsers)}
                                                    <span className="text-slate-500"> · {active ? Math.round((f.uniqueUsers / active) * 100) : 0}%</span>
                                                </td>
                                                <td className="px-3 py-2 tabular-nums"><Change cur={f.clicks} prev={f.previousClicks} /></td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <p className="border-t border-slate-200 px-3 py-2 text-xs text-slate-500">
                        Reach = share of active users who clicked the feature. Change compares with the previous {days} days. Click a row to chart it.
                    </p>
                </section>
            </main>
        </div>
    );
}
