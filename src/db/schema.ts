import { sql, relations } from "drizzle-orm";
import {
  sqliteTable,
  integer,
  text,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";

/**
 * Invitation status lifecycle:
 *   pending   -> just created, recipient has not answered yet
 *   accepted  -> recipient clicked "yes", is choosing plan details
 *   completed -> recipient confirmed date type + slot
 */
export const INVITATION_STATUSES = ["pending", "accepted", "completed"] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const invitations = sqliteTable(
  "invitations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    recipientName: text("recipient_name").notNull(),
    locale: text("locale").notNull().default("pt-BR"),
    status: text("status", { enum: INVITATION_STATUSES })
      .notNull()
      .default("pending"),
    isActive: integer("is_active", { mode: "boolean" })
      .notNull()
      .default(true),
    acceptedAt: integer("accepted_at", { mode: "timestamp_ms" }),
    completedAt: integer("completed_at", { mode: "timestamp_ms" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [uniqueIndex("invitations_slug_unique").on(table.slug)]
);

export const dateTypes = sqliteTable(
  "date_types",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    invitationId: integer("invitation_id")
      .notNull()
      .references(() => invitations.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    emoji: text("emoji"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: integer("is_active", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index("date_types_invitation_idx").on(table.invitationId)]
);

/**
 * Per-language title/description for a date type (1:N).
 * `date_types.title/description` stay as the default/fallback; a matching
 * translation for the invitation's locale overrides them at render time.
 */
export const dateTypeTranslations = sqliteTable(
  "date_type_translations",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    dateTypeId: integer("date_type_id")
      .notNull()
      .references(() => dateTypes.id, { onDelete: "cascade" }),
    locale: text("locale").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
  },
  (table) => [
    uniqueIndex("date_type_translations_unique").on(
      table.dateTypeId,
      table.locale
    ),
  ]
);

export const availabilitySlots = sqliteTable(
  "availability_slots",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    invitationId: integer("invitation_id")
      .notNull()
      .references(() => invitations.id, { onDelete: "cascade" }),
    // ISO date, e.g. "2026-09-05"
    date: text("date").notNull(),
    // 24h "HH:MM"
    startTime: text("start_time").notNull(),
    endTime: text("end_time"),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: integer("is_active", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index("availability_slots_invitation_idx").on(table.invitationId)]
);

export const dateResponses = sqliteTable(
  "date_responses",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    // one response per invitation
    invitationId: integer("invitation_id")
      .notNull()
      .references(() => invitations.id, { onDelete: "cascade" }),
    dateTypeId: integer("date_type_id")
      .notNull()
      .references(() => dateTypes.id),
    availabilitySlotId: integer("availability_slot_id")
      .notNull()
      .references(() => availabilitySlots.id),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    uniqueIndex("date_responses_invitation_unique").on(table.invitationId),
  ]
);

/**
 * Single-row global configuration (id is always 1).
 * `maxInvitations` caps how many invitations can be auto-created from URLs, so
 * random visitors can't flood the database. Raise it here to allow more.
 */
export const appConfig = sqliteTable("app_config", {
  id: integer("id").primaryKey(),
  maxInvitations: integer("max_invitations").notNull().default(20),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
});

export const invitationsRelations = relations(invitations, ({ many, one }) => ({
  dateTypes: many(dateTypes),
  availabilitySlots: many(availabilitySlots),
  response: one(dateResponses, {
    fields: [invitations.id],
    references: [dateResponses.invitationId],
  }),
}));

export const dateTypesRelations = relations(dateTypes, ({ one, many }) => ({
  invitation: one(invitations, {
    fields: [dateTypes.invitationId],
    references: [invitations.id],
  }),
  translations: many(dateTypeTranslations),
}));

export const dateTypeTranslationsRelations = relations(
  dateTypeTranslations,
  ({ one }) => ({
    dateType: one(dateTypes, {
      fields: [dateTypeTranslations.dateTypeId],
      references: [dateTypes.id],
    }),
  })
);

export const availabilitySlotsRelations = relations(
  availabilitySlots,
  ({ one }) => ({
    invitation: one(invitations, {
      fields: [availabilitySlots.invitationId],
      references: [invitations.id],
    }),
  })
);

export const dateResponsesRelations = relations(dateResponses, ({ one }) => ({
  invitation: one(invitations, {
    fields: [dateResponses.invitationId],
    references: [invitations.id],
  }),
  dateType: one(dateTypes, {
    fields: [dateResponses.dateTypeId],
    references: [dateTypes.id],
  }),
  availabilitySlot: one(availabilitySlots, {
    fields: [dateResponses.availabilitySlotId],
    references: [availabilitySlots.id],
  }),
}));

export type Invitation = typeof invitations.$inferSelect;
export type DateType = typeof dateTypes.$inferSelect;
export type DateTypeTranslation = typeof dateTypeTranslations.$inferSelect;
export type AvailabilitySlot = typeof availabilitySlots.$inferSelect;
export type DateResponse = typeof dateResponses.$inferSelect;
export type AppConfig = typeof appConfig.$inferSelect;
