import type { ReactNode } from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Bell,
    BookOpenCheck,
    Check,
    ChevronLeft,
    CreditCard,
    Crown,
    FileText,
    Globe2,
    HandHeart,
    LockKeyhole,
    Trophy,
    UserRound,
    UsersRound,
} from "lucide-react";

import Logo from "../assets/LOGO.svg";
import Rocket from "../assets/May_Bay.svg";

type ParentTab = "children" | "reports" | "subscription" | "profile";
type SubscriptionView =
    | "plans"
    | "payment-month"
    | "payment-year"
    | "success-month"
    | "success-year";

const tabs: { key: ParentTab; label: string }[] = [
    { key: "children", label: "CHILDREN" },
    { key: "reports", label: "REPORTS" },
    { key: "subscription", label: "SUBSCRIPTION" },
    { key: "profile", label: "PROFILE" },
];

export default function ParentDashboard() {
    const [activeTab, setActiveTab] = useState<ParentTab>("children");
    const [subscriptionView, setSubscriptionView] =
        useState<SubscriptionView>("plans");

    const openSubscription = () => {
        setActiveTab("subscription");
        setSubscriptionView("plans");
    };

    return (
        <div className="min-h-screen bg-white text-[#061C5F]">
            <ParentHeader />

            <main className="mx-auto w-full max-w-[1440px] px-8 pb-12">
                {activeTab === "subscription" && subscriptionView !== "plans" && (
                    <button
                        type="button"
                        onClick={() => setSubscriptionView("plans")}
                        className="mt-10 flex items-center gap-3 text-[20px] font-medium text-black"
                    >
                        <ChevronLeft size={42} fill="black" strokeWidth={0} />
                        Back
                    </button>
                )}

                <h1 className="mt-10 text-center text-[40px] font-extrabold text-[#002DAC]">
                    Welcome , Nguyen Van A
                </h1>

                <DashboardTabs activeTab={activeTab} onChange={setActiveTab} />

                {activeTab === "children" && (
                    <ChildrenTab onUpgrade={openSubscription} />
                )}

                {activeTab === "reports" && <ReportsTab />}

                {activeTab === "subscription" && (
                    <SubscriptionTab
                        view={subscriptionView}
                        setView={setSubscriptionView}
                    />
                )}

                {activeTab === "profile" && <ProfileTab />}
            </main>

            <ParentFooter />
        </div>
    );
}

function ParentHeader() {
    return (
        <header className="h-[110px] bg-[#000843] text-white">
            <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-6 xl:px-0">
                <Link to="/" className="flex items-center">
                    <img src={Logo} alt="PAW&PATHS" className="h-[58px]" />
                </Link>

                <div className="flex items-center gap-6">
                    <div className="hidden items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-[16px] md:flex">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-b from-[#8DD7FF] to-[#1455E2] font-extrabold">
                            A
                        </span>
                        Nguyễn Văn A
                    </div>

                    <span className="rounded-full bg-[#C2FE47] px-7 py-2 text-[16px] font-semibold text-[#002DAC]">
                        Parent
                    </span>

                    <Globe2 size={28} className="text-[#C2FE47]" />
                </div>
            </div>
        </header>
    );
}

function ParentFooter() {
    return (
        <footer className="bg-[#002DAC] py-8 text-center text-[16px] text-white">
            © 2026 Paws-Path. All rights reserved.
        </footer>
    );
}

function DashboardTabs({
    activeTab,
    onChange,
}: {
    activeTab: ParentTab;
    onChange: (tab: ParentTab) => void;
}) {
    return (
        <div className="mx-auto mt-10 grid max-w-[1240px] grid-cols-4 gap-6">
            {tabs.map((tab) => {
                const active = tab.key === activeTab;

                return (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => onChange(tab.key)}
                        className="relative"
                    >
                        <div
                            className={`h-[70px] rounded-[24px] text-[16px] font-extrabold text-white transition ${active
                                    ? "bg-[#1D5DE8]"
                                    : "bg-[#84A7EF] hover:bg-[#6E96ED]"
                                }`}
                        >
                            <span className="flex h-full items-center justify-center">
                                {tab.label}
                            </span>
                        </div>

                        {active && (
                            <div className="absolute left-1/2 top-[76px] h-0 w-0 -translate-x-1/2 border-l-[18px] border-r-[18px] border-t-[22px] border-l-transparent border-r-transparent border-t-[#1D5DE8]" />
                        )}
                    </button>
                );
            })}
        </div>
    );
}

function ChildrenTab({ onUpgrade }: { onUpgrade: () => void }) {
    return (
        <section className="mt-14 rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] px-16 py-12">
            <h2 className="text-[28px] font-medium text-white">
                List of students you are following
            </h2>

            <div className="mt-10 space-y-10">
                <StudentFollowCard
                    statusTitle="Account needs upgrading"
                    avatar="B"
                    name="Nguyen Van B"
                    badge="Free"
                    needsUpgrade
                    onUpgrade={onUpgrade}
                />

                <StudentFollowCard
                    statusTitle="Account has been upgraded."
                    avatar="C"
                    name="Nguyen Van C"
                    badge="Premium"
                    premium
                />

                <div className="w-[610px] rounded-[28px] bg-white p-9 shadow-[0_6px_12px_rgba(0,0,0,0.25)]">
                    <h3 className="text-[26px] font-medium text-black">
                        Add more students
                    </h3>

                    <div className="mt-5 flex gap-4">
                        <input
                            placeholder="Invite code"
                            className="h-[50px] flex-1 rounded-[14px] border border-[#FB50DA] px-8 text-[16px] outline-none placeholder:text-[#8A8A8A]"
                        />

                        <button className="h-[50px] w-[170px] rounded-full bg-gradient-to-r from-[#3EA7FE] to-[#1455E2] text-white">
                            Link
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

function StudentFollowCard({
    statusTitle,
    avatar,
    name,
    badge,
    needsUpgrade,
    premium,
    onUpgrade,
}: {
    statusTitle: string;
    avatar: string;
    name: string;
    badge: string;
    needsUpgrade?: boolean;
    premium?: boolean;
    onUpgrade?: () => void;
}) {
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

                <h4 className="text-[26px] font-extrabold text-[#002DAC]">{name}</h4>

                <div className="ml-auto flex items-center gap-4">
                    <Pill tone={premium ? "premium" : "free"}>{badge}</Pill>

                    {needsUpgrade && (
                        <>
                            <button className="rounded-full border border-[#1D5DE8] px-9 py-2 text-[16px] font-medium text-[#002DAC]">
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
                        <button className="rounded-full border border-[#1D5DE8] px-9 py-2 text-[16px] font-medium text-[#002DAC]">
                            View report AI
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

function ReportsTab() {
    return (
        <section className="mt-14 rounded-[44px] bg-gradient-to-b from-[#1D5DE8] to-[#3DA8FF] p-6">
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-[45%_1fr]">
                <div className="rounded-[28px] bg-white/95 p-7 shadow">
                    <h2 className="text-[28px] font-extrabold text-black">
                        Travel Diary
                    </h2>

                    <div className="mt-6 space-y-5 text-[18px] text-black">
                        <DiaryItem time="Today 19:24">
                            Your child has flown to South America on the 3D map.
                        </DiaryItem>
                        <DiaryItem time="Today 19:05">
                            Bé vừa mở khóa kiến thức về rừng <b>Amazon.</b>
                        </DiaryItem>
                        <DiaryItem time="Yesterday 20:02">
                            Nhận huy hiệu Thám hiểm Châu Phi.
                        </DiaryItem>
                        <DiaryItem time="2 days ago">
                            Hoàn thành nhiệm vụ tìm 3 loài động vật quý hiếm tại Châu Phi
                        </DiaryItem>
                    </div>
                </div>

                <div>
                    <div className="mb-6 flex items-center justify-between px-4">
                        <h2 className="text-[28px] font-extrabold text-white">
                            THÔNG BÁO TỪ NHÀ TRƯỜNG
                        </h2>

                        <button className="rounded-full bg-[#C2FE47] px-8 py-2 text-[16px] text-black">
                            Mua Premium
                        </button>
                    </div>

                    <div className="rounded-[28px] bg-white p-8 shadow">
                        <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                            RECENT ACTIVITIES
                        </h3>

                        <ActivityItem
                            icon={<HandHeart />}
                            text="Cô giáo Lan vừa gửi lời khen cho bé vì hoàn thành xuất sắc nhiệm vụ Châu Á."
                            time="2 giờ trước"
                        />
                        <ActivityItem
                            icon={<Bell />}
                            text="Nhắc nhở: bé chưa hoàn thành nhiệm vụ Khám phá 5 đại dương, hạn 20/07."
                            time="Hôm qua"
                        />
                        <ActivityItem
                            icon={<Trophy />}
                            text="Bé vừa nhận huy hiệu mới: Thám hiểm Châu Phi."
                            time="2 ngày trước"
                        />
                    </div>
                </div>

                <div className="rounded-[28px] bg-[#9CD1FF] p-7 shadow">
                    <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                        Collected badges
                    </h3>

                    <div className="mt-8 flex items-center gap-10">
                        {["Châu Phi", "Đại Dương", "Chưa mở khóa", "Chưa mở khóa"].map(
                            (item, index) => (
                                <div key={item + index} className="text-center">
                                    <div
                                        className={`flex h-[86px] w-[86px] items-center justify-center rounded-full ${index < 2 ? "bg-white" : "bg-white/40 blur-[1px]"
                                            }`}
                                    >
                                        {index < 2 ? (
                                            <Trophy
                                                size={46}
                                                className={index === 0 ? "text-[#FFC400]" : "text-[#E64AF2]"}
                                            />
                                        ) : (
                                            <LockKeyhole size={42} className="text-[#E64AF2]" />
                                        )}
                                    </div>
                                    <p className="mt-3 text-[12px] text-[#626262]">{item}</p>
                                </div>
                            ),
                        )}
                    </div>
                </div>

                <div className="rounded-[28px] bg-white p-8 shadow">
                    <h3 className="text-[26px] font-extrabold text-[#002DAC]">
                        June Summary Scorecard
                    </h3>
                    <p className="mt-4 text-[16px] text-[#5A5A5A]">● Xếp loại: Khá</p>
                    <div className="mt-3 text-[48px] font-extrabold text-black">
                        45/100
                    </div>
                    <div className="mt-4 h-3 rounded-full bg-gray-200">
                        <div className="h-full w-[45%] rounded-full bg-gradient-to-r from-[#FB50DA] to-[#B75BFF]" />
                    </div>
                    <p className="mt-3 text-[16px] text-[#5A5A5A]">
                        12/26 bài học hoàn thành
                    </p>
                </div>
            </div>
        </section>
    );
}

function DiaryItem({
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

function ActivityItem({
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

function SubscriptionTab({
    view,
    setView,
}: {
    view: SubscriptionView;
    setView: (view: SubscriptionView) => void;
}) {
    if (view === "payment-month" || view === "payment-year") {
        return (
            <PaymentView
                yearly={view === "payment-year"}
                onSuccess={() =>
                    setView(view === "payment-year" ? "success-year" : "success-month")
                }
                onBack={() => setView("plans")}
            />
        );
    }

    if (view === "success-month" || view === "success-year") {
        return (
            <PaymentSuccessView
                yearly={view === "success-year"}
                onBack={() => setView("plans")}
            />
        );
    }

    return (
        <section className="mt-14">
            <div className="space-y-6">
                <PremiumStudentCard
                    title="Account needs upgrading"
                    avatar="B"
                    name="Nguyễn Văn B"
                    premium={false}
                    onBuy={() => setView("payment-month")}
                />

                <PremiumStudentCard
                    title="Account has been upgraded."
                    avatar="C"
                    name="Nguyễn Văn C"
                    premium
                />
            </div>

            <div className="mx-auto mt-10 grid max-w-[900px] gap-5 md:grid-cols-3">
                <PlanCard
                    title="Free Trial"
                    price="0 đ"
                    desc="Track learning progress\nPerfect for students and parents."
                    button="Current"
                    current
                />

                <PlanCard
                    title="Premium Monthly"
                    price="149.000 đ"
                    period="/ monthly"
                    desc="AI Report\nExport Reports\nAdvanced Features"
                    button="Upgrade"
                    popular
                    gradient
                    onClick={() => setView("payment-month")}
                />

                <PlanCard
                    title="Premium Yearly"
                    price="1.490.000 đ"
                    period="/ yearly"
                    desc="Theo dõi tiến trình cơ bản.\nDành cho học sinh và phụ huynh."
                    button="Upgrade"
                    onClick={() => setView("payment-year")}
                />
            </div>
        </section>
    );
}

function PremiumStudentCard({
    title,
    avatar,
    name,
    premium,
    onBuy,
}: {
    title: string;
    avatar: string;
    name: string;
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
                        <p className="text-[16px]">Role: Student</p>
                    </div>

                    <div className="ml-auto flex items-center gap-8">
                        <Pill tone={premium ? "premium" : "free"}>
                            {premium ? "Premium" : "Free"}
                        </Pill>

                        {premium ? (
                            <Check size={62} strokeWidth={4} className="text-[#C2FE47]" />
                        ) : (
                            <button
                                type="button"
                                onClick={onBuy}
                                className="rounded-full bg-[#C2FE47] px-8 py-2 text-[18px] text-black"
                            >
                                Mua Premium
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function PlanCard({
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
                    {period && <span className="pb-1 text-[14px] text-white">{period}</span>}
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

function PaymentView({
    yearly,
    onSuccess,
    onBack,
}: {
    yearly: boolean;
    onSuccess: () => void;
    onBack: () => void;
}) {
    const price = yearly ? "1.490.000đ" : "149.000đ";
    const packageName = yearly ? "Premium yearly" : "Premium monthly";

    return (
        <section className="mt-14 rounded-t-[28px] bg-gradient-to-b from-[#000843] to-[#0736B8] px-24 py-12 text-white">
            <h2 className="text-[36px] font-extrabold text-[#FB50DA]">PAY</h2>
            <p className="mt-2 text-[28px] text-[#FB50DA]">
                Complete the payment to activate the Premium package for Nguyen Van B.
            </p>

            <div className="mt-10 grid gap-16 lg:grid-cols-[1fr_500px]">
                <div>
                    <h3 className="text-[28px] font-extrabold">Payment Method</h3>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                        <PaymentButton>VISA</PaymentButton>
                        <PaymentButton>PAYPAL</PaymentButton>
                    </div>

                    <h3 className="mt-6 text-[28px] font-extrabold">Card Information</h3>

                    <LabelInput label="Card number" placeholder="1234 5678 0125 9856" />

                    <div className="grid grid-cols-2 gap-3">
                        <LabelInput label="Expiration date" placeholder="MM/ YY" />
                        <LabelInput label="CVV" placeholder="123" />
                    </div>

                    <LabelInput label="Cardholder name" placeholder="NGUYEN VAN ABC" />
                    <LabelInput label="Email for receiving invoices" placeholder="abc@gmail.com" />

                    <p className="mt-4 text-[16px]">
                        *Payment information is encrypted and secure.
                    </p>
                </div>

                <div className="self-center rounded-[28px] bg-[#F5F7FF] p-10 text-[#061C5F]">
                    <h3 className="text-[18px] font-extrabold">Order Summary</h3>

                    <SummaryRow label="Package" value={packageName} />
                    <SummaryRow label="Enable for" value="Nguyễn Văn B" />
                    <SummaryRow label="Cycle" value={yearly ? "Yearly" : "Monthly"} />
                    <SummaryRow label="Package Price" value={price} />
                    <SummaryRow label="VAT" value="0đ" />
                    <SummaryRow label="TOTAL" value={price} bold />

                    <button
                        type="button"
                        onClick={onSuccess}
                        className={`mt-8 h-[42px] w-full rounded-full text-[16px] font-extrabold ${yearly
                                ? "bg-gradient-to-r from-[#FB50DA] to-[#AA65F8] text-white"
                                : "bg-[#C2FE47] text-black"
                            }`}
                    >
                        PAYMENT CONFIRMATION
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className="mt-4 h-[42px] w-full rounded-full border border-[#1455E2] text-[16px]"
                    >
                        Go back to choosing a package
                    </button>
                </div>
            </div>
        </section>
    );
}

function PaymentSuccessView({
    yearly,
    onBack,
}: {
    yearly: boolean;
    onBack: () => void;
}) {
    return (
        <section className="relative mt-14 overflow-hidden bg-[#0736B8] py-24">
            <img
                src={Rocket}
                alt=""
                className="absolute left-6 top-20 w-[210px] opacity-70"
            />
            <img
                src={Rocket}
                alt=""
                className="absolute right-6 top-20 w-[210px] scale-x-[-1] opacity-70"
            />

            <div className="relative z-10 mx-auto w-[880px] rounded-[28px] bg-white/20 p-12 text-center text-white shadow">
                <img src={Logo} alt="PAW&PATHS" className="mx-auto h-[46px]" />

                <Check size={80} strokeWidth={5} className="mx-auto mt-8 text-[#C2FE47]" />

                <h2
                    className={`mt-4 text-[36px] font-extrabold ${yearly ? "text-[#FB50DA]" : "text-[#C2FE47]"
                        }`}
                >
                    PAYMENT SUCCESSFUL
                </h2>

                <p className="mt-6 text-[26px] font-extrabold">
                    The{" "}
                    <span className={yearly ? "text-[#FB50DA]" : "text-[#C2FE47]"}>
                        {yearly ? "Premium Yearly" : "Premium Monthly"}
                    </span>{" "}
                    plan has been activated for{" "}
                    <span className={yearly ? "text-[#FB50DA]" : "text-[#C2FE47]"}>
                        Nguyen Van B.
                    </span>
                </p>

                <div className="mx-auto mt-8 rounded-[28px] bg-white px-10 py-8 text-black">
                    <h3 className="text-[28px] font-extrabold">Order details</h3>
                    <p className="mt-4 text-[16px]">
                        Plan: {yearly ? "Premium yearly · 1,490,000đ/month" : "Premium monthly · 149,000đ/month"}
                    </p>
                    <p className="mt-3 text-[16px]">Activated for: Nguyen Van B</p>
                    <p className="mt-3 text-[16px]">Order Auto-renew: On</p>
                </div>

                <button
                    type="button"
                    onClick={onBack}
                    className="mt-6 text-[28px] font-extrabold text-white"
                >
                    Back
                </button>
            </div>
        </section>
    );
}

function PaymentButton({ children }: { children: ReactNode }) {
    return (
        <button className="h-[60px] rounded-[10px] border border-white/25 bg-white/10 text-[16px]">
            {children}
        </button>
    );
}

function LabelInput({
    label,
    placeholder,
}: {
    label: string;
    placeholder: string;
}) {
    return (
        <label className="mt-3 block">
            <span className="text-[16px]">{label}</span>
            <input
                placeholder={placeholder}
                className="mt-2 h-[60px] w-full rounded-[10px] border border-white/20 bg-white/10 px-5 text-[24px] outline-none placeholder:text-white/35"
            />
        </label>
    );
}

function SummaryRow({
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

function ProfileTab() {
    return (
        <section className="mt-14 bg-[#F4F7FF] px-14 py-8">
            <h2 className="mb-8 text-[26px] font-extrabold text-black">
                PROFILE & SETTINGS
            </h2>

            <div className="grid gap-6 lg:grid-cols-2">
                <SettingsCard title="Personal Information">
                    <SmallInput label="Full name" placeholder="NGUYEN VAN A" />
                    <SmallInput label="Email" placeholder="tranthib@example.com" />
                    <SmallInput label="Phone number" placeholder="0123 456 789" />

                    <button className="ml-auto mt-4 block rounded-full bg-black px-8 py-3 text-white">
                        Save Changes
                    </button>
                </SettingsCard>

                <SettingsCard title="Change Password" blue>
                    <SmallInput label="Current password" placeholder="" />
                    <SmallInput label="New password" placeholder="tranthib@example.com" />
                    <SmallInput label="Confirm new password" placeholder="0123 456 789" />

                    <button className="ml-auto mt-4 block rounded-full bg-[#287BEF] px-8 py-3 text-white">
                        Save Changes
                    </button>
                </SettingsCard>
            </div>

            <SettingsCard title="Linked Students" className="mt-6">
                <LinkedStudent avatar="B" name="Nguyễn Văn B" date="Linked from 12/05/2026" />
                <LinkedStudent avatar="C" name="Nguyễn Văn C" date="Linked from 03/02/2026" />
            </SettingsCard>

            <SettingsCard title="Notification Settings" className="mt-6">
                <p className="text-[16px] text-[#5A5A5A]">
                    Choose how you want to receive updates about your child.
                </p>

                <ToggleRow label="Daily activity notifications for your child" />
                <ToggleRow label="Teacher praises and reminders" />
                <ToggleRow label="Screen time limit reminders" />
            </SettingsCard>
        </section>
    );
}

function SettingsCard({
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

function SmallInput({
    label,
    placeholder,
}: {
    label: string;
    placeholder: string;
}) {
    return (
        <label className="mt-4 block">
            <span className="text-[16px] text-black">{label}</span>
            <input
                placeholder={placeholder}
                className="mt-2 h-[36px] w-full rounded-[6px] bg-[#E9E9E9] px-5 text-[10px] outline-none placeholder:text-[#777]"
            />
        </label>
    );
}

function LinkedStudent({
    avatar,
    name,
    date,
}: {
    avatar: string;
    name: string;
    date: string;
}) {
    return (
        <div className="mt-4 flex items-center gap-5 border-b border-black/10 pb-3">
            <Avatar label={avatar} color="blue" />
            <div>
                <h4 className="text-[24px] font-extrabold text-[#002DAC]">{name}</h4>
                <p className="text-[14px] text-[#5A5A5A]">{date}</p>
            </div>
            <button className="ml-auto rounded-full border border-black px-8 py-2">
                Unlink
            </button>
        </div>
    );
}

function ToggleRow({ label }: { label: string }) {
    return (
        <div className="mt-5 flex items-center justify-between border-b border-black/10 pb-5">
            <span className="text-[24px]">{label}</span>
            <span className="relative h-[24px] w-[58px] rounded-full bg-gradient-to-r from-[#FB50DA] to-[#AA65F8]">
                <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white" />
            </span>
        </div>
    );
}

function Avatar({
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

function Pill({
    children,
    tone,
}: {
    children: ReactNode;
    tone: "free" | "premium";
}) {
    return (
        <span
            className={`rounded-full px-9 py-2 text-[16px] ${tone === "premium"
                    ? "bg-[#FFE8FF] text-[#FB50DA] border border-[#F5B8FF]"
                    : "bg-[#D9D9D9] text-black"
                }`}
        >
            {children}
        </span>
    );
}