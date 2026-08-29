import "dotenv/config";
import { drizzle } from "drizzle-orm/libsql";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import {
  invitations,
  dateTypes,
  dateTypeTranslations,
  availabilitySlots,
  appConfig,
} from "../src/db/schema";
import {
  DEFAULT_MAX_INVITATIONS,
  DEFAULT_DATE_TYPES,
  presetBase,
  presetTranslationRows,
} from "../src/lib/defaults";

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  throw new Error("TURSO_DATABASE_URL is not set (check your .env).");
}

const db = drizzle({
  connection: { url, authToken: process.env.TURSO_AUTH_TOKEN },
  schema,
});

const SLUG = "ana-demo-x7k2p";

async function main() {
  // Ensure the global config row exists (cap on auto-created invitations).
  await db
    .insert(appConfig)
    .values({ id: 1, maxInvitations: DEFAULT_MAX_INVITATIONS })
    .onConflictDoNothing();

  // Idempotent: remove any previous demo invitation (cascade clears children).
  await db.delete(invitations).where(eq(invitations.slug, SLUG));

  const [invitation] = await db
    .insert(invitations)
    .values({
      slug: SLUG,
      recipientName: "Ana",
      locale: "pt-BR",
      status: "pending",
      isActive: true,
    })
    .returning();

  // All 4 presets, each with translations for pt-BR / en / it.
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
    await db
      .insert(dateTypeTranslations)
      .values(presetTranslationRows(row.id, preset));
  }

  await db.insert(availabilitySlots).values([
    { invitationId: invitation.id, date: "2026-09-04", startTime: "19:00", sortOrder: 1 },
    { invitationId: invitation.id, date: "2026-09-04", startTime: "20:00", sortOrder: 2 },
    { invitationId: invitation.id, date: "2026-09-05", startTime: "16:00", sortOrder: 1 },
    { invitationId: invitation.id, date: "2026-09-05", startTime: "18:00", sortOrder: 2 },
    { invitationId: invitation.id, date: "2026-09-05", startTime: "20:00", sortOrder: 3 },
  ]);

  console.log("✅ Seed complete.");
  console.log(`   Invitation: ${invitation.recipientName} (${invitation.locale})`);
  console.log(`   URL: /invite/${invitation.slug}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Seed failed:", err);
    process.exit(1);
  });
