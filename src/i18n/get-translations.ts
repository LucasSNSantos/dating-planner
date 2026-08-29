import {
  translations,
  LOCALES,
  DEFAULT_LOCALE,
  type Locale,
  type TranslationKey,
} from "./translations";

export function normalizeLocale(locale: string | null | undefined): Locale {
  if (locale && (LOCALES as readonly string[]).includes(locale)) {
    return locale as Locale;
  }
  return DEFAULT_LOCALE;
}

export type Translator = (
  key: TranslationKey,
  vars?: Record<string, string>
) => string;

/**
 * Returns a small translator bound to a locale.
 * Supports `{name}`-style interpolation. Falls back to pt-BR for unknown locales.
 */
export function getTranslations(locale: string | null | undefined): {
  locale: Locale;
  t: Translator;
} {
  const resolved = normalizeLocale(locale);
  const dict = translations[resolved];

  const t: Translator = (key, vars) => {
    let value = dict[key] ?? translations[DEFAULT_LOCALE][key] ?? key;
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, replacement);
      }
    }
    return value;
  };

  return { locale: resolved, t };
}
