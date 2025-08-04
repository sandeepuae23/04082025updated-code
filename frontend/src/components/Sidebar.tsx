import React from 'react'
import { cn } from '../utils/cn'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  { id: 'overview', label: 'Dashboard', icon: 'fas fa-chart-line' },
  { id: 'connections', label: 'Connections', icon: 'fas fa-plug' },
  { id: 'field-mapping', label: 'Field Mapping', icon: 'fas fa-project-diagram' },
  { id: 'testing-lab', label: 'Testing Lab', icon: 'fas fa-flask' },
  { id: 'migration-manager', label: 'Migrations', icon: 'fas fa-cogs' },
]

export default function Sidebar({ activeTab, setActiveTab, isOpen, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={cn(
        "fixed md:relative z-50 md:z-0 flex-shrink-0 w-64 bg-white border-r border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900 flex items-center">
            <i className="fas fa-database mr-2 text-blue-600"></i>
            Migration Tool
          </h1>
          
          {/* Close button for mobile */}
          <button 
            onClick={onClose}
            className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <nav className="mt-8 px-4">
          <div className="space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id)
                  onClose() // Close mobile sidebar when item is selected
                }}
                className={cn(
                  "w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                  activeTab === item.id
                    ? "bg-blue-50 text-blue-600 border-r-4 border-blue-600"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                <i className={cn(item.icon, "mr-3")}></i>
                {item.label}
              </button>
            ))}
          </div>
        </nav>
        
        {/* System Status */}
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-2">System Status</h3>
            <div className="space-y-2">
              <div className="flex items-center text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <span className="text-gray-600">API Online</span>
              </div>
              <div className="flex items-center text-xs">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <span className="text-gray-600">Database Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}