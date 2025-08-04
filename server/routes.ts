import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertConnectionSchema, insertMappingSchema, insertMigrationSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Dashboard routes
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getSystemMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch metrics" });
    }
  });

  // Connection routes
  app.get("/api/connections", async (req, res) => {
    try {
      const connections = await storage.getConnections();
      res.json(connections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch connections" });
    }
  });

  app.get("/api/connections/:id", async (req, res) => {
    try {
      const connection = await storage.getConnection(req.params.id);
      if (!connection) {
        return res.status(404).json({ message: "Connection not found" });
      }
      res.json(connection);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch connection" });
    }
  });

  app.post("/api/connections", async (req, res) => {
    try {
      const validatedData = insertConnectionSchema.parse(req.body);
      const connection = await storage.createConnection(validatedData);
      res.status(201).json(connection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create connection" });
    }
  });

  app.put("/api/connections/:id", async (req, res) => {
    try {
      const connection = await storage.updateConnection(req.params.id, req.body);
      res.json(connection);
    } catch (error) {
      if (error instanceof Error && error.message === "Connection not found") {
        return res.status(404).json({ message: "Connection not found" });
      }
      res.status(500).json({ message: "Failed to update connection" });
    }
  });

  app.delete("/api/connections/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteConnection(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Connection not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete connection" });
    }
  });

  app.post("/api/connections/:id/test", async (req, res) => {
    try {
      const result = await storage.testConnection(req.params.id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to test connection" });
    }
  });

  // Mapping routes
  app.get("/api/mappings", async (req, res) => {
    try {
      const mappings = await storage.getMappings();
      res.json(mappings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch mappings" });
    }
  });

  app.get("/api/mappings/:id", async (req, res) => {
    try {
      const mapping = await storage.getMapping(req.params.id);
      if (!mapping) {
        return res.status(404).json({ message: "Mapping not found" });
      }
      res.json(mapping);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch mapping" });
    }
  });

  app.post("/api/mappings", async (req, res) => {
    try {
      const validatedData = insertMappingSchema.parse(req.body);
      const mapping = await storage.createMapping(validatedData);
      res.status(201).json(mapping);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create mapping" });
    }
  });

  app.put("/api/mappings/:id", async (req, res) => {
    try {
      const mapping = await storage.updateMapping(req.params.id, req.body);
      res.json(mapping);
    } catch (error) {
      if (error instanceof Error && error.message === "Mapping not found") {
        return res.status(404).json({ message: "Mapping not found" });
      }
      res.status(500).json({ message: "Failed to update mapping" });
    }
  });

  app.delete("/api/mappings/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMapping(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Mapping not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete mapping" });
    }
  });

  // Migration routes
  app.get("/api/migrations", async (req, res) => {
    try {
      const migrations = await storage.getMigrations();
      res.json(migrations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch migrations" });
    }
  });

  app.get("/api/migrations/:id", async (req, res) => {
    try {
      const migration = await storage.getMigration(req.params.id);
      if (!migration) {
        return res.status(404).json({ message: "Migration not found" });
      }
      res.json(migration);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch migration" });
    }
  });

  app.post("/api/migrations", async (req, res) => {
    try {
      const validatedData = insertMigrationSchema.parse(req.body);
      const migration = await storage.createMigration(validatedData);
      res.status(201).json(migration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create migration" });
    }
  });

  app.put("/api/migrations/:id", async (req, res) => {
    try {
      const migration = await storage.updateMigration(req.params.id, req.body);
      res.json(migration);
    } catch (error) {
      if (error instanceof Error && error.message === "Migration not found") {
        return res.status(404).json({ message: "Migration not found" });
      }
      res.status(500).json({ message: "Failed to update migration" });
    }
  });

  app.delete("/api/migrations/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMigration(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Migration not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete migration" });
    }
  });

  app.get("/api/migrations/:id/logs", async (req, res) => {
    try {
      const logs = await storage.getMigrationLogs(req.params.id);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch migration logs" });
    }
  });

  // Testing routes
  app.post("/api/test/transformation", async (req, res) => {
    try {
      const { sourceData, mappingId } = req.body;
      if (!sourceData || !mappingId) {
        return res.status(400).json({ message: "sourceData and mappingId are required" });
      }
      
      const result = await storage.testTransformation(sourceData, mappingId);
      res.json(result);
    } catch (error) {
      res.status(500).json({ message: "Failed to test transformation" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
