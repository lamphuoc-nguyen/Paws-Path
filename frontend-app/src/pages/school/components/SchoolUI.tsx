import type { ReactNode } from "react";
import { Copy } from "lucide-react";

export function PageTitle({
    title,
    desc,
}: {
    title: string;
    desc?: string;
}) {
    return (
        <div>
            <h1 className="text-[40px] font-extrabold text-[#0037B8]">
                {title}
            </h1>

            {desc && (
                <p className="mt-1 text-[16px] text-[#A6A6A6]">
                    {desc}
                </p>
            )}
        </div>
    );
}

export function WhitePanel({
    children,
    className = "",
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={`rounded-[20px] border border-black/15 bg-white ${className}`}
        >
            {children}
        </div>
    );
}

export function MetricCard({
    title,
    value,
    note,
    progress,
}: {
    title: string;
    value: string;
    note?: string;
    progress?: boolean;
}) {
    return (
        <WhitePanel className="flex min-h-[128px] flex-col justify-between px-4 py-6">
            <div>
                <h3 className="text-[16px] font-extrabold leading-tight">
                    {title}
                </h3>

                <div className="mt-4 text-[40px] font-normal leading-none">
                    {value}
                </div>
            </div>

            {note && (
                <p className="mt-3 text-[16px] leading-none text-[#A6A6A6]">
                    {note}
                </p>
            )}

            {progress && (
                <div className="mt-4 h-[12px] w-full overflow-hidden rounded-full bg-gray-200 shadow-inner">
                    <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-[#FF3BFF] to-[#B258F6]" />
                </div>
            )}
        </WhitePanel>
    );
}

export function QuickAction({
    icon,
    title,
    desc,
}: {
    icon: ReactNode;
    title: string;
    desc: string;
}) {
    return (
        <WhitePanel className="flex h-[58px] items-center gap-3 px-4">
            <div className="text-[#7B4EF6]">{icon}</div>

            <div>
                <h3 className="text-[16px] font-extrabold">{title}</h3>
                <p className="text-[10px] text-[#A6A6A6]">{desc}</p>
            </div>
        </WhitePanel>
    );
}

export function FormSelect({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <label>
            <span className="block text-[10px] font-extrabold text-[#0037B8]">
                {label}
            </span>

            <select className="mt-1 h-[30px] w-full rounded-[12px] border border-[#0056FF] bg-transparent px-4 text-[16px] outline-none">
                <option>{value}</option>
                <option>Grade 7</option>
                <option>Grade 8</option>
                <option>Grade 9</option>
            </select>
        </label>
    );
}

export function TextField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange?: (value: string) => void;
}) {
    return (
        <label>
            <span className="block text-[10px] font-extrabold text-[#0037B8]">
                {label}
            </span>

            <input
                value={value}
                onChange={(event) => onChange?.(event.target.value)}
                className="mt-1 h-[30px] w-full rounded-[12px] border border-[#0056FF] bg-transparent px-4 text-[16px] outline-none"
            />
        </label>
    );
}

export function QrPlaceholder() {
    return (
        <div className="grid h-[28px] w-[28px] grid-cols-3 gap-[2px]">
            {Array.from({ length: 9 }).map((_, index) => (
                <div
                    key={index}
                    className={`${index % 2 === 0 ? "bg-black" : "bg-white"
                        } border border-black/40`}
                />
            ))}
        </div>
    );
}

export function StatusPill({ status }: { status: string }) {
    const active = status === "Active";

    return (
        <span
            className={`inline-flex h-[30px] w-[160px] items-center justify-center rounded-full ${active
                ? "bg-[#DFF7E8] text-[#009245]"
                : "bg-[#FFF2D8] text-[#DA7B00]"
                }`}
        >
            {status}
        </span>
    );
}

export function BankRow({
    label,
    value,
    copy,
}: {
    label: string;
    value: string;
    copy?: boolean;
}) {
    return (
        <div className="grid grid-cols-[1fr_1.2fr_40px] border-b pb-2">
            <span>{label}</span>

            <span className="text-right font-extrabold">
                {value}
            </span>

            {copy ? (
                <button className="ml-4 flex items-center gap-1 text-[#0056FF]">
                    Copy <Copy size={15} />
                </button>
            ) : (
                <span />
            )}
        </div>
    );
}

export function ProfileInput({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <label className="mt-2 block">
            <span className="text-[16px] font-extrabold">
                {label}
            </span>

            <input
                defaultValue={value}
                className="mt-1 h-[58px] w-full rounded-[8px] border px-5 text-[16px] text-[#A6A6A6] outline-none"
            />
        </label>
    );
}

export function BillingRow({
    label,
    value,
}: {
    label: string;
    value: ReactNode;
}) {
    return (
        <div className="flex items-center justify-between">
            <span>{label}</span>
            <span>{value}</span>
        </div>
    );
}

export function ToggleSwitch() {
    return (
        <button className="relative h-[20px] w-[36px] rounded-full bg-gradient-to-r from-[#FB50DA] to-[#A95AF7]">
            <span className="absolute right-[2px] top-[2px] h-[16px] w-[16px] rounded-full bg-white" />
        </button>
    );
}