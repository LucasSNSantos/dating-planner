/**
 * Pure helpers + template data used when auto-creating an invitation from a URL.
 * No server-only imports here so scripts and server code can both use it.
 */
import { LOCALES, type Locale } from "../i18n/translations";

export const DEFAULT_LOCALE_FOR_NEW: Locale = "pt-BR";

/** Max total invitations if the app_config row is missing. */
export const DEFAULT_MAX_INVITATIONS = 20;

type LocalizedText = { title: string; description: string };

export type DateTypeTemplate = {
  emoji: string;
  sortOrder: number;
  /** title/description per supported locale */
  i18n: Record<Locale, LocalizedText>;
};

export const DEFAULT_DATE_TYPES: DateTypeTemplate[] = [
  {
    emoji: "🍝",
    sortOrder: 1,
    i18n: {
      "pt-BR": {
        title: "Restaurante",
        description: "Um jantar tranquilo, comida boa e tempo para conversar.",
      },
      en: {
        title: "Restaurant",
        description: "A relaxed dinner, good food and time to talk.",
      },
      it: {
        title: "Ristorante",
        description: "Una cena tranquilla, buon cibo e tempo per parlare.",
      },
    },
  },
  {
    emoji: "🎶",
    sortOrder: 2,
    i18n: {
      "pt-BR": {
        title: "Samba",
        description:
          "Música, alguma coisa para beber e talvez descobrir se sabemos dançar.",
      },
      en: {
        title: "Samba",
        description:
          "Music, something to drink and maybe finding out if we can dance.",
      },
      it: {
        title: "Samba",
        description:
          "Musica, qualcosa da bere e magari scoprire se sappiamo ballare.",
      },
    },
  },
  {
    emoji: "🏖️",
    sortOrder: 3,
    i18n: {
      "pt-BR": {
        title: "Prainha",
        description: "Praia, pôr do sol e alguma coisa para comer.",
      },
      en: {
        title: "Beach",
        description: "Beach, sunset and something to eat.",
      },
      it: {
        title: "Spiaggia",
        description: "Spiaggia, tramonto e qualcosa da mangiare.",
      },
    },
  },
  {
    emoji: "🏠",
    sortOrder: 4,
    i18n: {
      "pt-BR": {
        title: "Em casa",
        description:
          "Comida, filme, conversa e zero necessidade de enfrentar trânsito.",
      },
      en: {
        title: "At home",
        description: "Food, a movie, conversation and zero traffic to deal with.",
      },
      it: {
        title: "A casa",
        description: "Cibo, un film, chiacchiere e zero traffico da affrontare.",
      },
    },
  },
];

/** Default (fallback) title/description for a preset — uses pt-BR. */
export function presetBase(preset: DateTypeTemplate): LocalizedText {
  return preset.i18n[DEFAULT_LOCALE_FOR_NEW];
}

/** Translation rows for every supported locale, for a just-inserted date type. */
export function presetTranslationRows(
  dateTypeId: number,
  preset: DateTypeTemplate
): { dateTypeId: number; locale: Locale; title: string; description: string }[] {
  return LOCALES.map((locale) => ({
    dateTypeId,
    locale,
    title: preset.i18n[locale].title,
    description: preset.i18n[locale].description,
  }));
}

export type SlotTemplate = {
  date: string;
  startTime: string;
  endTime: string | null;
  sortOrder: number;
};

/** ISO date (UTC) for `daysAhead` from now. */
function isoDaysAhead(daysAhead: number): string {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

/** Days until the next given weekday (0=Sun..6=Sat), at least 1 day ahead. */
function daysUntilWeekday(weekday: number): number {
  const today = new Date();
  today.setUTCHours(12, 0, 0, 0);
  const diff = (weekday - today.getUTCDay() + 7) % 7;
  return diff === 0 ? 7 : diff;
}

/**
 * Generates a small starter set of upcoming slots (next Friday + Saturday), so
 * auto-created invitations never show past dates. The owner can edit these later.
 */
export function generateDefaultSlots(): SlotTemplate[] {
  const friday = isoDaysAhead(daysUntilWeekday(5));
  const saturday = isoDaysAhead(daysUntilWeekday(6));
  return [
    { date: friday, startTime: "19:00", endTime: null, sortOrder: 1 },
    { date: friday, startTime: "20:00", endTime: null, sortOrder: 2 },
    { date: saturday, startTime: "18:00", endTime: null, sortOrder: 1 },
    { date: saturday, startTime: "20:00", endTime: null, sortOrder: 2 },
  ];
}

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

/** A valid slug looks like "name-id" (at least two lowercase/number segments). */
export function isValidSlug(slug: string): boolean {
  return (
    typeof slug === "string" &&
    slug.length >= 3 &&
    slug.length <= 60 &&
    SLUG_RE.test(slug)
  );
}

/**
 * Derives a display name from the slug: everything before the last "-" segment
 * (the id), title-cased. "maria-clara-x7k2p" -> "Maria Clara".
 */
export function nameFromSlug(slug: string): string {
  const parts = slug.split("-");
  const nameParts = parts.slice(0, -1); // drop the id segment
  const words = nameParts.length ? nameParts : parts;
  const name = words
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ")
    .trim();
  return name || "Você";
}
