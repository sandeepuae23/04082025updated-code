import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const connections = pgTable("connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'oracle' | 'elasticsearch'
  host: text("host").notNull(),
  port: integer("port").notNull(),
  database: text("database"),
  username: text("username"),
  password: text("password"),
  url: text("url"), // for elasticsearch
  status: text("status").notNull().default("disconnected"), // 'connected' | 'disconnected' | 'error'
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mappings = pgTable("mappings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sourceConnectionId: varchar("source_connection_id").references(() => connections.id).notNull(),
  targetConnectionId: varchar("target_connection_id").references(() => connections.id).notNull(),
  fieldMappings: jsonb("field_mappings").notNull(), // Array of field mapping rules
  transformationRules: jsonb("transformation_rules").notNull(), // Array of transformation rules
  businessRules: jsonb("business_rules").notNull().default('[]'), // Array of business rules
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const migrations = pgTable("migrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  mappingId: varchar("mapping_id").references(() => mappings.id).notNull(),
  sourceQuery: text("source_query").notNull(),
  status: text("status").notNull().default("pending"), // 'pending' | 'running' | 'completed' | 'failed' | 'paused'
  progress: integer("progress").notNull().default(0), // 0-100
  totalRecords: integer("total_records").default(0),
  processedRecords: integer("processed_records").default(0),
  errorCount: integer("error_count").default(0),
  batchSize: integer("batch_size").notNull().default(1000),
  workers: integer("workers").notNull().default(4),
  priority: text("priority").notNull().default("normal"), // 'low' | 'normal' | 'high'
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const migrationLogs = pgTable("migration_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  migrationId: varchar("migration_id").references(() => migrations.id).notNull(),
  level: text("level").notNull(), // 'info' | 'warn' | 'error'
  message: text("message").notNull(),
  details: jsonb("details"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Insert schemas
export const insertConnectionSchema = createInsertSchema(connections).omit({
  id: true,
  status: true,
  createdAt: true,
});

export const insertMappingSchema = createInsertSchema(mappings).omit({
  id: true,
  createdAt: true,
});

export const insertMigrationSchema = createInsertSchema(migrations).omit({
  id: true,
  status: true,
  progress: true,
  totalRecords: true,
  processedRecords: true,
  errorCount: true,
  startedAt: true,
  completedAt: true,
  errorMessage: true,
  createdAt: true,
});

// Types
export type Connection = typeof connections.$inferSelect;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;
export type Mapping = typeof mappings.$inferSelect;
export type InsertMapping = z.infer<typeof insertMappingSchema>;
export type Migration = typeof migrations.$inferSelect;
export type InsertMigration = z.infer<typeof insertMigrationSchema>;
export type MigrationLog = typeof migrationLogs.$inferSelect;

// Additional types for the application
export type FieldMappingRule = {
  id: string;
  sourceField: string;
  targetField: string;
  transformation: 'direct' | 'concatenate' | 'split' | 'uppercase' | 'lowercase' | 'date_format' | 'calculated' | 'constant' | 'conditional' | 'array_flatten' | 'array_filter' | 'array_aggregate';
  transformationConfig?: Record<string, any>;
  isRequired: boolean;
};

export type TransformationRule = {
  id: string;
  name: string;
  type: string;
  config: Record<string, any>;
  enabled: boolean;
};

export type BusinessRule = {
  id: string;
  name: string;
  description: string;
  condition: string;
  action: string;
  enabled: boolean;
};

export type SystemMetrics = {
  connections: number;
  completed: number;
  running: number;
  records: string;
  throughput: number;
  latency: number;
  errorRate: number;
};
