import { db } from "./db";
import {
  queries,
  feedback,
  type SubmitFeedbackRequest,
  type Query,
  type Feedback
} from "@shared/schema";

export interface IStorage {
  // Queries
  saveQuery(queryText: string, responseText: string, cropContext: string, relevanceScore: number): Promise<Query>;
  getRecentQueries(): Promise<Query[]>;
  
  // Feedback
  createFeedback(feedbackData: SubmitFeedbackRequest): Promise<Feedback>;
}

// --- In-memory fallback (used when DATABASE_URL is not set) ---
class InMemoryStorage implements IStorage {
  private queries: Query[] = [];
  private feedbacks: Feedback[] = [];
  private nextQueryId = 1;
  private nextFeedbackId = 1;

  async saveQuery(queryText: string, responseText: string, cropContext: string, relevanceScore: number): Promise<Query> {
    const row: Query = {
      id: this.nextQueryId++,
      queryText,
      responseText,
      cropContext,
      relevanceScore,
      createdAt: new Date(),
    };
    this.queries.unshift(row);
    return row;
  }

  async getRecentQueries(): Promise<Query[]> {
    return this.queries.slice(0, 10);
  }

  async createFeedback(feedbackData: SubmitFeedbackRequest): Promise<Feedback> {
    const row: Feedback = {
      id: this.nextFeedbackId++,
      name: feedbackData.name,
      message: feedbackData.message,
      createdAt: new Date(),
    };
    this.feedbacks.push(row);
    return row;
  }
}

// --- Database storage (used when DATABASE_URL is set) ---
class DatabaseStorage implements IStorage {
  async saveQuery(queryText: string, responseText: string, cropContext: string, relevanceScore: number): Promise<Query> {
    const [newQuery] = await db!.insert(queries).values({
      queryText,
      responseText,
      cropContext,
      relevanceScore
    }).returning();
    return newQuery;
  }

  async getRecentQueries(): Promise<Query[]> {
    return await db!.select().from(queries).limit(10).orderBy(queries.createdAt);
  }

  async createFeedback(feedbackData: SubmitFeedbackRequest): Promise<Feedback> {
    const [newFeedback] = await db!.insert(feedback).values(feedbackData).returning();
    return newFeedback;
  }
}

// Export the right implementation based on whether a DB is connected
export const storage: IStorage = db ? new DatabaseStorage() : new InMemoryStorage();
