import { Send } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';

import Button from '../ui/Button';
import Field from '../ui/Field';
import Modal from '../ui/Modal';
import { useToast } from '../ui/Toast';
import { teacherService, type FeedbackSendRequest } from '../../services/teacherService';
import { apiMessage } from './utils';

type Props = { studentId: string; studentName: string; onClose: () => void };

/** Send kudos / a reminder to one student. Unmount to close (parent renders it conditionally). */
export default function FeedbackModal({ studentId, studentName, onClose }: Props) {
  const { t } = useTranslation('teacher');
  const toast = useToast();
  const [type, setType] = useState<FeedbackSendRequest['type']>('KUDOS');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (!message.trim()) {
      setError(t('feedback.errors.required'));
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await teacherService.sendFeedback(studentId, { type, message: message.trim() });
      toast.success(t('feedback.sent', { name: studentName }));
      onClose();
    } catch (err) {
      setSubmitError(apiMessage(err, t('feedback.errors.send')));
    } finally {
      setSubmitting(false);
    }
  }

  const options: { value: FeedbackSendRequest['type']; label: string; on: string }[] = [
    { value: 'KUDOS', label: t('feedback.kudos'), on: 'border-emerald-700 bg-emerald-700 text-white' },
    { value: 'REMINDER', label: t('feedback.reminder'), on: 'border-amber-700 bg-amber-700 text-white' },
  ];

  return (
    <Modal
      open
      size="sm"
      title={t('feedback.title', { name: studentName })}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            {t('actions.cancel')}
          </Button>
          <Button type="submit" form="feedback-form" loading={submitting}>
            {!submitting && <Send className="h-4 w-4" aria-hidden="true" />}
            {t('feedback.send')}
          </Button>
        </>
      }
    >
      <form id="feedback-form" onSubmit={submit} noValidate className="space-y-4">
        <div role="group" aria-label={t('feedback.typeLabel')} className="grid grid-cols-2 gap-3">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={type === o.value}
              onClick={() => setType(o.value)}
              className={`min-h-[44px] rounded-xl border px-3 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
                type === o.value ? o.on : 'border-slate-200 bg-white text-ink hover:bg-slate-50'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <Field
          as="textarea"
          label={t('feedback.message')}
          placeholder={type === 'KUDOS' ? t('feedback.placeholderKudos') : t('feedback.placeholderReminder')}
          value={message}
          error={error ?? undefined}
          required
          onChange={(e) => {
            setMessage(e.target.value);
            setError(null);
          }}
        />
        {submitError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {submitError}
          </p>
        )}
      </form>
    </Modal>
  );
}
