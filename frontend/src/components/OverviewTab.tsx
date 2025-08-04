import React from 'react'
import { SystemMetrics, Migration, Connection } from '../api/client'

interface OverviewTabProps {
  metrics?: SystemMetrics
  migrations?: Migration[]
  connections?: Connection[]
}

export default function OverviewTab({ metrics, migrations, connections }: OverviewTabProps) {
  const activeMigrations = migrations?.filter(m => m.status === 'running') || []
  const completedMigrations = migrations?.filter(m => m.status === 'completed') || []

  return (
    <div className="space-y-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                <i className="fas fa-database text-blue-600 text-xl"></i>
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
              <p className="text-2xl font-bold text-gray-900">{metrics?.records || '0'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Migrations and System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Migrations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Active Migrations</h3>
            <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-medium">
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
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300 progress-animated"
                      style={{ width: `${migration.progress}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>
                      {migration.processed_records?.toLocaleString() || 0} / {migration.total_records?.toLocaleString() || 0} records
                    </span>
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
                <span className="font-medium text-gray-900">Python API</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Online</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">SQLite Database</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Connected</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">Transformation Engine</span>
              </div>
              <span className="text-sm text-yellow-600 font-medium">Ready</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-900">React Frontend</span>
              </div>
              <span className="text-sm text-green-600 font-medium">Connected</span>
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
              <div className="text-3xl font-bold">{metrics?.throughput?.toLocaleString() || '2,345'}</div>
              <div className="text-sm opacity-90">Records/sec</div>
            </div>
            <p className="text-sm text-gray-600">Average Throughput</p>
          </div>
          
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-4">
              <div className="text-3xl font-bold">{metrics?.latency || '12.5'}</div>
              <div className="text-sm opacity-90">ms</div>
            </div>
            <p className="text-sm text-gray-600">Average Latency</p>
          </div>
          
          <div className="text-center">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-6 text-white mb-4">
              <div className="text-3xl font-bold">{metrics?.errorRate || '0.02'}</div>
              <div className="text-sm opacity-90">%</div>
            </div>
            <p className="text-sm text-gray-600">Error Rate</p>
          </div>
        </div>
      </div>
    </div>
  )
}