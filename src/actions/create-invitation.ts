"use server";

import { db } from "@/db";
import {
  invitations,
  dateTypes,
  dateTypeTranslations,
  availabilitySlots,
} from "@/db/schema";
import {
  DEFAULT_DATE_TYPES,
  presetBase,
  presetTranslationRows,
} from "@/lib/defaults";
import { buildSlug } from "@/lib/slug";
import { getMaxInvitations, countInvitations } from "@/lib/invitation";
import { LOCALES, DEFAULT_LOCALE } from "@/i18n/translations";

export type CreateInput = {
  recipientName: string;
  locale: string;
  /** Indexes into DEFAULT_DATE_TYPES that the owner wants to show. */
  dateTypeIndexes: number[];
  slots: { date: string; startTime: string }[];
};

export type CreateResult =
  | { ok: true; slug: string }
  | { ok: false; error: "invalid" | "limit_reached" | "unknown" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_SLOTS = 24;

function isValidDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Creates an invitation from the homepage setup form.
 * All content is validated/normalized server-side; date types come from the
 * trusted presets (the client only sends which ones to include).
 */
export async function createInvitation(
  input: CreateInput
): Promise<CreateResult> {
  try {
    const name = (input.recipientName ?? "").trim().replace(/\s+/g, " ");
    if (name.length < 1 || name.length > 40) {
      return { ok: false, error: "invalid" };
    }

    const locale = (LOCALES as readonly string[]).includes(input.locale)
      ? input.locale
      : DEFAULT_LOCALE;

    // Resolve selected date-type presets (dedupe, validate indexes).
    const indexes = Array.from(new Set(input.dateTypeIndexes ?? [])).filter(
      (i) => Number.isInteger(i) && i >= 0 && i < DEFAULT_DATE_TYPES.length
    );
    if (indexes.length === 0) return { ok: false, error: "invalid" };

    // Validate + dedupe slots.
    const seen = new Set<string>();
    const slots: { date: string; startTime: string }[] = [];
    for (const raw of input.slots ?? []) {
      const date = (raw?.date ?? "").trim();
      const startTime = (raw?.startTime ?? "").trim();
      if (!isValidDate(date) || !TIME_RE.test(startTime)) {
        return { ok: false, error: "invalid" };
      }
      const key = `${date} ${startTime}`;
      if (seen.has(key)) continue;
      seen.add(key);
      slots.push({ date, startTime });
    }
    if (slots.length === 0 || slots.length > MAX_SLOTS) {
      return { ok: false, error: "invalid" };
    }

    // Respect the anti-abuse cap (the public form can be hit by anyone).
    const [max, count] = await Promise.all([
      getMaxInvitations(),
      countInvitations(),
    ]);
    if (count >= max) return { ok: false, error: "limit_reached" };

    // Insert invitation, retrying on the (rare) slug collision.
    let invitationId: number | null = null;
    let slug = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      slug = buildSlug(name);
      try {
        const [row] = await db
          .insert(invitations)
          .values({ slug, recipientName: name, locale, status: "pending", isActive: true })
          .returning({ id: invitations.id });
        invitationId = row.id;
        break;
      } catch {
        // likely unique-slug collision — try a new suffix
      }
    }
    if (invitationId === null) return { ok: false, error: "unknown" };

    // Insert each selected date type + its translations for every locale.
    for (const [order, i] of indexes.entries()) {
      const preset = DEFAULT_DATE_TYPES[i];
      const base = presetBase(preset);
      const [row] = await db
        .insert(dateTypes)
        .values({
          invitationId,
          title: base.title,
          description: base.description,
          emoji: preset.emoji,
          sortOrder: order + 1,
        })
        .returning({ id: dateTypes.id });
      await db
        .insert(dateTypeTranslations)
        .values(presetTranslationRows(row.id, preset));
    }

    // Sort slots by date/time for a tidy plan page.
    slots.sort((a, b) =>
      a.date === b.date
        ? a.startTime.localeCompare(b.startTime)
        : a.date.localeCompare(b.date)
    );
    await db.insert(availabilitySlots).values(
      slots.map((s, order) => ({
        invitationId,
        date: s.date,
        startTime: s.startTime,
        endTime: null,
        sortOrder: order + 1,
      }))
    );

    return { ok: true, slug };
  } catch (error) {
    console.error("[createInvitation] failed", { error });
    return { ok: false, error: "unknown" };
  }
}
