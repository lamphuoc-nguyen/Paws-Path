import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

/** Locale-aware formatting bound to the active i18n language. */
export function useFormatters() {
  const { i18n } = useTranslation();
  const lng = i18n.resolvedLanguage ?? i18n.language ?? 'en';

  return useMemo(() => {
    const date = new Intl.DateTimeFormat(lng, { day: 'numeric', month: 'short', year: 'numeric' });
    const dateTime = new Intl.DateTimeFormat(lng, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const time = new Intl.DateTimeFormat(lng, { hour: '2-digit', minute: '2-digit' });
    const num = new Intl.NumberFormat(lng);
    const oneDecimal = new Intl.NumberFormat(lng, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    return {
      date: (v: string | number | Date) => date.format(new Date(v)),
      dateTime: (v: string | number | Date) => dateTime.format(new Date(v)),
      time: (v: string | number | Date) => time.format(new Date(v)),
      number: (n: number) => num.format(n),
      decimal: (n: number) => oneDecimal.format(n),
    };
  }, [lng]);
}
