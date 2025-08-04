import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Sidebar from './Sidebar'
import OverviewTab from './OverviewTab'
import ConnectionsTab from './ConnectionsTab'
import FieldMappingTab from './FieldMappingTab'
import TestingLabTab from './TestingLabTab'
import MigrationManagerTab from './MigrationManagerTab'
import { fetchSystemMetrics, fetchConnections, fetchMigrations } from '../api/client'

const tabs = [
  { id: 'overview', label: 'Overview', icon: 'fas fa-chart-line' },
  { id: 'connections', label: 'Connections', icon: 'fas fa-plug' },
  { id: 'field-mapping', label: 'Field Mapping', icon: 'fas fa-project-diagram' },
  { id: 'testing-lab', label: 'Testing Lab', icon: 'fas fa-flask' },
  { id: 'migration-manager', label: 'Migration Manager', icon: 'fas fa-cogs' },
]

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['metrics'],
    queryFn: fetchSystemMetrics,
    refetchInterval: 5000, // Refresh every 5 seconds
  })

  const { data: connections } = useQuery({
    queryKey: ['connections'],
    queryFn: fetchConnections,
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const { data: migrations } = useQuery({
    queryKey: ['migrations'],
    queryFn: fetchMigrations,
    refetchInterval: 10000, // Refresh every 10 seconds
  })

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab metrics={metrics} migrations={migrations} connections={connections} />
      case 'connections':
        return <ConnectionsTab connections={connections} />
      case 'field-mapping':
        return <FieldMappingTab connections={connections} />
      case 'testing-lab':
        return <TestingLabTab />
      case 'migration-manager':
        return <MigrationManagerTab migrations={migrations} />
      default:
        return <OverviewTab metrics={metrics} migrations={migrations} connections={connections} />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {/* Mobile menu button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="mr-4 md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <i className="fas fa-bars"></i>
              </button>
              
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Migration Dashboard</h2>
                <p className="text-sm text-gray-600">Monitor and manage your data migrations</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">
                  {metricsLoading ? 'Loading...' : 'All Systems Operational'}
                </span>
              </div>
              
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                <i className="fas fa-play mr-2"></i>
                New Migration
              </button>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-200 px-6">
          <nav className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 py-4 px-1 text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-auto p-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  )
}