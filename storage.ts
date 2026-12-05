import { db } from "./db";
import { scrapes, type InsertScrape, type Scrape } from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  saveScrape(scrape: InsertScrape & { stats: any }): Promise<Scrape>;
  getHistory(): Promise<Scrape[]>;
  deleteScrape(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async saveScrape(scrape: InsertScrape & { stats: any }): Promise<Scrape> {
    const [saved] = await db.insert(scrapes).values(scrape).returning();
    return saved;
  }

  async getHistory(): Promise<Scrape[]> {
    return await db.select()
      .from(scrapes)
      .orderBy(desc(scrapes.createdAt))
      .limit(10);
  }

  async deleteScrape(id: number): Promise<boolean> {
    const [deleted] = await db.delete(scrapes)
      .where(eq(scrapes.id, id))
      .returning();
    return !!deleted;
  }
}

export const storage = new DatabaseStorage();
