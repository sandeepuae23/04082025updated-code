import React, { useState } from 'react'
import { testTransformation } from '../api/client'

interface TestingLabTabProps {}

const sampleData = {
  CUSTOMER_ID: 123456,
  FIRST_NAME: "John",
  LAST_NAME: "Doe", 
  EMAIL: "JOHN.DOE@EXAMPLE.COM",
  ORDER_TOTAL: 299.99,
  LOYALTY_TIER: "Gold",
  ORDER_ITEMS: [
    { SKU: "ITEM001", PRICE: 149.99, QUANTITY: 2 },
    { SKU: "ITEM002", PRICE: 49.99, QUANTITY: 1 }
  ],
  ADDRESSES: {
    billing: { 
      street: "123 Main St", 
      city: "New York", 
      state: "New York", 
      zip: "10001" 
    }
  }
}

export default function TestingLabTab({}: TestingLabTabProps) {
  const [sourceData, setSourceData] = useState(JSON.stringify(sampleData, null, 2))
  const [testResult, setTestResult] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMapping, setSelectedMapping] = useState("mapping-1")

  const handleTest = async () => {
    setIsLoading(true)
    try {
      const parsedData = JSON.parse(sourceData)
      const result = await testTransformation({
        source_data: parsedData,
        mapping_id: selectedMapping
      })
      setTestResult(result)
    } catch (error) {
      setTestResult({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        execution_time: 0
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetToSample = () => {
    setSourceData(JSON.stringify(sampleData, null, 2))
    setTestResult(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Testing Laboratory</h2>
          <p className="text-gray-600">Test your transformations with sample data</p>
        </div>
        <button 
          onClick={resetToSample}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
        >
          <i className="fas fa-refresh mr-2"></i>
          Reset to Sample
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-database mr-2 text-blue-600"></i>
              Source Data (Oracle JSON)
            </h3>
            <p className="text-sm text-gray-600 mt-1">Input your Oracle data for testing</p>
          </div>
          
          <div className="p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Mapping Configuration
              </label>
              <select 
                value={selectedMapping}
                onChange={(e) => setSelectedMapping(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white"
              >
                <option value="mapping-1">Customer Orders Mapping</option>
                <option value="mapping-2">Product Catalog Mapping</option>
                <option value="mapping-3">User Profiles Mapping</option>
              </select>
            </div>
            
            <textarea
              value={sourceData}
              onChange={(e) => setSourceData(e.target.value)}
              className="w-full h-96 border border-gray-300 rounded-lg p-4 font-mono text-sm resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Paste your Oracle JSON data here..."
            />
            
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Data validation: {sourceData ? 'Valid JSON' : 'Invalid JSON'}
              </div>
              <button 
                onClick={handleTest}
                disabled={isLoading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Testing...
                  </>
                ) : (
                  <>
                    <i className="fas fa-play mr-2"></i>
                    Run Transformation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <i className="fas fa-search mr-2 text-green-600"></i>
              Elasticsearch Output
            </h3>
            <p className="text-sm text-gray-600 mt-1">Transformed data preview</p>
          </div>
          
          <div className="p-6">
            {!testResult ? (
              <div className="flex flex-col items-center justify-center h-96 text-gray-500">
                <i className="fas fa-flask text-4xl mb-4"></i>
                <p className="text-lg font-medium">Run a test to see results</p>
                <p className="text-sm">Click "Run Transformation" to execute</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Status Badge */}
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    testResult.success 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {testResult.success ? (
                      <>
                        <i className="fas fa-check-circle mr-2"></i>
                        Success
                      </>
                    ) : (
                      <>
                        <i className="fas fa-exclamation-triangle mr-2"></i>
                        Failed
                      </>
                    )}
                  </span>
                  
                  <span className="text-sm text-gray-600">
                    Execution time: {testResult.execution_time}ms
                  </span>
                </div>

                {/* Results */}
                {testResult.success ? (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <pre className="text-sm font-mono text-gray-800 whitespace-pre-wrap max-h-80 overflow-y-auto">
                      {JSON.stringify(testResult.result, null, 2)}
                    </pre>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-medium text-red-900 mb-2">Error Details</h4>
                      <p className="text-sm text-red-800">{testResult.error}</p>
                    </div>
                    
                    {testResult.validation_errors && testResult.validation_errors.length > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <h4 className="font-medium text-yellow-900 mb-2">Validation Errors</h4>
                        <ul className="list-disc list-inside text-sm text-yellow-800 space-y-1">
                          {testResult.validation_errors.map((error: string, index: number) => (
                            <li key={index}>{error}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transformation Types Reference */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Available Transformations</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Direct Mapping', icon: 'fas fa-arrow-right', color: 'blue', desc: 'Copy field as-is' },
            { name: 'Concatenate', icon: 'fas fa-link', color: 'green', desc: 'Join multiple fields' },
            { name: 'Calculated', icon: 'fas fa-calculator', color: 'purple', desc: 'Mathematical formula' },
            { name: 'Conditional', icon: 'fas fa-code-branch', color: 'red', desc: 'If-then logic' },
            { name: 'Array Flatten', icon: 'fas fa-list', color: 'indigo', desc: 'Flatten nested arrays' },
            { name: 'Array Filter', icon: 'fas fa-filter', color: 'pink', desc: 'Filter array items' },
            { name: 'Uppercase', icon: 'fas fa-font', color: 'gray', desc: 'Convert to uppercase' },
            { name: 'Date Format', icon: 'fas fa-calendar', color: 'yellow', desc: 'Format date values' },
          ].map((transform) => (
            <div key={transform.name} className={`border border-${transform.color}-200 bg-${transform.color}-50 rounded-lg p-4`}>
              <div className="flex items-center mb-2">
                <i className={`${transform.icon} text-${transform.color}-600 mr-2`}></i>
                <span className={`font-medium text-${transform.color}-900 text-sm`}>{transform.name}</span>
              </div>
              <p className={`text-xs text-${transform.color}-700`}>{transform.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}