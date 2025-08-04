import React, { useState } from 'react'
import { Connection } from '../api/client'
import { cn } from '../utils/cn'

interface FieldMappingTabProps {
  connections?: Connection[]
}

const sourceFields = [
  { name: 'CUSTOMER_ID', type: 'NUMBER(10)', description: 'Unique customer identifier' },
  { name: 'FIRST_NAME', type: 'VARCHAR2(50)', description: 'Customer first name' },
  { name: 'LAST_NAME', type: 'VARCHAR2(50)', description: 'Customer last name' },
  { name: 'EMAIL', type: 'VARCHAR2(100)', description: 'Customer email address' },
  { name: 'ORDER_TOTAL', type: 'NUMBER(10,2)', description: 'Order total amount' },
  { name: 'LOYALTY_TIER', type: 'VARCHAR2(20)', description: 'Customer loyalty tier' },
  { name: 'ORDER_ITEMS', type: 'CLOB (JSON Array)', description: 'Array of order items' },
  { name: 'ADDRESSES', type: 'CLOB (JSON Array)', description: 'Customer addresses' },
]

const transformationTypes = [
  { value: 'direct', label: 'Direct Mapping', color: 'blue' },
  { value: 'concatenate', label: 'Concatenate', color: 'green' },
  { value: 'calculated', label: 'Calculated', color: 'purple' },
  { value: 'constant', label: 'Constant', color: 'orange' },
  { value: 'array_flatten', label: 'Array Flatten', color: 'indigo' },
  { value: 'conditional', label: 'Conditional', color: 'red' },
  { value: 'uppercase', label: 'Uppercase', color: 'gray' },
  { value: 'lowercase', label: 'Lowercase', color: 'gray' },
]

interface FieldMapping {
  id: string
  sourceField: string
  targetField: string
  transformation: string
  config?: any
  isRequired: boolean
}

export default function FieldMappingTab({ connections }: FieldMappingTabProps) {
  const [activeMappings, setActiveMappings] = useState<FieldMapping[]>([
    {
      id: '1',
      sourceField: 'CUSTOMER_ID',
      targetField: 'customer.id',
      transformation: 'direct',
      isRequired: true
    },
    {
      id: '2',
      sourceField: 'FIRST_NAME,LAST_NAME',
      targetField: 'customer.fullName',
      transformation: 'concatenate',
      config: { separator: ', ' },
      isRequired: true
    },
    {
      id: '3',
      sourceField: 'LOYALTY_TIER',
      targetField: 'customer.tier',
      transformation: 'conditional',
      isRequired: false
    }
  ])

  const [draggedField, setDraggedField] = useState<string | null>(null)

  const handleDragStart = (fieldName: string) => {
    setDraggedField(fieldName)
  }

  const handleDragEnd = () => {
    setDraggedField(null)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    if (draggedField) {
      const newMapping: FieldMapping = {
        id: Date.now().toString(),
        sourceField: draggedField,
        targetField: `target.${draggedField.toLowerCase()}`,
        transformation: 'direct',
        isRequired: false
      }
      setActiveMappings(prev => [...prev, newMapping])
    }
    setDraggedField(null)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const removeMapping = (id: string) => {
    setActiveMappings(prev => prev.filter(m => m.id !== id))
  }

  const updateMapping = (id: string, updates: Partial<FieldMapping>) => {
    setActiveMappings(prev => 
      prev.map(m => m.id === id ? { ...m, ...updates } : m)
    )
  }

  const getTransformationColor = (transformation: string) => {
    const type = transformationTypes.find(t => t.value === transformation)
    return type?.color || 'gray'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Field Mapping</h2>
          <p className="text-gray-600">Create visual mappings between Oracle and Elasticsearch fields</p>
        </div>
        <div className="flex space-x-2">
          <button className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors">
            <i className="fas fa-save mr-2"></i>
            Save Mapping
          </button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <i className="fas fa-play mr-2"></i>
            Test Mapping
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Source Fields */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-database mr-2 text-red-600"></i>
              Oracle Fields
            </h3>
            <p className="text-sm text-gray-600 mt-1">Drag fields to create mappings</p>
          </div>
          
          <div className="p-6 max-h-96 overflow-y-auto">
            <div className="space-y-2">
              {sourceFields.map((field) => (
                <div
                  key={field.name}
                  draggable
                  onDragStart={() => handleDragStart(field.name)}
                  onDragEnd={handleDragEnd}
                  className={cn(
                    "bg-gray-50 border border-gray-200 rounded-lg p-3 cursor-move hover:bg-gray-100 transition-all duration-200 hover:shadow-md hover:-translate-y-1",
                    draggedField === field.name && "opacity-50"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-sm">{field.name}</div>
                      <div className="text-xs text-gray-600 mt-1">{field.type}</div>
                      <div className="text-xs text-gray-500 mt-1">{field.description}</div>
                    </div>
                    <i className="fas fa-grip-vertical text-gray-400"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mapping Configuration */}
        <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-project-diagram mr-2 text-blue-600"></i>
              Active Mappings
            </h3>
            <p className="text-sm text-gray-600 mt-1">Configure transformations and business rules</p>
          </div>
          
          <div className="p-6">
            <div 
              className={cn(
                "border-2 border-dashed border-gray-300 rounded-lg p-6 min-h-[500px] bg-gradient-to-br from-gray-50 to-white",
                draggedField && "border-blue-500 bg-blue-50"
              )}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
            >
              {activeMappings.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 py-16">
                  <i className="fas fa-hand-pointer text-3xl mb-4"></i>
                  <p className="text-lg font-medium">Drop fields here to create mappings</p>
                  <p className="text-sm">Drag Oracle fields from the left panel</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {activeMappings.map((mapping) => {
                    const color = getTransformationColor(mapping.transformation)
                    return (
                      <div key={mapping.id} className={cn(
                        "border rounded-lg p-4 transition-all duration-200",
                        `bg-${color}-50 border-${color}-200`
                      )}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center">
                            <span className={cn("font-medium text-sm", `text-${color}-900`)}>
                              {mapping.sourceField}
                            </span>
                            {mapping.isRequired && (
                              <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-1 rounded">
                                Required
                              </span>
                            )}
                          </div>
                          <button 
                            onClick={() => removeMapping(mapping.id)}
                            className="text-red-500 hover:text-red-700 transition-colors"
                          >
                            <i className="fas fa-trash text-sm"></i>
                          </button>
                        </div>
                        
                        <div className="flex items-center mb-3">
                          <i className={cn("fas fa-arrow-down mr-2", `text-${color}-600`)}></i>
                          <select 
                            value={mapping.transformation}
                            onChange={(e) => updateMapping(mapping.id, { transformation: e.target.value })}
                            className="text-sm border border-gray-300 rounded px-3 py-1 bg-white"
                          >
                            {transformationTypes.map(type => (
                              <option key={type.value} value={type.value}>
                                {type.label}
                              </option>
                            ))}
                          </select>
                          <label className="ml-4 flex items-center text-sm">
                            <input
                              type="checkbox"
                              checked={mapping.isRequired}
                              onChange={(e) => updateMapping(mapping.id, { isRequired: e.target.checked })}
                              className="mr-2"
                            />
                            Required
                          </label>
                        </div>
                        
                        <input
                          type="text"
                          value={mapping.targetField}
                          onChange={(e) => updateMapping(mapping.id, { targetField: e.target.value })}
                          placeholder="Enter target field path (e.g., customer.profile.tier)"
                          className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white mb-2"
                        />
                        
                        {/* Transformation-specific configuration */}
                        {mapping.transformation === 'concatenate' && (
                          <input
                            type="text"
                            placeholder="Separator (e.g., ', ', ' - ', ' | ')"
                            defaultValue={mapping.config?.separator || ", "}
                            onChange={(e) => updateMapping(mapping.id, {
                              config: { ...mapping.config, separator: e.target.value }
                            })}
                            className="w-full text-sm border border-gray-300 rounded px-3 py-1 bg-white"
                          />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {activeMappings.length} mappings configured
              </div>
              <div className="text-sm text-gray-600">
                {activeMappings.filter(m => m.transformation !== 'direct').length} transformations applied
              </div>
            </div>
          </div>
        </div>

        {/* Target Structure Preview */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-search mr-2 text-yellow-600"></i>
              Target Structure
            </h3>
          </div>
          
          <div className="p-6">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm font-mono max-h-64 overflow-y-auto">
              <pre className="text-gray-800 whitespace-pre-wrap">{JSON.stringify({
                customer: {
                  id: "123456",
                  fullName: "Doe, John",
                  email: "john.doe@example.com",
                  tier: "PREMIUM_CUSTOMER"
                },
                order: {
                  total: 299.99,
                  lineItems: [
                    {
                      sku: "ITEM001",
                      price: 149.99,
                      quantity: 2
                    }
                  ]
                },
                _metadata: {
                  migrationId: "MIG_20241220",
                  processedAt: "2024-12-20T15:30:00Z"
                }
              }, null, 2)}</pre>
            </div>
            
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Mapping Summary</h4>
              <div className="space-y-1 text-sm text-blue-800">
                <div>• {activeMappings.length} field mappings configured</div>
                <div>• {activeMappings.filter(m => m.transformation !== 'direct').length} transformations applied</div>
                <div>• {activeMappings.filter(m => m.isRequired).length} required fields mapped</div>
                <div>• Business rules ready for application</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}