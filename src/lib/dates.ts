import type { Locale } from "@/i18n/translations";

/**
 * Formats an ISO date string ("YYYY-MM-DD") into a friendly, locale-aware label
 * like "Sábado, 05/09". We build the Date at noon UTC so the calendar day never
 * shifts due to the viewer's timezone.
 */
export function formatDateLabel(isoDate: string, locale: Locale): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  const weekday = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    timeZone: "UTC",
  }).format(date);

  const dayMonth = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  }).format(date);

  const capitalizedWeekday =
    weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return `${capitalizedWeekday}, ${dayMonth}`;
}

/** "19:00" -> "19:00" (kept simple; times are already stored 24h HH:MM). */
export function formatTimeLabel(time: string): string {
  return time;
}

/** Full human label, e.g. "Sábado, 05/09 · 19:00". */
export function formatSlotLabel(
  isoDate: string,
  startTime: string,
  locale: Locale
): string {
  return `${formatDateLabel(isoDate, locale)} · ${formatTimeLabel(startTime)}`;
}
