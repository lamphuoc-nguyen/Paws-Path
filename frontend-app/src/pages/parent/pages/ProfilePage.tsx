import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import Button from "../../../components/ui/Button";
import Field from "../../../components/ui/Field";
import Modal from "../../../components/ui/Modal";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useToast } from "../../../components/ui/Toast";
import { Avatar, SectionCard, ToggleRow } from "../components/ParentUI";
import type {
    ChangePasswordPayload,
    NotificationSettings,
    ParentProfile,
    ParentStudent,
} from "../parentTypes";
import { formatDate } from "../parentUtils";

type ProfilePageProps = {
    profile: ParentProfile;
    students: ParentStudent[];
    notifications: NotificationSettings;
    onSaveProfile: (profile: ParentProfile) => Promise<void>;
    onChangePassword: (payload: ChangePasswordPayload) => Promise<void>;
    onUpdateNotifications: (notifications: NotificationSettings) => Promise<void>;
    onUnlinkStudent: (studentId: string) => Promise<void>;
};

const EMPTY_PASSWORD: ChangePasswordPayload = { currentPassword: "", newPassword: "", confirmPassword: "" };

export default function ProfilePage({
    profile,
    students,
    notifications,
    onSaveProfile,
    onChangePassword,
    onUpdateNotifications,
    onUnlinkStudent,
}: ProfilePageProps) {
    const { t, i18n } = useTranslation("parent");
    const { t: tc } = useTranslation();
    const toast = useToast();

    const [profileForm, setProfileForm] = useState<ParentProfile>(profile);
    const [profileErrors, setProfileErrors] = useState<{ fullName?: string; email?: string }>({});
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwordForm, setPasswordForm] = useState<ChangePasswordPayload>(EMPTY_PASSWORD);
    const [passwordErrors, setPasswordErrors] = useState<Partial<Record<keyof ChangePasswordPayload, string>>>({});
    const [savingPassword, setSavingPassword] = useState(false);

    const [notificationForm, setNotificationForm] = useState<NotificationSettings>(notifications);
    const [savingNotification, setSavingNotification] = useState(false);

    const [unlinkTarget, setUnlinkTarget] = useState<ParentStudent | null>(null);
    const [unlinking, setUnlinking] = useState(false);

    // Re-sync local form state when fresh server data arrives (derive-state-from-props pattern).
    const [seenProfile, setSeenProfile] = useState(profile);
    if (seenProfile !== profile) {
        setSeenProfile(profile);
        setProfileForm(profile);
    }
    const [seenNotifications, setSeenNotifications] = useState(notifications);
    if (seenNotifications !== notifications) {
        setSeenNotifications(notifications);
        setNotificationForm(notifications);
    }

    async function handleSaveProfile(event: FormEvent) {
        event.preventDefault();
        if (savingProfile) return;
        const errors: typeof profileErrors = {};
        if (!profileForm.fullName.trim()) errors.fullName = t("profile.errorFullName");
        if (!/^\S+@\S+\.\S+$/.test(profileForm.email.trim())) errors.email = t("profile.errorEmail");
        setProfileErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setSavingProfile(true);
        try {
            await onSaveProfile(profileForm);
            toast.success(t("profile.saved"));
        } catch {
            toast.error(t("profile.saveFailed"));
        } finally {
            setSavingProfile(false);
        }
    }

    async function handleChangePassword(event: FormEvent) {
        event.preventDefault();
        if (savingPassword) return;
        const errors: typeof passwordErrors = {};
        if (!passwordForm.currentPassword) errors.currentPassword = t("profile.errorCurrent");
        // Same rule as the backend: 8+ characters with at least one uppercase letter
        if (!/^(?=.*[A-Z]).{8,}$/.test(passwordForm.newPassword)) errors.newPassword = t("profile.errorNew");
        if (passwordForm.confirmPassword !== passwordForm.newPassword) errors.confirmPassword = t("profile.errorConfirm");
        setPasswordErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setSavingPassword(true);
        try {
            await onChangePassword(passwordForm);
            setPasswordForm(EMPTY_PASSWORD);
            toast.success(t("profile.passwordChanged"));
        } catch {
            toast.error(t("profile.passwordFailed"));
        } finally {
            setSavingPassword(false);
        }
    }

    async function updateNotification(key: keyof NotificationSettings, value: boolean) {
        if (savingNotification) return;
        const previous = notificationForm;
        const next = { ...notificationForm, [key]: value };
        setNotificationForm(next);
        setSavingNotification(true);
        try {
            await onUpdateNotifications(next);
        } catch {
            setNotificationForm(previous);
            toast.error(t("profile.notificationFailed"));
        } finally {
            setSavingNotification(false);
        }
    }

    async function confirmUnlink() {
        if (!unlinkTarget || unlinking) return;
        setUnlinking(true);
        try {
            await onUnlinkStudent(unlinkTarget.id);
            toast.success(t("profile.unlinked"));
            setUnlinkTarget(null);
        } catch {
            toast.error(t("profile.unlinkFailed"));
        } finally {
            setUnlinking(false);
        }
    }

    return (
        <>
            <PageHeader title={t("profile.title")} subtitle={t("profile.subtitle")} />

            <div className="grid gap-6 lg:grid-cols-2">
                <SectionCard title={t("profile.personal")}>
                    <form onSubmit={handleSaveProfile} noValidate className="space-y-4">
                        <Field
                            label={t("profile.fullName")}
                            autoComplete="name"
                            value={profileForm.fullName}
                            onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                            error={profileErrors.fullName}
                            required
                        />
                        <Field
                            label={t("profile.email")}
                            type="email"
                            autoComplete="email"
                            value={profileForm.email}
                            onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                            error={profileErrors.email}
                            required
                        />
                        <Field
                            label={t("profile.phone")}
                            type="tel"
                            autoComplete="tel"
                            value={profileForm.phone}
                            onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        />
                        <div className="flex justify-end pt-1">
                            <Button type="submit" loading={savingProfile} className="w-full sm:w-auto">
                                {t("profile.saveChanges")}
                            </Button>
                        </div>
                    </form>
                </SectionCard>

                <SectionCard title={t("profile.password")}>
                    <form onSubmit={handleChangePassword} noValidate className="space-y-4">
                        <Field
                            label={t("profile.currentPassword")}
                            type="password"
                            autoComplete="current-password"
                            value={passwordForm.currentPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                            error={passwordErrors.currentPassword}
                            required
                        />
                        <Field
                            label={t("profile.newPassword")}
                            hint={t("profile.newPasswordHint")}
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.newPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                            error={passwordErrors.newPassword}
                            required
                        />
                        <Field
                            label={t("profile.confirmPassword")}
                            type="password"
                            autoComplete="new-password"
                            value={passwordForm.confirmPassword}
                            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                            error={passwordErrors.confirmPassword}
                            required
                        />
                        <div className="flex justify-end pt-1">
                            <Button type="submit" loading={savingPassword} className="w-full sm:w-auto">
                                {t("profile.saveChanges")}
                            </Button>
                        </div>
                    </form>
                </SectionCard>

                <SectionCard title={t("profile.linked")}>
                    {students.length === 0 ? (
                        <p className="text-sm text-muted">{t("profile.linkedEmpty")}</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {students.map((student) => {
                                const linked = formatDate(student.linkedDate, i18n.language);
                                return (
                                    <li key={student.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
                                        <Avatar label={student.avatarText} premium={student.subscription === "premium"} />
                                        <div className="min-w-0 flex-1">
                                            <p className="break-words font-bold text-ink">{student.name}</p>
                                            {linked && (
                                                <p className="text-sm text-muted">{t("profile.linkedFrom", { date: linked })}</p>
                                            )}
                                        </div>
                                        <Button
                                            variant="secondary"
                                            aria-label={t("profile.unlinkAria", { name: student.name })}
                                            onClick={() => setUnlinkTarget(student)}
                                        >
                                            {t("profile.unlink")}
                                        </Button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </SectionCard>

                <SectionCard title={t("profile.notifications")} description={t("profile.notificationsHint")}>
                    <ToggleRow
                        label={t("profile.daily")}
                        checked={notificationForm.dailyActivity}
                        disabled={savingNotification}
                        onChange={(value) => updateNotification("dailyActivity", value)}
                    />
                    <ToggleRow
                        label={t("profile.teacher")}
                        checked={notificationForm.teacherPraise}
                        disabled={savingNotification}
                        onChange={(value) => updateNotification("teacherPraise", value)}
                    />
                    <ToggleRow
                        label={t("profile.screenTime")}
                        checked={notificationForm.screenTime}
                        disabled={savingNotification}
                        onChange={(value) => updateNotification("screenTime", value)}
                    />
                </SectionCard>
            </div>

            <Modal
                open={unlinkTarget !== null}
                title={t("profile.unlinkTitle")}
                onClose={() => !unlinking && setUnlinkTarget(null)}
                size="sm"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setUnlinkTarget(null)} disabled={unlinking}>
                            {tc("cancel")}
                        </Button>
                        <Button variant="danger" onClick={confirmUnlink} loading={unlinking}>
                            {t("profile.unlink")}
                        </Button>
                    </>
                }
            >
                <p className="text-base text-ink">{t("profile.unlinkBody", { name: unlinkTarget?.name ?? "" })}</p>
            </Modal>
        </>
    );
}
