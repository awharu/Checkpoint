import { type Checkpoint, type InsertCheckpoint, checkpoints } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and, gt } from "drizzle-orm";

export interface IStorage {
  getCheckpoints(): Promise<Checkpoint[]>;
  getActiveCheckpoints(): Promise<Checkpoint[]>;
  getCheckpointById(id: string): Promise<Checkpoint | undefined>;
  createCheckpoint(checkpoint: InsertCheckpoint): Promise<Checkpoint>;
  updateCheckpoint(id: string, action: "confirm" | "deny"): Promise<Checkpoint | undefined>;
  deleteExpiredCheckpoints(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCheckpoints(): Promise<Checkpoint[]> {
    return await db.select().from(checkpoints);
  }

  async getActiveCheckpoints(): Promise<Checkpoint[]> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    return await db.select()
      .from(checkpoints)
      .where(
        and(
          eq(checkpoints.isActive, "true"),
          gt(checkpoints.reportedAt, twentyFourHoursAgo)
        )
      );
  }

  async getCheckpointById(id: string): Promise<Checkpoint | undefined> {
    const [checkpoint] = await db.select().from(checkpoints).where(eq(checkpoints.id, id));
    return checkpoint || undefined;
  }

  async createCheckpoint(insertCheckpoint: InsertCheckpoint): Promise<Checkpoint> {
    const [checkpoint] = await db
      .insert(checkpoints)
      .values(insertCheckpoint)
      .returning();
    return checkpoint;
  }

  async updateCheckpoint(id: string, action: "confirm" | "deny"): Promise<Checkpoint | undefined> {
    const [existingCheckpoint] = await db.select().from(checkpoints).where(eq(checkpoints.id, id));
    
    if (!existingCheckpoint) {
      return undefined;
    }

    const [updatedCheckpoint] = await db
      .update(checkpoints)
      .set({
        confirmations: action === "confirm" 
          ? existingCheckpoint.confirmations + 1 
          : existingCheckpoint.confirmations,
        denials: action === "deny" 
          ? existingCheckpoint.denials + 1 
          : existingCheckpoint.denials,
      })
      .where(eq(checkpoints.id, id))
      .returning();

    return updatedCheckpoint;
  }

  async deleteExpiredCheckpoints(): Promise<void> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    await db
      .delete(checkpoints)
      .where(
        gt(checkpoints.reportedAt, twentyFourHoursAgo)
      );
  }
}

export const storage = new DatabaseStorage();
