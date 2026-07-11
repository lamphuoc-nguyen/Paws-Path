import { useEffect, useState } from "react";

import type {
    SchoolAdmin,
    SchoolBilling,
    SchoolProfile,
} from "../schoolTypes";

import {
    BillingRow,
    PageTitle,
    WhitePanel,
} from "../components/SchoolUI";

type SchoolProfilePageProps = {
    profile: SchoolProfile;
    billing: SchoolBilling;
    admins: SchoolAdmin[];
    onSaveProfile: (profile: SchoolProfile) => Promise<void>;
    onToggleAutoRenewal: (value: boolean) => Promise<void>;
    onRemoveAdmin: (adminId: string) => Promise<void>;
};

export default function SchoolProfilePage({
    profile,
    billing,
    admins,
    onSaveProfile,
    onToggleAutoRenewal,
    onRemoveAdmin,
}: SchoolProfilePageProps) {
    const [form, setForm] = useState<SchoolProfile>(profile);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setForm(profile);
    }, [profile]);

    async function handleSaveProfile() {
        setMessage("");
        setError("");

        try {
            await onSaveProfile(form);
            setMessage("Cập nhật thông tin trường thành công.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Cập nhật thất bại."
            );
        }
    }

    async function handleToggleAutoRenewal() {
        setMessage("");
        setError("");

        try {
            await onToggleAutoRenewal(!billing.autoRenewal);
            setMessage("Cập nhật Auto-Renewal thành công.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Cập nhật thất bại."
            );
        }
    }

    async function handleRemoveAdmin(admin: SchoolAdmin) {
        const confirmed = window.confirm(
            `Bạn có chắc muốn xóa quyền truy cập của ${admin.fullName}?`
        );

        if (!confirmed) return;

        setMessage("");
        setError("");

        try {
            await onRemoveAdmin(admin.id);
            setMessage("Đã xóa quyền truy cập admin.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Xóa admin thất bại."
            );
        }
    }

    return (
        <section>
            <PageTitle
                title="School Profile & Settings"
                desc="Manage school details, billing, and administrator roles."
            />

            {message && (
                <p className="mt-5 rounded-xl bg-green-100 px-5 py-3 text-green-700">
                    {message}
                </p>
            )}

            {error && (
                <p className="mt-5 rounded-xl bg-red-100 px-5 py-3 text-red-700">
                    {error}
                </p>
            )}

            <div className="mt-[46px] grid grid-cols-[420px_420px] gap-[85px]">
                <WhitePanel className="px-4 py-7">
                    <h2 className="text-[24px] font-extrabold">
                        School Details
                    </h2>

                    <SchoolProfileInput
                        label="School Name"
                        value={form.schoolName}
                        onChange={(value) =>
                            setForm({
                                ...form,
                                schoolName: value,
                            })
                        }
                    />

                    <SchoolProfileInput
                        label="School Email Address"
                        value={form.schoolEmail}
                        onChange={(value) =>
                            setForm({
                                ...form,
                                schoolEmail: value,
                            })
                        }
                    />

                    <SchoolProfileInput
                        label="School Address"
                        value={form.schoolAddress}
                        onChange={(value) =>
                            setForm({
                                ...form,
                                schoolAddress: value,
                            })
                        }
                    />

                    <SchoolProfileInput
                        label="Contact Person"
                        value={form.contactPerson}
                        onChange={(value) =>
                            setForm({
                                ...form,
                                contactPerson: value,
                            })
                        }
                    />

                    <SchoolProfileInput
                        label="Phone"
                        value={form.phone}
                        onChange={(value) =>
                            setForm({
                                ...form,
                                phone: value,
                            })
                        }
                    />

                    <button
                        type="button"
                        onClick={handleSaveProfile}
                        className="mt-2 h-[30px] rounded-full bg-[#2E88F5] px-5 text-[16px] text-white transition hover:bg-[#1D73DB]"
                    >
                        Save Changes
                    </button>
                </WhitePanel>

                <WhitePanel className="px-4 py-7">
                    <h2 className="text-[24px] font-extrabold">
                        Plan & Billing
                    </h2>

                    <div className="mt-7 space-y-8 text-[16px]">
                        <BillingRow
                            label="Current Plan"
                            value={
                                <span
                                    className={`rounded-full px-4 py-2 ${billing.status === "Active"
                                            ? "bg-[#C2FE47] text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                        }`}
                                >
                                    {billing.currentPlan} - {billing.status}
                                </span>
                            }
                        />

                        <BillingRow
                            label="Next Renewal"
                            value={billing.nextRenewal}
                        />

                        <BillingRow
                            label="Auto-Renewal"
                            value={
                                <SchoolToggleSwitch
                                    checked={billing.autoRenewal}
                                    onChange={handleToggleAutoRenewal}
                                />
                            }
                        />
                    </div>

                    <button
                        type="button"
                        className="mt-5 h-[30px] rounded-full border border-black px-5 text-[16px] font-extrabold transition hover:bg-black hover:text-white"
                    >
                        View Billing Details
                    </button>
                </WhitePanel>
            </div>

            <WhitePanel className="mt-8 px-4 py-7">
                <h2 className="text-[16px] font-extrabold">
                    School Admin
                </h2>

                <table className="mt-5 w-full text-left text-[16px]">
                    <thead>
                        <tr className="font-extrabold">
                            <th>FULL NAME</th>
                            <th>EMAIL</th>
                            <th>ROLE</th>
                            <th />
                        </tr>
                    </thead>

                    <tbody>
                        {admins.map((admin) => (
                            <tr key={admin.id} className="h-[42px]">
                                <td>{admin.fullName}</td>
                                <td>{admin.email}</td>
                                <td>{admin.role}</td>

                                <td>
                                    {admin.removable ? (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveAdmin(admin)}
                                            className="h-[30px] rounded-full border border-black px-7 transition hover:bg-black hover:text-white"
                                        >
                                            Remove Access
                                        </button>
                                    ) : (
                                        <span>------</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </WhitePanel>
        </section>
    );
}

function SchoolProfileInput({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="mt-5 block">
            <span className="block text-[16px] text-black">
                {label}
            </span>

            <input
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="mt-2 h-[37px] w-full rounded-[6px] bg-[#E9E9E9] px-4 text-[12px] outline-none"
            />
        </label>
    );
}

function SchoolToggleSwitch({
    checked,
    onChange,
}: {
    checked: boolean;
    onChange: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onChange}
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
    );
}