import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";

import GameButton from "../skin/GameButton";
import { skinStyle } from "../skin/SkinFrame";
import { buttonPiece, UI_SPRITES } from "../skin/uiSkin";
import Modal from "../../ui/Modal";
import type { DailyDay, DailyGrant, DailyState } from "../../../services/dailyApi";
import GameIcon from "../skin/GameIcon";
import type { GameIconName } from "../skin/gameIcons";
import ChestIcon from "./ChestIcon";
import { MASCOT, PETALS } from "./dailyAssets";
import StreakShields from "./StreakShields";

type Props = {
    open: boolean;
    state: DailyState;
    claiming: boolean;
    onClaim: () => Promise<DailyState | undefined>;
    onClose: () => void;
};

/** Falling blossom petals (existing /vfx art) shown after a successful claim. */
function PetalBurst() {
    const petals = useMemo(
        () =>
            Array.from({ length: 14 }, (_, i) => ({
                src: PETALS[i % PETALS.length],
                left: 4 + ((i * 37) % 92),
                delay: (i % 7) * 0.22,
                size: 22 + ((i * 13) % 20),
                drift: (i % 2 === 0 ? 1 : -1) * (30 + ((i * 17) % 50)),
                spin: 180 + ((i * 53) % 260),
            })),
        []
    );
    return (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {petals.map((p, i) => (
                <img
                    key={i}
                    src={p.src}
                    alt=""
                    width={p.size}
                    height={p.size}
                    className="absolute top-0 animate-petal-fall opacity-0"
                    style={
                        {
                            left: `${p.left}%`,
                            width: p.size,
                            height: p.size,
                            animationDelay: `${p.delay}s`,
                            "--petal-drift": `${p.drift}px`,
                            "--petal-spin": `${p.spin}deg`,
                        } as CSSProperties
                    }
                />
            ))}
        </div>
    );
}

/** Same pictures as the shop's helpers. */
const HELPER_ICON: Record<string, GameIconName> = { SPARKLE_HINT: "target", STREAK_SHIELD: "shield", WONDER_WHISPER: "star" };

/** Short label for what a login day gives ("20 Paw Coins", "Sparkle hint", "Gold frame"). */
// eslint-disable-next-line react-refresh/only-export-components
export function useGiftLabel() {
    const { t } = useTranslation("game");
    const { t: tShop } = useTranslation("shop");
    return (code: string | null, amount: number) =>
        code ? tShop(`items.${code}.name`) : t("daily.gift.coins", { count: amount });
}

export function DayTile({ day: d, large = false }: { day: DailyDay; large?: boolean }) {
    const { t } = useTranslation("game");
    const giftLabel = useGiftLabel();
    const { day, status } = d;
    const isToday = status === "TODAY";
    const claimed = status === "CLAIMED";
    const isChest = d.rewardKind === "CHEST";
    const iconSize = large ? 44 : 26;
    // What the tile shows under the picture: coins count, "+1" helper, or "New frame!" in the chest.
    const amount = d.rewardKind === "COINS" || (isChest && !d.rewardCode) ? `+${d.rewardAmount}` : isChest ? (large ? t("daily.gift.newFrame") : "") : "+1";
    // Pack tiles: today = glossy yellow, claimed = green, upcoming = grey.
    const piece = buttonPiece(isToday ? "yellow" : claimed ? "green" : "grey", "square", isToday ? "depth_gloss" : "depth_flat", large ? 0.5 : 0.35);

    return (
        <li
            aria-label={`${t("daily.day", { n: day })}, ${giftLabel(d.rewardCode, d.rewardAmount)}, ${t(`daily.dayStatus.${status}`)}`}
            className={[
                "relative flex flex-col items-center text-center",
                large ? "min-h-[116px]" : "min-h-[78px]",
                isChest && large ? "col-span-3 sm:col-span-1" : "",
                isToday ? "-translate-y-0.5" : "",
            ].join(" ")}
            style={skinStyle(piece)}
        >
            <span
                aria-hidden="true"
                className={`whitespace-nowrap font-extrabold uppercase leading-none ${large ? "text-xs" : "text-[11px]"} ${
                    isToday ? "text-[#4a2c00]" : claimed ? "text-[#0b3d22]" : "text-[#3b3f58]"
                }`}
            >
                {large ? t("daily.day", { n: day }) : day}
            </span>
            <span className={`flex w-full flex-1 items-center justify-center ${claimed ? "opacity-70" : ""}`}>
                {isChest ? (
                    <ChestIcon open={claimed} className={large ? "h-14 w-14" : "h-8 w-8"} />
                ) : (
                    <GameIcon
                        name={d.rewardKind === "ITEM" && d.rewardCode ? HELPER_ICON[d.rewardCode] ?? "gift" : "pawCoin"}
                        size={iconSize}
                        className="drop-shadow-[0_2px_2px_rgba(0,0,0,0.35)]"
                    />
                )}
            </span>
            <span
                aria-hidden="true"
                className={`inline-flex items-center gap-0.5 font-extrabold leading-none tabular-nums ${large ? "text-xs" : "text-[11px]"} ${
                    isToday ? "text-[#4a2c00]" : claimed ? "text-[#0b3d22]" : "text-[#3b3f58]"
                }`}
            >
                {amount}
            </span>
            {claimed && (
                <img src={UI_SPRITES.checkGreen} alt="" aria-hidden="true" className="absolute -right-1.5 -top-1.5 h-5 w-5" />
            )}
            {status === "UPCOMING" && (
                <GameIcon name="lock" size={16} className="absolute -right-1 -top-1" />
            )}
        </li>
    );
}

export default function DailyLoginModal({ open, state, claiming, onClaim, onClose }: Props) {
    const { t } = useTranslation("game");
    const giftLabel = useGiftLabel();
    const [granted, setGranted] = useState<DailyGrant | null>(null);
    const [shieldsUsed, setShieldsUsed] = useState(0);
    const [error, setError] = useState(false);

    const claimedNow = granted !== null;
    const streak = state.login.streak;

    async function handleClaim() {
        setError(false);
        try {
            const next = await onClaim();
            if (next?.login.granted) {
                setGranted(next.login.granted);
                setShieldsUsed(next.login.shieldsUsed);
            }
        } catch {
            setError(true);
        }
    }

    return (
        <Modal
            open={open}
            title={t(claimedNow ? "daily.modal.claimedTitle" : "daily.modal.title")}
            onClose={onClose}
            size="lg"
            tone="game"
            footer={
                claimedNow ? (
                    <GameButton color="green" onClick={onClose}>
                        {t("daily.modal.continue")}
                    </GameButton>
                ) : (
                    <>
                        <GameButton color="grey" onClick={onClose}>
                            {t("daily.modal.later")}
                        </GameButton>
                        <GameButton
                            color="yellow"
                            loading={claiming}
                            disabled={!state.login.canClaim}
                            icon={<GameIcon name="gift" size={20} />}
                            onClick={() => void handleClaim()}
                        >
                            {t("daily.claimGift")}
                        </GameButton>
                    </>
                )
            }
        >
            <div className="relative">
                {claimedNow && <PetalBurst />}

                <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                    <img
                        src={MASCOT}
                        alt=""
                        width={120}
                        height={148}
                        className="h-[148px] w-[120px] shrink-0 object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.25)]"
                    />
                    <div className="text-center sm:text-left">
                        <p className="text-lg font-extrabold">{t("daily.modal.greeting")}</p>
                        <p className="mt-1 text-sm text-[#3b3f58]">{t("daily.loginSubtitle")}</p>
                        {claimedNow ? (
                            <p className="mt-3 inline-block animate-pop-in px-4 py-1.5 text-xl font-black text-[#4a2c00]" style={skinStyle(buttonPiece("yellow", "rectangle", "depth_gloss"))}>
                                <GameIcon name="gift" size={24} className="-ml-1 mr-1 align-[-5px]" />
                                {granted && (granted.coinsInstead > 0
                                    ? t("daily.modal.gainedInstead", { item: giftLabel(granted.code, 1), coins: granted.coinsInstead })
                                    : granted.kind === "CHEST" && granted.code
                                        ? t("daily.modal.gainedFrame", { name: giftLabel(granted.code, 1) })
                                        : t("daily.modal.gained", { gift: giftLabel(granted.code, granted.amount) }))}
                            </p>
                        ) : (
                            <p className="mt-3 inline-flex items-center gap-2 px-3 py-0.5 text-sm font-bold text-[#b45309]" style={skinStyle("field")}>
                                {streak > 0 ? t("daily.streak", { count: streak }) : t("daily.noStreak")}
                            </p>
                        )}
                        <div className="mt-2 flex justify-center sm:justify-start">
                            <StreakShields count={state.login.shields} max={state.login.maxShields} showLabel />
                        </div>
                    </div>
                </div>

                {!claimedNow && state.login.missedDaysCovered > 0 && (
                    <p className="mt-4 rounded-lg bg-[#dbeafe] px-3 py-2 text-center text-sm font-bold text-[#1e3a8a]">
                        {t("daily.shields.willCover", { count: state.login.missedDaysCovered, streak })}
                    </p>
                )}
                {claimedNow && shieldsUsed > 0 && (
                    <p className="mt-4 animate-pop-in rounded-lg bg-[#dbeafe] px-3 py-2 text-center text-sm font-extrabold text-[#1e3a8a]">
                        {t("daily.shields.saved", { count: shieldsUsed })}
                    </p>
                )}

                <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-7">
                    {state.login.week.map((d) => (
                        <DayTile key={d.day} day={d} large />
                    ))}
                </ul>

                {claimedNow && (
                    <p role="status" className="mt-4 text-center text-sm font-semibold text-[#3b3f58]">
                        {t("daily.modal.streakNow", { count: state.login.streak, next: (state.login.streak % 7) + 1 })}
                    </p>
                )}
                {error && (
                    <p role="alert" className="mt-4 text-center text-sm font-bold text-[#b91c1c]">
                        {t("daily.claimError")}
                    </p>
                )}
            </div>
        </Modal>
    );
}
