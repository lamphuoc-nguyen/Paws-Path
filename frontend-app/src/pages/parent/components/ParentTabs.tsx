import type { ParentTab } from "../parentTypes";

const tabs: { key: ParentTab; label: string }[] = [
    { key: "children", label: "CHILDREN" },
    { key: "reports", label: "REPORTS" },
    { key: "subscription", label: "SUBSCRIPTION" },
    { key: "profile", label: "PROFILE" },
];

type ParentTabsProps = {
    activeTab: ParentTab;
    onChange: (tab: ParentTab) => void;
};

export default function ParentTabs({
    activeTab,
    onChange,
}: ParentTabsProps) {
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