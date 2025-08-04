import React, { useState } from 'react'
import { Migration, startMigration, stopMigration } from '../api/client'
import { cn } from '../utils/cn'

interface MigrationManagerTabProps {
  migrations?: Migration[]
}

export default function MigrationManagerTab({ migrations }: MigrationManagerTabProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)

  const runningMigrations = migrations?.filter(m => m.status === 'running') || []
  const pendingMigrations = migrations?.filter(m => m.status === 'pending') || []
  const completedMigrations = migrations?.filter(m => m.status === 'completed') || []

  const handleStartMigration = async (id: string) => {
    try {
      await startMigration(id)
      // Refresh migrations list would happen via React Query
    } catch (error) {
      console.error('Failed to start migration:', error)
    }
  }

  const handleStopMigration = async (id: string) => {
    try {
      await stopMigration(id)
      // Refresh migrations list would happen via React Query
    } catch (error) {
      console.error('Failed to stop migration:', error)
    }
  }

  const formatDuration = (started?: string, completed?: string) => {
    if (!started) return '-'
    const start = new Date(started)
    const end = completed ? new Date(completed) : new Date()
    const duration = Math.floor((end.getTime() - start.getTime()) / 1000 / 60)
    return `${duration} min`
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'blue'
      case 'completed': return 'green'
      case 'failed': return 'red'
      case 'stopped': return 'gray'
      default: return 'yellow'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'red'
      case 'normal': return 'blue'
      case 'low': return 'gray'
      default: return 'blue'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Migration Manager</h2>
          <p className="text-gray-600">Monitor and control data migration processes</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <i className="fas fa-plus mr-2"></i>
          New Migration
        </button>
      </div>

      {/* Running Migrations */}
      {runningMigrations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-play-circle mr-2 text-blue-600"></i>
              Active Migrations
              <span className="ml-2 bg-blue-100 text-blue-600 px-2 py-1 rounded text-sm">
                {runningMigrations.length} Running
              </span>
            </h3>
          </div>
          
          <div className="p-6 space-y-4">
            {runningMigrations.map((migration) => (
              <div key={migration.id} className="border border-blue-200 bg-blue-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <span className="font-medium text-gray-900">{migration.name}</span>
                    <span className={cn(
                      "ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      `bg-${getPriorityColor(migration.priority)}-100 text-${getPriorityColor(migration.priority)}-800`
                    )}>
                      {migration.priority} priority
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{migration.progress}% complete</span>
                    <button 
                      onClick={() => handleStopMigration(migration.id)}
                      className="text-red-600 hover:text-red-700 p-1 rounded"
                      title="Stop Migration"
                    >
                      <i className="fas fa-stop"></i>
                    </button>
                  </div>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-300 progress-animated"
                    style={{ width: `${migration.progress}%` }}
                  ></div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Records:</span>
                    <div className="font-medium">{migration.processed_records?.toLocaleString()} / {migration.total_records?.toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Duration:</span>
                    <div className="font-medium">{formatDuration(migration.started_at)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Workers:</span>
                    <div className="font-medium">{migration.workers}</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Errors:</span>
                    <div className="font-medium text-red-600">{migration.error_count}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Migration Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Migrations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-clock mr-2 text-yellow-600"></i>
              Pending Queue
              <span className="ml-2 bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-sm">
                {pendingMigrations.length} Waiting
              </span>
            </h3>
          </div>
          
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {pendingMigrations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <i className="fas fa-clock text-3xl mb-2"></i>
                <p>No pending migrations</p>
              </div>
            ) : (
              pendingMigrations.map((migration) => (
                <div key={migration.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{migration.name}</span>
                    <div className="flex items-center space-x-2">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                        `bg-${getPriorityColor(migration.priority)}-100 text-${getPriorityColor(migration.priority)}-800`
                      )}>
                        {migration.priority}
                      </span>
                      <button 
                        onClick={() => handleStartMigration(migration.id)}
                        className="text-green-600 hover:text-green-700 p-1 rounded"
                        title="Start Migration"
                      >
                        <i className="fas fa-play"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Records: {migration.total_records?.toLocaleString() || 'Unknown'}</p>
                    <p>Batch Size: {migration.batch_size}</p>
                    <p>Workers: {migration.workers}</p>
                    <p>Created: {new Date(migration.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Migrations */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-check-circle mr-2 text-green-600"></i>
              Completed
              <span className="ml-2 bg-green-100 text-green-600 px-2 py-1 rounded text-sm">
                {completedMigrations.length} Done
              </span>
            </h3>
          </div>
          
          <div className="p-6 space-y-4 max-h-96 overflow-y-auto">
            {completedMigrations.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <i className="fas fa-check-circle text-3xl mb-2"></i>
                <p>No completed migrations</p>
              </div>
            ) : (
              completedMigrations.map((migration) => (
                <div key={migration.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{migration.name}</span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <i className="fas fa-check mr-1"></i>
                      Completed
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>Records: {migration.processed_records?.toLocaleString()}</p>
                    <p>Duration: {formatDuration(migration.started_at, migration.completed_at)}</p>
                    <p>Errors: {migration.error_count}</p>
                    <p>Completed: {migration.completed_at ? new Date(migration.completed_at).toLocaleString() : 'Unknown'}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Migration Statistics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Migration Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-gray-900">{migrations?.length || 0}</div>
            <div className="text-sm text-gray-600">Total Migrations</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">{runningMigrations.length}</div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">{completedMigrations.length}</div>
            <div className="text-sm text-gray-600">Completed</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">
              {migrations?.filter(m => m.status === 'failed').length || 0}
            </div>
            <div className="text-sm text-gray-600">Failed</div>
          </div>
        </div>
      </div>
    </div>
  )
}