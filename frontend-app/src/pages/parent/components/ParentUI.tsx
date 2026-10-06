import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { BarChart3, Brain, Clock, Crown } from "lucide-react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import type { ChildProgress, ParentStudent } from "../parentTypes";
import { reviewProgressApi } from "../../../services/reviewProgressApi";
import { PLAY_LIMIT_CHOICES, playLimitApi } from "../../../services/playLimitApi";
import type { ReviewSummary } from "../../../services/reviewProgressApi";
import { formatDate, levelProgress } from "../parentUtils";

/** Round initial avatar. Decorative: the name is always rendered next to it. */
export function Avatar({
    label,
    premium = false,
    size = "md",
}: {
    label: string;
    premium?: boolean;
    size?: "md" | "lg";
}) {
    return (
        <div
            aria-hidden="true"
            className={`flex shrink-0 items-center justify-center rounded-full font-extrabold text-white ${
                size === "lg" ? "h-16 w-16 text-2xl" : "h-12 w-12 text-lg"
            } ${
                premium
                    ? "bg-gradient-to-b from-accent-pink to-[#8A2BE2]"
                    : "bg-gradient-to-b from-brand-400 to-brand"
            }`}
        >
            {label || "?"}
        </div>
    );
}

/** Small status chip. */
export function PlanBadge({ premium }: { premium: boolean }) {
    const { t } = useTranslation("parent");
    return premium ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-xs font-bold text-ink">
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            {t("common.premium")}
        </span>
    ) : (
        <span className="inline-flex items-center rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
            {t("common.free")}
        </span>
    );
}

/** Friendly, scannable card for one linked child. */
/** One labelled bar for the Memory block. */
function MemoryBar({ label, value, max }: { label: string; value: number; max: number }) {
    const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
    return (
        <div>
            <p className="mb-1 text-sm text-muted">{label}</p>
            <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
            </div>
        </div>
    );
}

/**
 * What the child remembers from the review games (Memory Trip / Memory Quiz). Loaded per child;
 * hidden when it can't be loaded (e.g. offline demo data).
 */
function ChildMemory({ studentId }: { studentId: string }) {
    const { t, i18n } = useTranslation("parent");
    const [memory, setMemory] = useState<ReviewSummary | null>(null);

    useEffect(() => {
        let cancelled = false;
        reviewProgressApi.forChild(studentId)
            .then((m) => !cancelled && setMemory(m))
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [studentId]);

    if (!memory) return null;
    const last = memory.lastPlayedAt ? formatDate(memory.lastPlayedAt, i18n.language) : null;
    return (
        <section aria-label={t("children.memory.title")} className="mt-5 space-y-3 rounded-2xl bg-emerald-50/60 p-4">
            <h4 className="flex items-center gap-2 text-sm font-extrabold text-ink">
                <Brain className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                {t("children.memory.title")}
            </h4>
            {memory.placesLearned + memory.thingsLearned === 0 ? (
                <p className="text-sm text-muted">{t("children.memory.nothingYet")}</p>
            ) : (
                <>
                    <MemoryBar label={t("children.memory.places", { remembered: memory.placesRemembered, learned: memory.placesLearned })} value={memory.placesRemembered} max={memory.placesLearned} />
                    <MemoryBar label={t("children.memory.things", { mastered: memory.thingsMastered, learned: memory.thingsLearned })} value={memory.thingsMastered} max={memory.thingsLearned} />
                    <p className="text-xs text-muted">
                        {t("children.memory.week", { count: memory.sessionsThisWeek })}
                        {last ? ` · ${t("children.memory.last", { date: last })}` : ` · ${t("children.memory.never")}`}
                    </p>
                </>
            )}
        </section>
    );
}

/** Daily play-time limit for the child (the game reminds gently once it is reached). */
function ChildPlayTime({ studentId, name }: { studentId: string; name: string }) {
    const { t } = useTranslation("parent");
    const [minutes, setMinutes] = useState<number | null | undefined>(undefined);
    const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

    useEffect(() => {
        let cancelled = false;
        playLimitApi.forChild(studentId)
            .then((l) => !cancelled && setMinutes(l.dailyMinutes))
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [studentId]);

    if (minutes === undefined) return null;
    const id = `play-limit-${studentId}`;

    const change = async (value: string) => {
        const next = value === "" ? null : Number(value);
        setStatus("saving");
        try {
            const saved = await playLimitApi.set(studentId, next);
            setMinutes(saved.dailyMinutes);
            setStatus("saved");
        } catch {
            setStatus("error");
        }
    };

    return (
        <div className="mt-4">
            <label htmlFor={id} className="mb-1 flex items-center gap-2 text-sm font-semibold text-ink">
                <Clock className="h-4 w-4 text-brand" aria-hidden="true" />
                {t("children.playTime.label")}
            </label>
            <div className="flex flex-wrap items-center gap-3">
                <select
                    id={id}
                    value={minutes ?? ""}
                    onChange={(e) => void change(e.target.value)}
                    disabled={status === "saving"}
                    aria-describedby={`${id}-help`}
                    className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                >
                    <option value="">{t("children.playTime.off")}</option>
                    {PLAY_LIMIT_CHOICES.map((m) => (
                        <option key={m} value={m}>{t("children.playTime.minutes", { count: m })}</option>
                    ))}
                </select>
                <span role="status" className="text-xs text-muted">
                    {status === "saved" ? t("children.playTime.saved") : status === "error" ? t("children.playTime.error") : ""}
                </span>
            </div>
            <p id={`${id}-help`} className="mt-1 text-xs text-muted">{t("children.playTime.help", { name })}</p>
        </div>
    );
}

/** The child's game level and an XP bar toward the next level. */
export function ChildLevel({
    name,
    progress,
    size = "md",
}: {
    name: string;
    progress: ChildProgress | null;
    size?: "md" | "lg";
}) {
    const { t, i18n } = useTranslation("parent");

    if (!progress) {
        return <p className="text-sm text-muted">{t("level.unavailable")}</p>;
    }

    const { percent, xpIntoLevel, xpForLevel, maxed } = levelProgress(progress);
    const status = maxed
        ? t("level.max")
        : t("level.toNext", { xp: xpIntoLevel, needed: xpForLevel, next: progress.level + 1 });

    return (
        <div>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className={`font-display font-extrabold text-ink ${size === "lg" ? "text-4xl" : "text-lg"}`}>
                    {t("level.level", { level: progress.level })}
                </span>
                <span className="text-sm font-semibold text-muted">{status}</span>
            </div>
            <div
                role="progressbar"
                aria-label={t("level.barLabel", { name, level: progress.level })}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={status}
                className={`overflow-hidden rounded-full bg-slate-100 ${size === "lg" ? "h-3" : "h-2.5"}`}
            >
                <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-muted">
                {t("level.totalXp", { xp: progress.totalXp.toLocaleString(i18n.language) })}
            </p>
        </div>
    );
}

export function ChildCard({
    student,
    onUpgrade,
    onViewReport,
}: {
    student: ParentStudent;
    onUpgrade: () => void;
    onViewReport: () => void;
}) {
    const { t, i18n } = useTranslation("parent");
    const premium = student.subscription === "premium";
    const linked = formatDate(student.linkedDate, i18n.language);

    return (
        <article className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
                <Avatar label={student.avatarText} premium={premium} size="lg" />
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-lg font-extrabold text-ink">{student.name}</h3>
                        <PlanBadge premium={premium} />
                    </div>
                    {student.username && (
                        <p className="mt-0.5 break-all text-sm text-muted">
                            {t("common.username", { username: student.username })}
                        </p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-ink">
                        {premium ? t("children.statusPremium") : t("children.statusFree")}
                    </p>
                    {linked && <p className="text-sm text-muted">{t("children.linkedSince", { date: linked })}</p>}
                </div>
            </div>

            <div className="mt-5">
                <ChildLevel name={student.name} progress={student.progress} />
            </div>

            <ChildMemory studentId={student.id} />
            <ChildPlayTime studentId={student.id} name={student.name} />

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button variant="secondary" onClick={onViewReport} className="flex-1">
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    {t("children.viewReport")}
                </Button>
                {!premium && (
                    <Button onClick={onUpgrade} className="flex-1">
                        <Crown className="h-4 w-4" aria-hidden="true" />
                        {t("children.upgrade")}
                    </Button>
                )}
            </div>
        </article>
    );
}

/** Switch toggle with a visible label. */
export function ToggleRow({
    label,
    checked,
    disabled,
    onChange,
}: {
    label: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (value: boolean) => void;
}) {
    return (
        <div className="flex min-h-[56px] items-center justify-between gap-4 border-b border-slate-100 py-2 last:border-b-0">
            <span className="text-base font-medium text-ink">{label}</span>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative h-8 w-14 shrink-0 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 disabled:opacity-60 ${
                    checked ? "bg-brand" : "bg-slate-400"
                }`}
            >
                <span
                    aria-hidden="true"
                    className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                        checked ? "left-7" : "left-1"
                    }`}
                />
            </button>
        </div>
    );
}

/** Titled settings block. */
export function SectionCard({
    title,
    description,
    children,
    className = "",
}: {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
            <h2 className="text-lg font-extrabold text-ink">{title}</h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
            <div className="mt-5">{children}</div>
        </section>
    );
}
