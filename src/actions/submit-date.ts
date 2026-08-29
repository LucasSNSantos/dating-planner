"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  invitations,
  dateTypes,
  availabilitySlots,
  dateResponses,
} from "@/db/schema";
import { getActiveInvitationBySlug } from "@/lib/invitation";

export type SubmitResult =
  | { ok: true }
  | { ok: false; error: "not_found" | "invalid_selection" | "unknown" };

/**
 * Persists the recipient's final choice.
 * All ownership/validity checks run server-side — the client cannot pick a
 * date type or slot that belongs to another invitation or is inactive.
 */
export async function submitDate(
  slug: string,
  dateTypeId: number,
  availabilitySlotId: number
): Promise<SubmitResult> {
  try {
    if (
      !Number.isInteger(dateTypeId) ||
      !Number.isInteger(availabilitySlotId)
    ) {
      return { ok: false, error: "invalid_selection" };
    }

    const invitation = await getActiveInvitationBySlug(slug);
    if (!invitation) return { ok: false, error: "not_found" };

    // Validate the date type belongs to THIS invitation and is active.
    const [dateType] = await db
      .select()
      .from(dateTypes)
      .where(
        and(
          eq(dateTypes.id, dateTypeId),
          eq(dateTypes.invitationId, invitation.id),
          eq(dateTypes.isActive, true)
        )
      )
      .limit(1);
    if (!dateType) return { ok: false, error: "invalid_selection" };

    // Validate the slot belongs to THIS invitation and is active.
    const [slot] = await db
      .select()
      .from(availabilitySlots)
      .where(
        and(
          eq(availabilitySlots.id, availabilitySlotId),
          eq(availabilitySlots.invitationId, invitation.id),
          eq(availabilitySlots.isActive, true)
        )
      )
      .limit(1);
    if (!slot) return { ok: false, error: "invalid_selection" };

    const now = new Date();

    // Upsert the single response for this invitation (no duplicates).
    await db
      .insert(dateResponses)
      .values({
        invitationId: invitation.id,
        dateTypeId: dateType.id,
        availabilitySlotId: slot.id,
      })
      .onConflictDoUpdate({
        target: dateResponses.invitationId,
        set: {
          dateTypeId: dateType.id,
          availabilitySlotId: slot.id,
          updatedAt: now,
        },
      });

    await db
      .update(invitations)
      .set({ status: "completed", completedAt: now, updatedAt: now })
      .where(eq(invitations.id, invitation.id));

    return { ok: true };
  } catch (error) {
    console.error("[submitDate] failed", {
      slug,
      dateTypeId,
      availabilitySlotId,
      error,
    });
    return { ok: false, error: "unknown" };
  }
}
