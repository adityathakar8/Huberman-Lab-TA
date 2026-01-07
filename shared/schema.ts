import { pgTable, text, serial, timestamp, jsonb, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const episodes = pgTable("episodes", {
  id: serial("id").primaryKey(),
  videoId: text("video_id").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  publishedAt: timestamp("published_at").notNull(),
  duration: text("duration").notNull(),
  thumbnailUrl: text("thumbnail_url").notNull(),
  summary: text("summary"), // AI generated summary
  categories: jsonb("categories").$type<string[]>().default([]), // Array of category slugs
  syncedAt: timestamp("synced_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
});

export const insertEpisodeSchema = createInsertSchema(episodes).omit({
  id: true,
  syncedAt: true,
  summary: true,
  categories: true
});

export type Episode = typeof episodes.$inferSelect;
export type InsertEpisode = z.infer<typeof insertEpisodeSchema>;
export type Category = typeof categories.$inferSelect;

export const chatRequestSchema = z.object({
  message: z.string(),
});

export const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
});
