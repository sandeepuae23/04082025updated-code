import { 
  type Connection, 
  type InsertConnection,
  type Mapping,
  type InsertMapping,
  type Migration,
  type InsertMigration,
  type MigrationLog,
  type SystemMetrics
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Connections
  getConnections(): Promise<Connection[]>;
  getConnection(id: string): Promise<Connection | undefined>;
  createConnection(connection: InsertConnection): Promise<Connection>;
  updateConnection(id: string, updates: Partial<Connection>): Promise<Connection>;
  deleteConnection(id: string): Promise<boolean>;
  testConnection(id: string): Promise<{ success: boolean; message: string }>;

  // Mappings
  getMappings(): Promise<Mapping[]>;
  getMapping(id: string): Promise<Mapping | undefined>;
  createMapping(mapping: InsertMapping): Promise<Mapping>;
  updateMapping(id: string, updates: Partial<Mapping>): Promise<Mapping>;
  deleteMapping(id: string): Promise<boolean>;

  // Migrations
  getMigrations(): Promise<Migration[]>;
  getMigration(id: string): Promise<Migration | undefined>;
  createMigration(migration: InsertMigration): Promise<Migration>;
  updateMigration(id: string, updates: Partial<Migration>): Promise<Migration>;
  deleteMigration(id: string): Promise<boolean>;
  getMigrationLogs(migrationId: string): Promise<MigrationLog[]>;

  // Testing
  testTransformation(sourceData: any, mappingId: string): Promise<{ success: boolean; result?: any; error?: string; executionTime: number }>;

  // System metrics
  getSystemMetrics(): Promise<SystemMetrics>;
}

export class MemStorage implements IStorage {
  private connections: Map<string, Connection> = new Map();
  private mappings: Map<string, Mapping> = new Map();
  private migrations: Map<string, Migration> = new Map();
  private migrationLogs: Map<string, MigrationLog[]> = new Map();

  constructor() {
    this.initializeTestData();
  }

  private initializeTestData() {
    // Sample Oracle connection
    const oracleConn: Connection = {
      id: "oracle-prod-1",
      name: "Production DB",
      type: "oracle",
      host: "oracle-prod.company.com",
      port: 1521,
      database: "ORCL",
      username: "app_user",
      password: "***",
      url: null,
      status: "connected",
      createdAt: new Date(),
    };

    // Sample Elasticsearch connection
    const esConn: Connection = {
      id: "es-main-1",
      name: "Main Cluster",
      type: "elasticsearch",
      host: "elasticsearch.company.com",
      port: 9200,
      database: null,
      username: "elastic",
      password: "***",
      url: "https://elasticsearch.company.com:9200",
      status: "connected",
      createdAt: new Date(),
    };

    this.connections.set(oracleConn.id, oracleConn);
    this.connections.set(esConn.id, esConn);

    // Sample mapping
    const sampleMapping: Mapping = {
      id: "mapping-1",
      name: "Customer Orders Mapping",
      sourceConnectionId: oracleConn.id,
      targetConnectionId: esConn.id,
      fieldMappings: [
        {
          id: "field-1",
          sourceField: "CUSTOMER_ID",
          targetField: "customer.id",
          transformation: "direct",
          isRequired: true,
        },
        {
          id: "field-2",
          sourceField: "FIRST_NAME,LAST_NAME",
          targetField: "customer.fullName",
          transformation: "concatenate",
          transformationConfig: { separator: ", " },
          isRequired: true,
        },
      ],
      transformationRules: [],
      businessRules: [],
      createdAt: new Date(),
    };

    this.mappings.set(sampleMapping.id, sampleMapping);

    // Sample migration
    const sampleMigration: Migration = {
      id: "migration-1",
      name: "Customer Orders Migration",
      mappingId: sampleMapping.id,
      sourceQuery: "SELECT * FROM customers WHERE created_date >= SYSDATE - 30",
      status: "running",
      progress: 78,
      totalRecords: 200000,
      processedRecords: 156000,
      errorCount: 0,
      batchSize: 10000,
      workers: 4,
      priority: "normal",
      startedAt: new Date(Date.now() - 12 * 60 * 1000), // 12 minutes ago
      completedAt: null,
      errorMessage: null,
      createdAt: new Date(),
    };

    this.migrations.set(sampleMigration.id, sampleMigration);
  }

  // Connections
  async getConnections(): Promise<Connection[]> {
    return Array.from(this.connections.values());
  }

  async getConnection(id: string): Promise<Connection | undefined> {
    return this.connections.get(id);
  }

  async createConnection(insertConnection: InsertConnection): Promise<Connection> {
    const id = randomUUID();
    const connection: Connection = {
      ...insertConnection,
      id,
      status: "disconnected",
      createdAt: new Date(),
      database: insertConnection.database || null,
      username: insertConnection.username || null,
      password: insertConnection.password || null,
      url: insertConnection.url || null,
    };
    this.connections.set(id, connection);
    return connection;
  }

  async updateConnection(id: string, updates: Partial<Connection>): Promise<Connection> {
    const connection = this.connections.get(id);
    if (!connection) {
      throw new Error("Connection not found");
    }
    const updated = { ...connection, ...updates };
    this.connections.set(id, updated);
    return updated;
  }

  async deleteConnection(id: string): Promise<boolean> {
    return this.connections.delete(id);
  }

  async testConnection(id: string): Promise<{ success: boolean; message: string }> {
    const connection = this.connections.get(id);
    if (!connection) {
      return { success: false, message: "Connection not found" };
    }

    // Simulate connection test
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (connection.type === "oracle") {
      return { success: true, message: "Oracle database connection successful" };
    } else if (connection.type === "elasticsearch") {
      return { success: true, message: "Elasticsearch cluster connection successful" };
    }

    return { success: false, message: "Unknown connection type" };
  }

  // Mappings
  async getMappings(): Promise<Mapping[]> {
    return Array.from(this.mappings.values());
  }

  async getMapping(id: string): Promise<Mapping | undefined> {
    return this.mappings.get(id);
  }

  async createMapping(insertMapping: InsertMapping): Promise<Mapping> {
    const id = randomUUID();
    const mapping: Mapping = {
      ...insertMapping,
      id,
      createdAt: new Date(),
      businessRules: insertMapping.businessRules || [],
    };
    this.mappings.set(id, mapping);
    return mapping;
  }

  async updateMapping(id: string, updates: Partial<Mapping>): Promise<Mapping> {
    const mapping = this.mappings.get(id);
    if (!mapping) {
      throw new Error("Mapping not found");
    }
    const updated = { ...mapping, ...updates };
    this.mappings.set(id, updated);
    return updated;
  }

  async deleteMapping(id: string): Promise<boolean> {
    return this.mappings.delete(id);
  }

  // Migrations
  async getMigrations(): Promise<Migration[]> {
    return Array.from(this.migrations.values());
  }

  async getMigration(id: string): Promise<Migration | undefined> {
    return this.migrations.get(id);
  }

  async createMigration(insertMigration: InsertMigration): Promise<Migration> {
    const id = randomUUID();
    const migration: Migration = {
      ...insertMigration,
      id,
      status: "pending",
      progress: 0,
      totalRecords: 0,
      processedRecords: 0,
      errorCount: 0,
      batchSize: insertMigration.batchSize || 1000,
      workers: insertMigration.workers || 4,
      priority: insertMigration.priority || "normal",
      startedAt: null,
      completedAt: null,
      errorMessage: null,
      createdAt: new Date(),
    };
    this.migrations.set(id, migration);
    return migration;
  }

  async updateMigration(id: string, updates: Partial<Migration>): Promise<Migration> {
    const migration = this.migrations.get(id);
    if (!migration) {
      throw new Error("Migration not found");
    }
    const updated = { ...migration, ...updates };
    this.migrations.set(id, updated);
    return updated;
  }

  async deleteMigration(id: string): Promise<boolean> {
    return this.migrations.delete(id);
  }

  async getMigrationLogs(migrationId: string): Promise<MigrationLog[]> {
    return this.migrationLogs.get(migrationId) || [];
  }

  // Testing
  async testTransformation(sourceData: any, mappingId: string): Promise<{ success: boolean; result?: any; error?: string; executionTime: number }> {
    const startTime = Date.now();
    
    try {
      const mapping = await this.getMapping(mappingId);
      if (!mapping) {
        return { success: false, error: "Mapping not found", executionTime: Date.now() - startTime };
      }

      // Use the advanced transformation engine
      const { TransformationEngine } = await import("./transformation-engine");
      const engine = new TransformationEngine();
      
      const config = {
        fieldMappings: mapping.fieldMappings as any[],
        businessRules: mapping.businessRules as any[]
      };
      
      const result = await engine.executeTransformation(sourceData, config);
      
      return {
        success: result.success,
        result: result.result,
        error: result.error,
        executionTime: result.executionTime,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime,
      };
    }
  }

  private applyTransformations(sourceData: any, mapping: Mapping): any {
    const result: any = {};
    const fieldMappings = mapping.fieldMappings as any[];

    for (const fieldMapping of fieldMappings) {
      const { sourceField, targetField, transformation, transformationConfig } = fieldMapping;

      switch (transformation) {
        case "direct":
          this.setNestedProperty(result, targetField, sourceData[sourceField]);
          break;
        case "concatenate":
          const fields = sourceField.split(",");
          const values = fields.map((f: string) => sourceData[f.trim()]).filter(Boolean);
          const separator = transformationConfig?.separator || " ";
          this.setNestedProperty(result, targetField, values.join(separator));
          break;
        case "constant":
          this.setNestedProperty(result, targetField, transformationConfig?.value);
          break;
        default:
          this.setNestedProperty(result, targetField, sourceData[sourceField]);
      }
    }

    // Add metadata
    result._metadata = {
      documentType: "ONLINE_ORDER",
      processingTimestamp: new Date().toISOString(),
      migrationId: "MIG_" + new Date().toISOString().slice(0, 10).replace(/-/g, ""),
      transformationRules: fieldMappings.length,
      validationPassed: true,
    };

    return result;
  }

  private setNestedProperty(obj: any, path: string, value: any): void {
    const keys = path.split(".");
    let current = obj;
    
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current)) {
        current[key] = {};
      }
      current = current[key];
    }
    
    current[keys[keys.length - 1]] = value;
  }

  // System metrics
  async getSystemMetrics(): Promise<SystemMetrics> {
    const connections = this.connections.size;
    const migrations = Array.from(this.migrations.values());
    const completed = migrations.filter(m => m.status === "completed").length;
    const running = migrations.filter(m => m.status === "running").length;
    const totalRecords = migrations.reduce((sum, m) => sum + (m.processedRecords || 0), 0);

    return {
      connections,
      completed,
      running,
      records: this.formatNumber(totalRecords),
      throughput: 2345,
      latency: 12.5,
      errorRate: 0.02,
    };
  }

  private formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  }
}

export const storage = new MemStorage();
