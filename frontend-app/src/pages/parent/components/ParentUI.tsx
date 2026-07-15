import type { ReactNode } from "react";
import {
    Bell,
    Check,
    CreditCard,
    HandHeart,
    LockKeyhole,
    Trophy,
} from "lucide-react";

export function Avatar({
    label,
    color = "blue",
}: {
    label: string;
    color?: "blue" | "pink";
}) {
    return (
        <div
            className={`flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full text-[42px] font-extrabold text-white ${color === "pink"
                    ? "bg-gradient-to-b from-[#FB50DA] to-[#A658FB]"
                    : "bg-gradient-to-b from-[#8DD7FF] to-[#1455E2]"
                }`}
        >
            {label}
        </div>
    );
}

export function Pill({
    children,
    tone,
}: {
    children: ReactNode;
    tone: "free" | "premium";
}) {
    return (
        <span
            className={`rounded-full px-9 py-2 text-[16px] ${tone === "premium"
                    ? "border border-[#F5B8FF] bg-[#FFE8FF] text-[#FB50DA]"
                    : "bg-[#D9D9D9] text-black"
                }`}
        >
            {children}
        </span>
    );
}

export function StudentFollowCard({
    statusTitle,
    avatar,
    name,
    subscription,
    onUpgrade,
    onViewReport,
    username,
}: {
    statusTitle: string;
    avatar: string;
    name: string;
    username?: string;
    subscription: "free" | "premium";
    onUpgrade?: () => void;
    onViewReport?: () => void;
}) {
    const premium = subscription === "premium";

    return (
        <article className="rounded-[28px] bg-white px-8 py-8 text-black">
            <h3
                className={`text-[26px] font-extrabold ${premium ? "text-[#E64AF2]" : "text-black"
                    }`}
            >
                {statusTitle}
            </h3>

            <div className="mt-5 flex items-center gap-5">
                <Avatar label={avatar} color={premium ? "pink" : "blue"} />

                <div>
                    <h4 className="text-[26px] font-extrabold text-[#002DAC]">
                        {name}
                    </h4>
                    {username && (
                        <p className="text-[16px] text-gray-500">@{username}</p>
                    )}
                </div>

                <div className="ml-auto flex items-center gap-4">
                    <Pill tone={premium ? "premium" : "free"}>
                        {premium ? "Premium" : "Free"}
                    </Pill>

                    {!premium && (
                        <>
                            <button
                                type="button"
                                onClick={onViewReport}
                                className="rounded-full border border-[#1D5DE8] px-9 py-2 text-[16px] font-medium text-[#002DAC]"
                            >
                                View report
                            </button>

                            <button
                                type="button"
                                onClick={onUpgrade}
                                className="rounded-full bg-[#C2FE47] px-9 py-2 text-[16px] font-semibold text-black"
                            >
                                Buy Premium
                            </button>
                        </>
                    )}

                    {premium && (
                        <button
                            type="button"
                            onClick={onViewReport}
                            className="rounded-full border border-[#1D5DE8] px-9 py-2 text-[16px] font-medium text-[#002DAC]"
                        >
                            View report AI
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

export function PremiumStudentCard({
    title,
    avatar,
    name,
    premium,
    onBuy,
    username,
}: {
    title: string;
    avatar: string;
    name: string;
    username?: string;
    premium: boolean;
    onBuy?: () => void;
}) {
    return (
        <div className="rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] p-14">
            <div className="rounded-[28px] border border-white/25 bg-white/15 px-8 py-8 text-white">
                <h3 className="text-[26px] font-extrabold">{title}</h3>

                <div className="mt-5 flex items-center gap-6">
                    <Avatar label={avatar} color={premium ? "pink" : "blue"} />

                    <div>
                        <h4 className="text-[28px] font-extrabold">{name}</h4>
                        {username && (
                            <p className="text-[16px] text-white/80">@{username}</p>
                        )}
                        <p className="text-[16px]">Role: Student</p>
                    </div>

                    <div className="ml-auto flex items-center gap-8">
                        <Pill tone={premium ? "premium" : "free"}>
                            {premium ? "Premium" : "Free"}
                        </Pill>

                        {premium ? (
                            <Check
                                size={62}
                                strokeWidth={4}
                                className="text-[#C2FE47]"
                            />
                        ) : (
                            <button
                                type="button"
                                onClick={onBuy}
                                className="rounded-full bg-[#C2FE47] px-8 py-2 text-[18px] text-black"
                            >
                                Buy Premium
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export function PlanCard({
    title,
    price,
    period,
    desc,
    button,
    popular,
    gradient,
    current,
    onClick,
}: {
    title: string;
    price: string;
    period?: string;
    desc: string;
    button: string;
    popular?: boolean;
    gradient?: boolean;
    current?: boolean;
    onClick?: () => void;
}) {
    return (
        <div className="relative">
            {popular && (
                <span className="absolute -top-4 left-8 z-10 rounded-full bg-[#C2FE47] px-5 py-2 text-[16px] text-black">
                    Most Popular
                </span>
            )}

            <div
                className={`flex min-h-[278px] flex-col rounded-[18px] p-7 shadow ${gradient
                        ? "bg-[linear-gradient(180deg,#010119_4%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]"
                        : "bg-[#000843]"
                    }`}
            >
                <h3 className="text-[24px] text-[#C2FE47]">{title}</h3>

                <div className="mt-3 flex flex-wrap items-end gap-1">
                    <span className="whitespace-nowrap text-[32px] font-extrabold text-[#FB50DA]">
                        {price}
                    </span>

                    {period && (
                        <span className="pb-1 text-[14px] text-white">
                            {period}
                        </span>
                    )}
                </div>

                <p className="mt-5 whitespace-pre-line text-[14px] leading-6 text-white">
                    {desc}
                </p>

                <button
                    type="button"
                    onClick={onClick}
                    className={`mt-auto w-fit rounded-full px-10 py-3 text-[20px] shadow ${current
                            ? "bg-white text-black"
                            : "bg-[#C2FE47] text-black hover:scale-[1.03]"
                        }`}
                >
                    {button}
                </button>
            </div>
        </div>
    );
}

export function PaymentButton({ children }: { children: ReactNode }) {
    return (
        <button className="h-[60px] rounded-[10px] border border-white/25 bg-white/10 text-[16px]">
            {children}
        </button>
    );
}

export function LabelInput({
    label,
    placeholder,
    value,
    onChange,
}: {
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="mt-3 block">
            <span className="text-[16px]">{label}</span>

            <input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className="mt-2 h-[60px] w-full rounded-[10px] border border-white/20 bg-white/10 px-5 text-[24px] outline-none placeholder:text-white/35"
            />
        </label>
    );
}

export function SummaryRow({
    label,
    value,
    bold,
}: {
    label: string;
    value: string;
    bold?: boolean;
}) {
    return (
        <div
            className={`mt-4 flex justify-between border-b border-black/10 pb-2 text-[16px] ${bold ? "font-extrabold" : ""
                }`}
        >
            <span>{label}</span>
            <span>{value}</span>
        </div>
    );
}

export function DiaryItem({
    time,
    children,
}: {
    time: string;
    children: ReactNode;
}) {
    return (
        <div className="flex gap-3">
            <span className="mt-1 h-4 w-4 rounded-full bg-[#E64AF2]" />

            <div>
                <p className="text-[#5A5A5A]">{time}</p>
                <p className="ml-6">{children}</p>
            </div>
        </div>
    );
}

export function ActivityIcon({ type }: { type: "praise" | "reminder" | "badge" }) {
    if (type === "praise") return <HandHeart />;
    if (type === "reminder") return <Bell />;
    return <Trophy />;
}

export function ActivityItem({
    icon,
    text,
    time,
}: {
    icon: ReactNode;
    text: string;
    time: string;
}) {
    return (
        <div className="mt-6 flex gap-5 border-b border-[#A7B8ED] pb-5">
            <div className="text-[#E64AF2]">{icon}</div>

            <div>
                <p className="text-[17px] text-black">{text}</p>
                <p className="mt-1 text-[16px] text-[#5A5A5A]">{time}</p>
            </div>
        </div>
    );
}

export function BadgeIcon({
    label,
    tone,
    unlocked,
}: {
    label: string;
    tone: "gold" | "pink" | "locked";
    unlocked: boolean;
}) {
    return (
        <div className="text-center">
            <div
                className={`flex h-[86px] w-[86px] items-center justify-center rounded-full ${unlocked ? "bg-white" : "bg-white/40 blur-[1px]"
                    }`}
            >
                {unlocked ? (
                    <Trophy
                        size={46}
                        className={tone === "gold" ? "text-[#FFC400]" : "text-[#E64AF2]"}
                    />
                ) : (
                    <LockKeyhole size={42} className="text-[#E64AF2]" />
                )}
            </div>

            <p className="mt-3 text-[12px] text-[#626262]">{label}</p>
        </div>
    );
}

export function SettingsCard({
    title,
    children,
    className = "",
    blue,
}: {
    title: string;
    children: ReactNode;
    className?: string;
    blue?: boolean;
}) {
    return (
        <div className={`rounded-[24px] bg-white p-6 text-black ${className}`}>
            <h3 className={`text-[26px] ${blue ? "text-[#002DAC]" : "text-black"}`}>
                {title}
            </h3>

            {children}
        </div>
    );
}

export function SmallInput({
    label,
    placeholder,
    value,
    onChange,
    type = "text",
}: {
    label: string;
    placeholder?: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <label className="mt-4 block">
            <span className="text-[16px] text-black">{label}</span>

            <input
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                className="mt-2 h-[36px] w-full rounded-[6px] bg-[#E9E9E9] px-5 text-[12px] outline-none placeholder:text-[#777]"
            />
        </label>
    );
}

export function ToggleRow({
    label,
    checked,
    onChange,
}: {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="mt-5 flex items-center justify-between border-b border-black/10 pb-5">
            <span className="text-[24px]">{label}</span>

            <button
                type="button"
                onClick={() => onChange(!checked)}
                className={`relative h-[24px] w-[58px] rounded-full transition ${checked
                        ? "bg-gradient-to-r from-[#FB50DA] to-[#AA65F8]"
                        : "bg-gray-300"
                    }`}
            >
                <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${checked ? "right-1" : "left-1"
                        }`}
                />
            </button>
        </div>
    );
}

export function PaymentTitleIcon() {
    return <CreditCard size={26} className="text-[#C2FE47]" />;
}