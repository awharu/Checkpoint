import { type Checkpoint, type InsertCheckpoint } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getCheckpoints(): Promise<Checkpoint[]>;
  getActiveCheckpoints(): Promise<Checkpoint[]>;
  getCheckpointById(id: string): Promise<Checkpoint | undefined>;
  createCheckpoint(checkpoint: InsertCheckpoint): Promise<Checkpoint>;
  updateCheckpoint(id: string, action: "confirm" | "deny"): Promise<Checkpoint | undefined>;
  deleteExpiredCheckpoints(): Promise<void>;
}

export class MemStorage implements IStorage {
  private checkpoints: Map<string, Checkpoint>;

  constructor() {
    this.checkpoints = new Map();
    
    // Add some sample data for demonstration
    const sampleCheckpoints: Checkpoint[] = [
      {
        id: randomUUID(),
        type: "dui",
        latitude: 37.7849,
        longitude: -122.4094,
        address: "Highway 101 Southbound near Exit 42",
        description: "Multiple police vehicles conducting sobriety checks. Causing traffic delays.",
        reportedAt: new Date(Date.now() - 23 * 60 * 1000), // 23 minutes ago
        confirmations: 8,
        denials: 1,
        isActive: "true"
      },
      {
        id: randomUUID(),
        type: "speed",
        latitude: 37.7649,
        longitude: -122.4294,
        address: "Market Street near 5th Avenue",
        description: "Speed enforcement with radar gun",
        reportedAt: new Date(Date.now() - 60 * 60 * 1000), // 1 hour ago
        confirmations: 5,
        denials: 0,
        isActive: "true"
      },
      {
        id: randomUUID(),
        type: "general",
        latitude: 37.7549,
        longitude: -122.4394,
        address: "Mission Street intersection",
        description: "General police presence, routine traffic stop",
        reportedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        confirmations: 3,
        denials: 0,
        isActive: "true"
      },
      {
        id: randomUUID(),
        type: "dui",
        latitude: 37.7949,
        longitude: -122.3994,
        address: "Bay Bridge approach",
        description: "DUI checkpoint setup, multiple lanes affected",
        reportedAt: new Date(Date.now() - 45 * 60 * 1000), // 45 minutes ago
        confirmations: 12,
        denials: 2,
        isActive: "true"
      }
    ];

    sampleCheckpoints.forEach(checkpoint => {
      this.checkpoints.set(checkpoint.id, checkpoint);
    });
  }

  async getCheckpoints(): Promise<Checkpoint[]> {
    return Array.from(this.checkpoints.values());
  }

  async getActiveCheckpoints(): Promise<Checkpoint[]> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    return Array.from(this.checkpoints.values()).filter(
      checkpoint => 
        checkpoint.isActive === "true" && 
        checkpoint.reportedAt > twentyFourHoursAgo
    );
  }

  async getCheckpointById(id: string): Promise<Checkpoint | undefined> {
    return this.checkpoints.get(id);
  }

  async createCheckpoint(insertCheckpoint: InsertCheckpoint): Promise<Checkpoint> {
    const id = randomUUID();
    const checkpoint: Checkpoint = {
      ...insertCheckpoint,
      id,
      reportedAt: new Date(),
      confirmations: 0,
      denials: 0,
      isActive: "true"
    };
    this.checkpoints.set(id, checkpoint);
    return checkpoint;
  }

  async updateCheckpoint(id: string, action: "confirm" | "deny"): Promise<Checkpoint | undefined> {
    const checkpoint = this.checkpoints.get(id);
    if (!checkpoint) {
      return undefined;
    }

    const updatedCheckpoint: Checkpoint = {
      ...checkpoint,
      confirmations: action === "confirm" ? checkpoint.confirmations + 1 : checkpoint.confirmations,
      denials: action === "deny" ? checkpoint.denials + 1 : checkpoint.denials,
    };

    this.checkpoints.set(id, updatedCheckpoint);
    return updatedCheckpoint;
  }

  async deleteExpiredCheckpoints(): Promise<void> {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    for (const [id, checkpoint] of this.checkpoints.entries()) {
      if (checkpoint.reportedAt < twentyFourHoursAgo) {
        this.checkpoints.delete(id);
      }
    }
  }
}

export const storage = new MemStorage();
