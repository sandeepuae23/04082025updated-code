import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import type { Connection, FieldMappingRule } from "@shared/schema";

const sourceFields = [
  { name: "CUSTOMER_ID", type: "NUMBER(10)", level: 0 },
  { name: "FIRST_NAME", type: "VARCHAR2(50)", level: 0 },
  { name: "LAST_NAME", type: "VARCHAR2(50)", level: 0 },
  { name: "ORDER_TOTAL", type: "NUMBER(10,2)", level: 0 },
  { name: "ORDER_ITEMS", type: "CLOB (JSON Array)", level: 0 },
  { name: "ADDRESSES", type: "CLOB (JSON Array)", level: 0 },
];

const transformationTypes = [
  { value: "direct", label: "Direct Mapping" },
  { value: "concatenate", label: "Concatenate" },
  { value: "calculated", label: "Calculated" },
  { value: "constant", label: "Constant" },
  { value: "array_flatten", label: "Array Flatten" },
  { value: "conditional", label: "Conditional" },
];

export function FieldMapping() {
  const [activeMappings, setActiveMappings] = useState<FieldMappingRule[]>([
    {
      id: "mapping-1",
      sourceField: "CUSTOMER_ID",
      targetField: "customer.id",
      transformation: "direct",
      isRequired: true,
    },
    {
      id: "mapping-2", 
      sourceField: "FIRST_NAME,LAST_NAME",
      targetField: "customer.fullName",
      transformation: "concatenate",
      transformationConfig: { separator: ", " },
      isRequired: true,
    },
  ]);

  const [draggedField, setDraggedField] = useState<string | null>(null);

  const { data: connections } = useQuery<Connection[]>({
    queryKey: ["/api/connections"],
  });

  const handleDragStart = (fieldName: string) => {
    setDraggedField(fieldName);
  };

  const handleDragEnd = () => {
    setDraggedField(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedField) {
      const newMapping: FieldMappingRule = {
        id: `mapping-${Date.now()}`,
        sourceField: draggedField,
        targetField: `target.${draggedField.toLowerCase()}`,
        transformation: "direct",
        isRequired: false,
      };
      setActiveMappings(prev => [...prev, newMapping]);
    }
    setDraggedField(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const removeMapping = (mappingId: string) => {
    setActiveMappings(prev => prev.filter(m => m.id !== mappingId));
  };

  const updateMapping = (mappingId: string, updates: Partial<FieldMappingRule>) => {
    setActiveMappings(prev => 
      prev.map(m => m.id === mappingId ? { ...m, ...updates } : m)
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Source Fields */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            <i className="fas fa-database mr-2 text-red-600"></i>
            Oracle Fields
          </h3>
          <p className="text-sm text-gray-600 mt-1">Drag fields to map them</p>
        </div>
        <div className="p-6">
          <div className="space-y-2">
            {sourceFields.map((field) => (
              <div
                key={field.name}
                draggable
                onDragStart={() => handleDragStart(field.name)}
                onDragEnd={handleDragEnd}
                className={cn(
                  "bg-gray-50 border border-gray-200 rounded-lg p-3 cursor-move hover:bg-gray-100 transition-all duration-200",
                  "hover:transform hover:-translate-y-1 hover:shadow-md",
                  draggedField === field.name && "opacity-50"
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium text-gray-900">{field.name}</span>
                    <div className="text-sm text-gray-600">{field.type}</div>
                  </div>
                  <i className="fas fa-grip-vertical text-gray-400"></i>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mapping Configuration */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            <i className="fas fa-project-diagram mr-2 text-blue-600"></i>
            Active Mappings
          </h3>
          <p className="text-sm text-gray-600 mt-1">Configure transformations</p>
        </div>
        <div className="p-6">
          <div 
            className={cn(
              "border-2 border-dashed border-gray-300 rounded-lg p-6 min-h-[400px]",
              "bg-gradient-to-br from-gray-50 to-white",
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
              <div className="space-y-4">
                {activeMappings.map((mapping) => (
                  <div key={mapping.id} className={cn(
                    "border rounded-lg p-4 transition-all duration-200",
                    mapping.transformation === "direct" ? "bg-blue-50 border-blue-200" :
                    mapping.transformation === "concatenate" ? "bg-green-50 border-green-200" :
                    mapping.transformation === "calculated" ? "bg-purple-50 border-purple-200" :
                    "bg-gray-50 border-gray-200"
                  )}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={cn(
                        "font-medium",
                        mapping.transformation === "direct" ? "text-blue-900" :
                        mapping.transformation === "concatenate" ? "text-green-900" :
                        "text-purple-900"
                      )}>
                        {mapping.sourceField}
                      </span>
                      <button 
                        onClick={() => removeMapping(mapping.id)}
                        className="text-red-500 hover:text-red-700 transition-colors"
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                    
                    <div className="flex items-center mb-3">
                      <i className={cn(
                        "fas fa-arrow-down mr-2",
                        mapping.transformation === "direct" ? "text-blue-600" :
                        mapping.transformation === "concatenate" ? "text-green-600" :
                        "text-purple-600"
                      )}></i>
                      <select 
                        value={mapping.transformation}
                        onChange={(e) => updateMapping(mapping.id, { 
                          transformation: e.target.value as FieldMappingRule["transformation"]
                        })}
                        className="text-sm border border-gray-300 rounded px-3 py-1 bg-white"
                      >
                        {transformationTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <input
                      type="text"
                      value={mapping.targetField}
                      onChange={(e) => updateMapping(mapping.id, { targetField: e.target.value })}
                      placeholder="Enter target field path"
                      className="w-full text-sm border border-gray-300 rounded px-3 py-2 bg-white"
                    />
                    
                    {mapping.transformation === "concatenate" && (
                      <div className="mt-2">
                        <input
                          type="text"
                          placeholder="Separator (e.g., ', ')"
                          defaultValue={mapping.transformationConfig?.separator || ", "}
                          onChange={(e) => updateMapping(mapping.id, {
                            transformationConfig: { 
                              ...mapping.transformationConfig, 
                              separator: e.target.value 
                            }
                          })}
                          className="w-full text-sm border border-gray-300 rounded px-3 py-1 bg-white"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Target Structure */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            <i className="fas fa-search mr-2 text-yellow-600"></i>
            Elasticsearch Index
          </h3>
          <p className="text-sm text-gray-600 mt-1">Target document structure</p>
        </div>
        <div className="p-6">
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm font-mono">
            <pre className="text-gray-800 whitespace-pre-wrap">{JSON.stringify({
              customer: {
                id: "123456",
                fullName: "Doe, John",
                profile: {
                  loyaltyTier: "PREMIUM",
                  totalOrders: 42
                }
              },
              order: {
                total: 299.99,
                items: [
                  {
                    sku: "ITEM001",
                    price: 149.99,
                    quantity: 2
                  }
                ],
                payment: {
                  method: "CREDIT_CARD",
                  status: "COMPLETED"
                }
              },
              _metadata: {
                migrationId: "MIG_20241220",
                processedAt: "2024-12-20T15:30:00Z"
              }
            }, null, 2)}</pre>
          </div>
          
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Mapping Summary</h4>
            <div className="space-y-2 text-sm text-blue-800">
              <div>• {activeMappings.length} field mappings configured</div>
              <div>• {activeMappings.filter(m => m.transformation !== "direct").length} transformations applied</div>
              <div>• {activeMappings.filter(m => m.isRequired).length} required fields mapped</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
