import React, { useState } from 'react'
import { Connection } from '../api/client'
import { cn } from '../utils/cn'

interface ConnectionsTabProps {
  connections?: Connection[]
}

export default function ConnectionsTab({ connections }: ConnectionsTabProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  
  const oracleConnections = connections?.filter(c => c.type === 'oracle') || []
  const elasticsearchConnections = connections?.filter(c => c.type === 'elasticsearch') || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Database Connections</h2>
          <p className="text-gray-600">Manage Oracle and Elasticsearch connections</p>
        </div>
        <button 
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <i className="fas fa-plus mr-2"></i>
          New Connection
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Oracle Connections */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="fas fa-database mr-2 text-red-600"></i>
                Oracle Databases
              </h3>
              <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-sm">
                {oracleConnections.length} Connected
              </span>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {oracleConnections.length === 0 ? (
              <div className="text-center py-8">
                <i className="fas fa-database text-gray-300 text-4xl mb-4"></i>
                <p className="text-gray-500">No Oracle connections configured</p>
                <button className="mt-4 text-blue-600 hover:text-blue-700">
                  <i className="fas fa-plus mr-1"></i>
                  Add Oracle Connection
                </button>
              </div>
            ) : (
              oracleConnections.map((connection) => (
                <div key={connection.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className={cn(
                        "w-2 h-2 rounded-full mr-3",
                        connection.status === 'connected' ? 'bg-green-500' : 'bg-red-500'
                      )}></div>
                      <span className="font-medium text-gray-900">{connection.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="text-gray-400 hover:text-blue-600" title="Test Connection">
                        <i className="fas fa-bolt"></i>
                      </button>
                      <button className="text-gray-400 hover:text-blue-600" title="Edit">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button className="text-gray-400 hover:text-red-600" title="Delete">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><i className="fas fa-server mr-2"></i>{connection.host}:{connection.port}</p>
                    <p><i className="fas fa-database mr-2"></i>{connection.database}</p>
                    <p><i className="fas fa-user mr-2"></i>{connection.username}</p>
                  </div>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      connection.status === 'connected' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    )}>
                      {connection.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      Created {new Date(connection.created_at).toLocaleDateString()}
                    </span>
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
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <i className="fas fa-search mr-2 text-yellow-600"></i>
                Elasticsearch Clusters
              </h3>
              <span className="bg-yellow-100 text-yellow-600 px-2 py-1 rounded text-sm">
                {elasticsearchConnections.length} Connected
              </span>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {elasticsearchConnections.length === 0 ? (
              <div className="text-center py-8">
                <i className="fas fa-search text-gray-300 text-4xl mb-4"></i>
                <p className="text-gray-500">No Elasticsearch connections configured</p>
                <button className="mt-4 text-blue-600 hover:text-blue-700">
                  <i className="fas fa-plus mr-1"></i>
                  Add Elasticsearch Connection
                </button>
              </div>
            ) : (
              elasticsearchConnections.map((connection) => (
                <div key={connection.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center">
                      <div className={cn(
                        "w-2 h-2 rounded-full mr-3",
                        connection.status === 'connected' ? 'bg-green-500' : 'bg-yellow-500'
                      )}></div>
                      <span className="font-medium text-gray-900">{connection.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="text-gray-400 hover:text-blue-600" title="Test Connection">
                        <i className="fas fa-bolt"></i>
                      </button>
                      <button className="text-gray-400 hover:text-blue-600" title="Edit">
                        <i className="fas fa-edit"></i>
                      </button>
                      <button className="text-gray-400 hover:text-red-600" title="Delete">
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                  
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><i className="fas fa-globe mr-2"></i>{connection.url || `${connection.host}:${connection.port}`}</p>
                    <p><i className="fas fa-user mr-2"></i>{connection.username}</p>
                    <p><i className="fas fa-info-circle mr-2"></i>Version 8.11.0</p>
                  </div>
                  
                  <div className="mt-3 flex items-center justify-between">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                      connection.status === 'connected' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    )}>
                      {connection.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      Created {new Date(connection.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Connection Statistics */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Connection Statistics</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{connections?.length || 0}</div>
            <div className="text-sm text-gray-600">Total Connections</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {connections?.filter(c => c.status === 'connected').length || 0}
            </div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {connections?.filter(c => c.status === 'disconnected').length || 0}
            </div>
            <div className="text-sm text-gray-600">Disconnected</div>
          </div>
          
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">0</div>
            <div className="text-sm text-gray-600">Issues</div>
          </div>
        </div>
      </div>
    </div>
  )
}