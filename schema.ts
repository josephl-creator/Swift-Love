import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// API Request/Response Types (Moving to top for reference)
export const scrapeRequestSchema = z.object({
  url: z.string().url("Please enter a valid URL (e.g., https://example.com)")
});

export const scrapeResponseSchema = z.object({
  html: z.string(),
  css: z.array(z.object({
    type: z.enum(['inline', 'external']),
    content: z.string().optional(),
    url: z.string().optional()
  })),
  js: z.array(z.object({
    type: z.enum(['inline', 'external']),
    content: z.string().optional(),
    url: z.string().optional()
  })),
  meta: z.object({
    title: z.string(),
    description: z.string().optional(),
    icon: z.string().optional()
  })
});

export type ScrapeRequest = z.infer<typeof scrapeRequestSchema>;
export type ScrapeResponse = z.infer<typeof scrapeResponseSchema>;

export const scrapes = pgTable("scrapes", {
  id: serial("id").primaryKey(),
  url: text("url").notNull(),
  title: text("title"),
  stats: jsonb("stats").$type<{
    htmlSize: number;
    cssCount: number;
    jsCount: number;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertScrapeSchema = createInsertSchema(scrapes).omit({ 
  id: true, 
  createdAt: true,
  stats: true
});

export type Scrape = typeof scrapes.$inferSelect;
export type InsertScrape = z.infer<typeof insertScrapeSchema>;
