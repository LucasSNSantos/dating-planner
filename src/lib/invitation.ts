import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  invitations,
  dateTypes,
  dateTypeTranslations,
  availabilitySlots,
  dateResponses,
  appConfig,
  type Invitation,
  type DateType,
  type AvailabilitySlot,
} from "@/db/schema";
import {
  DEFAULT_DATE_TYPES,
  DEFAULT_LOCALE_FOR_NEW,
  DEFAULT_MAX_INVITATIONS,
  generateDefaultSlots,
  isValidSlug,
  nameFromSlug,
  presetBase,
  presetTranslationRows,
} from "./defaults";
import { normalizeLocale } from "@/i18n/get-translations";

/**
 * Replaces each date type's title/description with the translation matching the
 * given locale (falling back to the stored default when none exists).
 */
export async function localizeDateTypes(
  types: DateType[],
  locale: string
): Promise<DateType[]> {
  if (types.length === 0) return types;
  const resolved = normalizeLocale(locale);
  const rows = await db
    .select()
    .from(dateTypeTranslations)
    .where(
      and(
        inArray(
          dateTypeTranslations.dateTypeId,
          types.map((t) => t.id)
        ),
        eq(dateTypeTranslations.locale, resolved)
      )
    );
  const byId = new Map(rows.map((r) => [r.dateTypeId, r]));
  return types.map((t) => {
    const tr = byId.get(t.id);
    return tr ? { ...t, title: tr.title, description: tr.description } : t;
  });
}

export type InvitationWithOptions = {
  invitation: Invitation;
  dateTypes: DateType[];
  slots: AvailabilitySlot[];
};

export type CompletedResponse = {
  dateType: DateType;
  slot: AvailabilitySlot;
};

/** Loads an active invitation by slug, or null if missing/disabled. */
export async function getActiveInvitationBySlug(
  slug: string
): Promise<Invitation | null> {
  const [row] = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.slug, slug), eq(invitations.isActive, true)))
    .limit(1);
  return row ?? null;
}

/** Reads the max-invitations cap from app_config (creates the row if missing). */
export async function getMaxInvitations(): Promise<number> {
  const [row] = await db.select().from(appConfig).where(eq(appConfig.id, 1)).limit(1);
  if (row) return row.maxInvitations;
  await db
    .insert(appConfig)
    .values({ id: 1, maxInvitations: DEFAULT_MAX_INVITATIONS })
    .onConflictDoNothing();
  return DEFAULT_MAX_INVITATIONS;
}

export async function countInvitations(): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(invitations);
  return Number(row?.count ?? 0);
}

/** Inserts a new invitation (derived from the slug) plus its default options. */
async function createInvitationFromSlug(slug: string): Promise<Invitation> {
  const [invitation] = await db
    .insert(invitations)
    .values({
      slug,
      recipientName: nameFromSlug(slug),
      locale: DEFAULT_LOCALE_FOR_NEW,
      status: "pending",
      isActive: true,
    })
    .returning();

  // Insert one date type per preset, then its translations for every locale.
  for (const preset of DEFAULT_DATE_TYPES) {
    const base = presetBase(preset);
    const [row] = await db
      .insert(dateTypes)
      .values({
        invitationId: invitation.id,
        title: base.title,
        description: base.description,
        emoji: preset.emoji,
        sortOrder: preset.sortOrder,
      })
      .returning({ id: dateTypes.id });
    await db.insert(dateTypeTranslations).values(
      presetTranslationRows(row.id, preset)
    );
  }

  await db.insert(availabilitySlots).values(
    generateDefaultSlots().map((s) => ({
      invitationId: invitation.id,
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      sortOrder: s.sortOrder,
    }))
  );

  return invitation;
}

export type GetOrCreateResult =
  | { status: "ok"; invitation: Invitation }
  | { status: "invalid" }
  | { status: "limit_reached" };

/**
 * Returns the invitation for `slug`, creating it on first visit.
 * - existing active slug  -> returns it (caller shows current state/plan)
 * - existing but disabled -> "invalid"
 * - new slug, under cap   -> creates + returns it
 * - new slug, cap reached -> "limit_reached"
 */
export async function getOrCreateInvitationBySlug(
  slug: string
): Promise<GetOrCreateResult> {
  if (!isValidSlug(slug)) return { status: "invalid" };

  const active = await getActiveInvitationBySlug(slug);
  if (active) return { status: "ok", invitation: active };

  // Slug exists but is deactivated -> don't recreate.
  const [anyExisting] = await db
    .select({ id: invitations.id })
    .from(invitations)
    .where(eq(invitations.slug, slug))
    .limit(1);
  if (anyExisting) return { status: "invalid" };

  const max = await getMaxInvitations();
  const count = await countInvitations();
  if (count >= max) return { status: "limit_reached" };

  try {
    const invitation = await createInvitationFromSlug(slug);
    return { status: "ok", invitation };
  } catch (error) {
    // Likely a race on the unique slug — re-fetch and use the winner.
    const raced = await getActiveInvitationBySlug(slug);
    if (raced) return { status: "ok", invitation: raced };
    console.error("[getOrCreateInvitationBySlug] create failed", { slug, error });
    throw error;
  }
}

/** Loads the invitation together with its active date types and slots (ordered). */
export async function getInvitationWithOptions(
  slug: string
): Promise<InvitationWithOptions | null> {
  const invitation = await getActiveInvitationBySlug(slug);
  if (!invitation) return null;

  const [types, slots] = await Promise.all([
    db
      .select()
      .from(dateTypes)
      .where(
        and(
          eq(dateTypes.invitationId, invitation.id),
          eq(dateTypes.isActive, true)
        )
      )
      .orderBy(asc(dateTypes.sortOrder), asc(dateTypes.id)),
    db
      .select()
      .from(availabilitySlots)
      .where(
        and(
          eq(availabilitySlots.invitationId, invitation.id),
          eq(availabilitySlots.isActive, true)
        )
      )
      .orderBy(
        asc(availabilitySlots.date),
        asc(availabilitySlots.startTime),
        asc(availabilitySlots.sortOrder)
      ),
  ]);

  const localizedTypes = await localizeDateTypes(types, invitation.locale);
  return { invitation, dateTypes: localizedTypes, slots };
}

/** Loads a completed invitation's chosen date type + slot (localized). */
export async function getCompletedResponse(
  invitationId: number,
  locale: string
): Promise<CompletedResponse | null> {
  const [response] = await db
    .select()
    .from(dateResponses)
    .where(eq(dateResponses.invitationId, invitationId))
    .limit(1);
  if (!response) return null;

  const [dateType] = await db
    .select()
    .from(dateTypes)
    .where(eq(dateTypes.id, response.dateTypeId))
    .limit(1);
  const [slot] = await db
    .select()
    .from(availabilitySlots)
    .where(eq(availabilitySlots.id, response.availabilitySlotId))
    .limit(1);

  if (!dateType || !slot) return null;
  const [localized] = await localizeDateTypes([dateType], locale);
  return { dateType: localized, slot };
}

/** Groups slots by date for a nicer UI: [{ date, slots[] }]. */
export function groupSlotsByDate(slots: AvailabilitySlot[]): {
  date: string;
  slots: AvailabilitySlot[];
}[] {
  const map = new Map<string, AvailabilitySlot[]>();
  for (const slot of slots) {
    const existing = map.get(slot.date);
    if (existing) existing.push(slot);
    else map.set(slot.date, [slot]);
  }
  return Array.from(map.entries()).map(([date, s]) => ({ date, slots: s }));
}

export { buildSlug, randomSlugSuffix } from "./slug";
