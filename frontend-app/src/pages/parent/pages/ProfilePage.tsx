import { useEffect, useState } from "react";

import type {
    ChangePasswordPayload,
    NotificationSettings,
    ParentProfile,
    ParentStudent,
} from "../parentTypes";

import {
    Avatar,
    SettingsCard,
    SmallInput,
    ToggleRow,
} from "../components/ParentUI";

type ProfilePageProps = {
    profile: ParentProfile;
    students: ParentStudent[];
    notifications: NotificationSettings;
    onSaveProfile: (profile: ParentProfile) => Promise<void>;
    onChangePassword: (payload: ChangePasswordPayload) => Promise<void>;
    onUpdateNotifications: (
        notifications: NotificationSettings
    ) => Promise<void>;
    onUnlinkStudent: (studentId: string) => Promise<void>;
};

export default function ProfilePage({
    profile,
    students,
    notifications,
    onSaveProfile,
    onChangePassword,
    onUpdateNotifications,
    onUnlinkStudent,
}: ProfilePageProps) {
    const [profileForm, setProfileForm] =
        useState<ParentProfile>(profile);

    const [passwordForm, setPasswordForm] =
        useState<ChangePasswordPayload>({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });

    const [notificationForm, setNotificationForm] =
        useState<NotificationSettings>(notifications);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        setProfileForm(profile);
    }, [profile]);

    useEffect(() => {
        setNotificationForm(notifications);
    }, [notifications]);

    async function handleSaveProfile() {
        setMessage("");
        setError("");

        try {
            await onSaveProfile(profileForm);
            setMessage("Profile updated successfully.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Update failed."
            );
        }
    }

    async function handleChangePassword() {
        setMessage("");
        setError("");

        try {
            await onChangePassword(passwordForm);

            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });

            setMessage("Password changed successfully.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to change password."
            );
        }
    }

    async function updateNotification(
        key: keyof NotificationSettings,
        value: boolean
    ) {
        const next = {
            ...notificationForm,
            [key]: value,
        };

        setNotificationForm(next);
        await onUpdateNotifications(next);
    }

    async function handleUnlinkStudent(studentId: string) {
        const confirmed = window.confirm(
            "Are you sure you want to unlink this student?"
        );

        if (!confirmed) return;

        setMessage("");
        setError("");

        try {
            await onUnlinkStudent(studentId);
            setMessage("Student unlinked successfully.");
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to unlink student."
            );
        }
    }

    return (
        <section className="mt-14">
            <h2 className="mb-5 text-[24px] font-extrabold text-black">
                PROFILE & SETTINGS
            </h2>

            {message && (
                <p className="mb-4 rounded-xl bg-green-100 px-5 py-3 text-green-700">
                    {message}
                </p>
            )}

            {error && (
                <p className="mb-4 rounded-xl bg-red-100 px-5 py-3 text-red-700">
                    {error}
                </p>
            )}

            <div className="rounded-[24px] bg-[#F4F6FF] px-20 py-7">
                <div className="grid grid-cols-2 gap-5">
                    <SettingsCard title="Personal Information">
                        <SmallInput
                            label="Full name"
                            value={profileForm.fullName}
                            onChange={(value) =>
                                setProfileForm({
                                    ...profileForm,
                                    fullName: value,
                                })
                            }
                        />

                        <SmallInput
                            label="Email"
                            value={profileForm.email}
                            onChange={(value) =>
                                setProfileForm({
                                    ...profileForm,
                                    email: value,
                                })
                            }
                        />

                        <SmallInput
                            label="Phone number"
                            value={profileForm.phone}
                            onChange={(value) =>
                                setProfileForm({
                                    ...profileForm,
                                    phone: value,
                                })
                            }
                        />

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={handleSaveProfile}
                                className="rounded-full bg-black px-8 py-3 text-white"
                            >
                                Save Changes
                            </button>
                        </div>
                    </SettingsCard>

                    <SettingsCard title="Change Password" blue>
                        <SmallInput
                            label="Current password"
                            type="password"
                            value={passwordForm.currentPassword}
                            onChange={(value) =>
                                setPasswordForm({
                                    ...passwordForm,
                                    currentPassword: value,
                                })
                            }
                        />

                        <SmallInput
                            label="New password"
                            type="password"
                            value={passwordForm.newPassword}
                            onChange={(value) =>
                                setPasswordForm({
                                    ...passwordForm,
                                    newPassword: value,
                                })
                            }
                        />

                        <SmallInput
                            label="Confirm new password"
                            type="password"
                            value={passwordForm.confirmPassword}
                            onChange={(value) =>
                                setPasswordForm({
                                    ...passwordForm,
                                    confirmPassword: value,
                                })
                            }
                        />

                        <div className="mt-5 flex justify-end">
                            <button
                                type="button"
                                onClick={handleChangePassword}
                                className="rounded-full bg-[#2E88F5] px-8 py-3 text-white"
                            >
                                Save Changes
                            </button>
                        </div>
                    </SettingsCard>
                </div>

                <SettingsCard title="Linked Students" className="mt-5">
                    <div className="mt-5 space-y-4">
                        {students.map((student) => (
                            <div
                                key={student.id}
                                className="grid grid-cols-[70px_1fr_180px] items-center border-b border-black/10 pb-4"
                            >
                                <Avatar
                                    label={student.avatarText}
                                    color={
                                        student.subscription === "premium"
                                            ? "pink"
                                            : "blue"
                                    }
                                />

                                <div>
                                    <h4 className="text-[24px] font-extrabold text-[#002DAC]">
                                        {student.name}
                                    </h4>

                                    <p className="text-[16px] text-[#5A5A5A]">
                                        Linked from {student.linkedDate}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleUnlinkStudent(student.id)}
                                    className="rounded-full border border-black px-8 py-2 text-[16px] hover:bg-black hover:text-white"
                                >
                                    Unlink
                                </button>
                            </div>
                        ))}
                    </div>
                </SettingsCard>

                <SettingsCard title="Notification Settings" className="mt-5">
                    <p className="text-[16px] text-[#5A5A5A]">
                        Choose how you want to receive updates about your child.
                    </p>

                    <ToggleRow
                        label="Daily activity notifications for your child"
                        checked={notificationForm.dailyActivity}
                        onChange={(value) =>
                            updateNotification("dailyActivity", value)
                        }
                    />

                    <ToggleRow
                        label="Teacher praises and reminders"
                        checked={notificationForm.teacherPraise}
                        onChange={(value) =>
                            updateNotification("teacherPraise", value)
                        }
                    />

                    <ToggleRow
                        label="Screen time limit reminders"
                        checked={notificationForm.screenTime}
                        onChange={(value) =>
                            updateNotification("screenTime", value)
                        }
                    />
                </SettingsCard>
            </div>
        </section>
    );
}