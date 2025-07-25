import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCheckpointSchema, updateCheckpointSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all active checkpoints
  app.get("/api/checkpoints", async (req, res) => {
    try {
      const checkpoints = await storage.getActiveCheckpoints();
      res.json(checkpoints);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch checkpoints" });
    }
  });

  // Get checkpoint by ID
  app.get("/api/checkpoints/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const checkpoint = await storage.getCheckpointById(id);
      
      if (!checkpoint) {
        return res.status(404).json({ message: "Checkpoint not found" });
      }
      
      res.json(checkpoint);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch checkpoint" });
    }
  });

  // Create new checkpoint
  app.post("/api/checkpoints", async (req, res) => {
    try {
      const validatedData = insertCheckpointSchema.parse(req.body);
      const checkpoint = await storage.createCheckpoint(validatedData);
      res.status(201).json(checkpoint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid checkpoint data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create checkpoint" });
    }
  });

  // Update checkpoint (confirm/deny)
  app.patch("/api/checkpoints/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = updateCheckpointSchema.parse(req.body);
      
      const checkpoint = await storage.updateCheckpoint(id, validatedData.action);
      
      if (!checkpoint) {
        return res.status(404).json({ message: "Checkpoint not found" });
      }
      
      res.json(checkpoint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid update data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to update checkpoint" });
    }
  });

  // Clean up expired checkpoints (can be called periodically)
  app.delete("/api/checkpoints/cleanup", async (req, res) => {
    try {
      await storage.deleteExpiredCheckpoints();
      res.json({ message: "Expired checkpoints cleaned up" });
    } catch (error) {
      res.status(500).json({ message: "Failed to cleanup checkpoints" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
