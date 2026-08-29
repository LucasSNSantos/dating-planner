import "dotenv/config";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "../src/db/schema";
import {
  invitations,
  dateTypes,
  dateTypeTranslations,
  availabilitySlots,
} from "../src/db/schema";
import { LOCALES, DEFAULT_LOCALE } from "../src/i18n/translations";
import { buildSlug } from "../src/lib/slug";
import {
  DEFAULT_DATE_TYPES,
  presetBase,
  presetTranslationRows,
} from "../src/lib/defaults";

/**
 * Usage:
 *   npm run db:invite -- --name "Ana" --locale pt-BR
 *
 * Creates a new invitation with a random, hard-to-guess slug and a starter set
 * of date types + availability slots you can then tweak in Drizzle Studio.
 */
function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 ? process.argv[idx + 1] : undefined;
}

const name = getArg("--name");
if (!name) {
  console.error('Missing --name. Example:\n  npm run db:invite -- --name "Ana" --locale pt-BR');
  process.exit(1);
}

const rawLocale = getArg("--locale") ?? DEFAULT_LOCALE;
const locale = (LOCALES as readonly string[]).includes(rawLocale)
  ? rawLocale
  : DEFAULT_LOCALE;

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  throw new Error("TURSO_DATABASE_URL is not set (check your .env).");
}

const db = drizzle({
  connection: { url, authToken: process.env.TURSO_AUTH_TOKEN },
  schema,
});

async function main() {
  const slug = buildSlug(name!);

  const [invitation] = await db
    .insert(invitations)
    .values({ slug, recipientName: name!, locale, status: "pending", isActive: true })
    .returning();

  // Starter set: first two presets, each with translations for every locale.
  for (const preset of DEFAULT_DATE_TYPES.slice(0, 2)) {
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
    { invitationId: invitation.id, date: "2026-09-05", startTime: "20:00", sortOrder: 2 },
  ]);

  console.log("✅ Invitation created.");
  console.log(`   Name:   ${invitation.recipientName}`);
  console.log(`   Locale: ${invitation.locale}`);
  console.log(`   URL:    /invite/${invitation.slug}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Failed:", err);
    process.exit(1);
  });
