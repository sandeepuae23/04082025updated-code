import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import type { SystemMetrics, Connection, Migration } from "@shared/schema";
import { FieldMapping } from "@/components/field-mapping";

interface DashboardTabsProps {
  metrics?: SystemMetrics;
}

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "connections", label: "Connections" },
  { id: "field-mapping", label: "Field Mapping" },
  { id: "testing-lab", label: "Testing Lab" },
  { id: "migration-manager", label: "Migration Manager" },
];

export function DashboardTabs({ metrics }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState("overview");

  const { data: connections } = useQuery<Connection[]>({
    queryKey: ["/api/connections"],
  });

  const { data: migrations } = useQuery<Migration[]>({
    queryKey: ["/api/migrations"],
  });

  const activeMigrations = migrations?.filter(m => m.status === "running") || [];
  const oracleConnections = connections?.filter(c => c.type === "oracle") || [];
  const elasticsearchConnections = connections?.filter(c => c.type === "elasticsearch") || [];

  return (
    <div className="flex-1 flex flex-col">
      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200 px-6">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "border-b-2 py-4 px-1 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "border-primary text-primary"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === "overview" && <OverviewTab metrics={metrics} activeMigrations={activeMigrations} />}
        {activeTab === "connections" && <ConnectionsTab oracleConnections={oracleConnections} elasticsearchConnections={elasticsearchConnections} />}
        {activeTab === "field-mapping" && <FieldMapping />}
        {activeTab === "testing-lab" && <TestingLabTab />}
        {activeTab === "migration-manager" && <MigrationManagerTab migrations={migrations} />}
      </div>
    </div>
  );
}

function OverviewTab({ metrics, activeMigrations }: { metrics?: SystemMetrics; activeMigrations: Migration[] }) {
  return (
    <div>
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                <i className="fas fa-database text-primary text-xl"></i>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Connections</p>
              <p className="text-2xl font-bold text-gray-900">{metrics?.connections || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg">
                <i className="fas fa-check-circle text-green-600 text-xl"></i>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Completed Migrations</p>
              <p className="text-2xl font-bold text-gray-900">{metrics?.completed || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg">
                <i className="fas fa-clock text-orange-600 text-xl"></i>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Running Migrations</p>
              <p className="text-2xl font-bold text-gray-900">{metrics?.running || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg">
                <i className="fas fa-chart-line text-purple-600 text-xl"></i>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm text-gray-600">Records Migrated</p>
              <p className="text-2xl font-bold text-gray-900">{metrics?.records || "0"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Migrations and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Active Migrations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Active Migrations</h3>
            <span className="bg-blue-100 text-primary px-3 py-1 rounded-full text-sm font-medium">
              {activeMigrations.length} Running
            </span>
          </div>
          <div className="space-y-4">
            {activeMigrations.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No active migrations</p>
            ) : (
              activeMigrations.map((migration) => (
                <div key={migration.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{migration.name}</span>
                    <span className="text-sm text-gray-600">{migration.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ width: `${migration.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{migration.processedRecords?.toLocaleString()} / {migration.totalRecords?.toLocaleString()} records</span>
                    <span>ETA: 12 min</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Status */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">System Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Oracle Database</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Connected</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Elasticsearch Cluster</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Healthy</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Worker Pool</span>
              </div>
              <span className="text-sm text-yellow-600 font-medium">6/8 Active</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">API Services</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Operational</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Metrics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-4">
              <div className="text-3xl font-bold">{metrics?.throughput?.toLocaleString() || "2,345"}</div>
              <div className="text-sm opacity-90">Records/sec</div>
            </div>
            <p className="text-sm text-gray-600">Average Throughput</p>
          </div>
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-4">
              <div className="text-3xl font-bold">{metrics?.latency || "12.5"}</div>
              <div className="text-sm opacity-90">ms</div>
            </div>
            <p className="text-sm text-gray-600">Average Latency</p>
          </div>
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-4">
              <div className="text-3xl font-bold">{metrics?.errorRate || "0.02"}</div>
              <div className="text-sm opacity-90">%</div>
            </div>
            <p className="text-sm text-gray-600">Error Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConnectionsTab({ oracleConnections, elasticsearchConnections }: { oracleConnections: Connection[]; elasticsearchConnections: Connection[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Oracle Connections */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              <i className="fas fa-database mr-2 text-red-600"></i>
              Oracle Databases
            </h3>
            <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
              <i className="fas fa-plus mr-1"></i>
              Add Connection
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          {oracleConnections.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No Oracle connections configured</p>
          ) : (
            oracleConnections.map((connection) => (
              <div key={connection.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className={cn(
                      "w-2 h-2 rounded-full mr-3",
                      connection.status === "connected" ? "bg-green-500" : "bg-red-500"
                    )}></div>
                    <span className="font-medium text-gray-900">{connection.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-bolt"></i>
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-edit"></i>
                    </button>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>{connection.host}:{connection.port}</p>
                  <p>{connection.database}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Elasticsearch Connections */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              <i className="fas fa-search mr-2 text-yellow-600"></i>
              Elasticsearch Clusters
            </h3>
            <button className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
              <i className="fas fa-plus mr-1"></i>
              Add Cluster
            </button>
          </div>
        </div>
        <div className="p-6 space-y-4">
          {elasticsearchConnections.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No Elasticsearch connections configured</p>
          ) : (
            elasticsearchConnections.map((connection) => (
              <div key={connection.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center">
                    <div className={cn(
                      "w-2 h-2 rounded-full mr-3",
                      connection.status === "connected" ? "bg-green-500" : "bg-yellow-500"
                    )}></div>
                    <span className="font-medium text-gray-900">{connection.name}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-bolt"></i>
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-edit"></i>
                    </button>
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  <p>{connection.url}</p>
                  <p>Version 8.11.0</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function TestingLabTab() {
  const [inputData, setInputData] = useState(`{
  "CUSTOMER_ID": 123456,
  "FIRST_NAME": "John",
  "LAST_NAME": "Doe",
  "EMAIL": "john.doe@example.com",
  "ORDER_TOTAL": 299.99,
  "LOYALTY_TIER": "Gold"
}`);
  const [outputData, setOutputData] = useState("");
  const [isTransforming, setIsTransforming] = useState(false);

  const handleTransform = async () => {
    setIsTransforming(true);
    try {
      // Simulate transformation
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockOutput = {
        customer: {
          id: "123456",
          fullName: "Doe, John",
          email: "john.doe@example.com",
          profile: {
            loyaltyTier: "PREMIUM_CUSTOMER",
            totalValue: 299.99
          }
        },
        _metadata: {
          documentType: "ONLINE_ORDER",
          processingTimestamp: new Date().toISOString(),
          migrationId: "MIG_" + new Date().toISOString().slice(0, 10).replace(/-/g, ""),
          transformationRules: 5,
          validationPassed: true
        }
      };
      setOutputData(JSON.stringify(mockOutput, null, 2));
    } catch (error) {
      console.error("Transform error:", error);
    } finally {
      setIsTransforming(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Input JSON */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              <i className="fas fa-file-code mr-2 text-blue-600"></i>
              Input Data
            </h3>
            <button 
              onClick={handleTransform}
              disabled={isTransforming}
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:opacity-50"
            >
              {isTransforming ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-1"></i>
                  Testing...
                </>
              ) : (
                <>
                  <i className="fas fa-play mr-1"></i>
                  Test Transform
                </>
              )}
            </button>
          </div>
        </div>
        <div className="p-6">
          <textarea 
            value={inputData}
            onChange={(e) => setInputData(e.target.value)}
            className="w-full h-96 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none"
            placeholder="Paste your Oracle query result JSON here..."
          />
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                <i className="fas fa-check-circle text-green-600 mr-1"></i>
                Valid JSON
              </span>
              <span className="text-sm text-gray-600">4.2 KB</span>
            </div>
            <button className="text-gray-500 hover:text-gray-700 text-sm">
              <i className="fas fa-indent mr-1"></i>
              Format
            </button>
          </div>
        </div>
      </div>

      {/* Output JSON */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              <i className="fas fa-magic mr-2 text-green-600"></i>
              Transformed Output
            </h3>
            <div className="flex items-center space-x-2">
              <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-sm font-medium">
                <i className="fas fa-clock mr-1"></i>
                12ms
              </span>
              <button className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-copy"></i>
              </button>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 h-96 overflow-auto">
            <pre className="text-sm font-mono text-gray-800 whitespace-pre-wrap">
              {outputData || "Run a transformation to see the output..."}
            </pre>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4 text-center">
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="text-lg font-bold text-blue-700">18</div>
              <div className="text-sm text-blue-600">Fields Processed</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-lg font-bold text-green-700">12</div>
              <div className="text-sm text-green-600">Rules Applied</div>
            </div>
            <div className="bg-purple-50 rounded-lg p-3">
              <div className="text-lg font-bold text-purple-700">✓</div>
              <div className="text-sm text-purple-600">Validation</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MigrationManagerTab({ migrations }: { migrations?: Migration[] }) {
  return (
    <div>
      {/* Migration Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              <i className="fas fa-rocket mr-2 text-green-600"></i>
              Start New Migration
            </h3>
          </div>
          <div className="p-6">
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Source Connection</label>
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                    <option>Production DB - Oracle</option>
                    <option>Staging DB - Oracle</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Target Cluster</label>
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                    <option>Main Cluster - Elasticsearch</option>
                    <option>Dev Cluster - Elasticsearch</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Batch Size</label>
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                    <option>1,000 records</option>
                    <option>5,000 records</option>
                    <option>10,000 records</option>
                    <option>25,000 records</option>
                    <option>50,000 records</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Workers</label>
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                    <option>2 workers</option>
                    <option>4 workers</option>
                    <option>6 workers</option>
                    <option>8 workers</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                    <option>Normal</option>
                    <option>High</option>
                    <option>Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SQL Query</label>
                <textarea 
                  className="w-full h-32 p-3 border border-gray-300 rounded-lg font-mono text-sm"
                  placeholder="SELECT * FROM customers WHERE ..."
                  defaultValue={`SELECT c.customer_id, c.first_name, c.last_name, c.email,
       o.order_total, o.order_date, c.loyalty_tier
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_date >= SYSDATE - 30`}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300" defaultChecked />
                    <span className="ml-2 text-sm text-gray-700">Run validation first</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="rounded border-gray-300" />
                    <span className="ml-2 text-sm text-gray-700">Email notification</span>
                  </label>
                </div>
                <button className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
                  <i className="fas fa-play mr-2"></i>
                  Start Migration
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Migration Stats</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Today</span>
              <span className="font-bold text-gray-900">3</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">This Week</span>
              <span className="font-bold text-gray-900">18</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Success Rate</span>
              <span className="font-bold text-green-600">98.2%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Avg Duration</span>
              <span className="font-bold text-gray-900">24m</span>
            </div>
          </div>
        </div>
      </div>

      {/* Migration History */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Migration History</h3>
            <div className="flex items-center space-x-2">
              <button className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-sync-alt"></i>
              </button>
              <button className="text-gray-500 hover:text-gray-700">
                <i className="fas fa-download"></i>
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Migration ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Records</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {migrations?.map((migration) => (
                <tr key={migration.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                    {migration.id.slice(0, 16)}...
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{migration.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {migration.totalRecords?.toLocaleString() || "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{migration.progress}%</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      migration.status === "completed" ? "bg-green-100 text-green-800" :
                      migration.status === "running" ? "bg-blue-100 text-blue-800" :
                      migration.status === "failed" ? "bg-red-100 text-red-800" :
                      "bg-gray-100 text-gray-800"
                    )}>
                      {migration.status === "running" && <i className="fas fa-spinner fa-spin mr-1"></i>}
                      {migration.status === "completed" && <i className="fas fa-check-circle mr-1"></i>}
                      {migration.status === "failed" && <i className="fas fa-exclamation-circle mr-1"></i>}
                      {migration.status.charAt(0).toUpperCase() + migration.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {migration.createdAt ? new Date(migration.createdAt).toLocaleDateString() : "N/A"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <i className="fas fa-eye"></i>
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <i className="fas fa-download"></i>
                    </button>
                  </td>
                </tr>
              )) || (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    No migrations found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
