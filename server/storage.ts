import { db } from "./db";
import {
  episodes,
  categories,
  type Episode,
  type InsertEpisode,
  type Category
} from "@shared/schema";
import { eq, ilike, or, desc, sql, arrayContains } from "drizzle-orm";

export interface IStorage {
  // Episodes
  getAllEpisodes(): Promise<Episode[]>;
  searchEpisodes(query?: string, category?: string): Promise<Episode[]>;
  getEpisode(id: number): Promise<Episode | undefined>;
  getEpisodeByVideoId(videoId: string): Promise<Episode | undefined>;
  createEpisode(episode: InsertEpisode): Promise<Episode>;
  updateEpisode(id: number, updates: Partial<Episode>): Promise<Episode>;
  
  // Categories
  getAllCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(name: string, slug: string): Promise<Category>;
}

export class DatabaseStorage implements IStorage {
  async getAllEpisodes(): Promise<Episode[]> {
    return await db.select().from(episodes).orderBy(desc(episodes.publishedAt));
  }

  async searchEpisodes(query?: string, category?: string): Promise<Episode[]> {
    let conditions = [];

    if (query) {
      const search = `%${query}%`;
      conditions.push(
        or(
          ilike(episodes.title, search),
          ilike(episodes.description, search),
          ilike(episodes.summary, search)
        )
      );
    }

    if (category) {
      // JSONB array contains check
      conditions.push(sql`${episodes.categories} @> ${JSON.stringify([category])}`);
    }

    if (conditions.length === 0) {
      return this.getAllEpisodes();
    }

    return await db
      .select()
      .from(episodes)
      .where(conditions.length === 1 ? conditions[0] : sql.join(conditions, sql` AND `))
      .orderBy(desc(episodes.publishedAt));
  }

  async getEpisode(id: number): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.id, id));
    return episode;
  }

  async getEpisodeByVideoId(videoId: string): Promise<Episode | undefined> {
    const [episode] = await db.select().from(episodes).where(eq(episodes.videoId, videoId));
    return episode;
  }

  async createEpisode(insertEpisode: InsertEpisode): Promise<Episode> {
    const [episode] = await db.insert(episodes).values(insertEpisode).returning();
    return episode;
  }

  async updateEpisode(id: number, updates: Partial<Episode>): Promise<Episode> {
    const [episode] = await db
      .update(episodes)
      .set(updates)
      .where(eq(episodes.id, id))
      .returning();
    return episode;
  }

  async getAllCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(name: string, slug: string): Promise<Category> {
    const [category] = await db.insert(categories).values({ name, slug }).returning();
    return category;
  }
}

export const storage = new DatabaseStorage();
