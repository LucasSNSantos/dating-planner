"use server";

import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { invitations } from "@/db/schema";
import { getActiveInvitationBySlug } from "@/lib/invitation";

export type ActionResult =
  | { ok: true }
  | { ok: false; error: "not_found" | "unknown" };

/**
 * Marks an invitation as accepted. Idempotent: re-accepting an already
 * accepted/completed invitation is a no-op success.
 */
export async function acceptInvitation(slug: string): Promise<ActionResult> {
  try {
    const invitation = await getActiveInvitationBySlug(slug);
    if (!invitation) return { ok: false, error: "not_found" };

    if (invitation.status === "pending") {
      const now = new Date();
      await db
        .update(invitations)
        .set({ status: "accepted", acceptedAt: now, updatedAt: now })
        .where(
          and(
            eq(invitations.id, invitation.id),
            eq(invitations.status, "pending")
          )
        );
    }

    return { ok: true };
  } catch (error) {
    console.error("[acceptInvitation] failed", { slug, error });
    return { ok: false, error: "unknown" };
  }
}
