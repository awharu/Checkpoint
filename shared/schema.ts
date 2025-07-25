import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const checkpoints = pgTable("checkpoints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'dui', 'speed', 'general'
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  address: text("address"),
  description: text("description"),
  reportedAt: timestamp("reported_at").notNull().default(sql`now()`),
  confirmations: integer("confirmations").notNull().default(0),
  denials: integer("denials").notNull().default(0),
  isActive: text("is_active").notNull().default("true"), // 'true' or 'false' as text for simplicity
});

export const insertCheckpointSchema = createInsertSchema(checkpoints).omit({
  id: true,
  reportedAt: true,
  confirmations: true,
  denials: true,
  isActive: true,
});

export const updateCheckpointSchema = z.object({
  action: z.enum(["confirm", "deny"]),
});

export type InsertCheckpoint = z.infer<typeof insertCheckpointSchema>;
export type Checkpoint = typeof checkpoints.$inferSelect;
export type UpdateCheckpoint = z.infer<typeof updateCheckpointSchema>;
