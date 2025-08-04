import type { FieldMappingRule, BusinessRule } from "@shared/schema";

export interface TransformationConfig {
  fieldMappings: FieldMappingRule[];
  businessRules: BusinessRule[];
}

export interface TransformationResult {
  success: boolean;
  result?: any;
  error?: string;
  executionTime: number;
  validationErrors?: string[];
}

export class TransformationEngine {
  async executeTransformation(
    sourceData: any,
    config: TransformationConfig
  ): Promise<TransformationResult> {
    const startTime = Date.now();
    
    try {
      // 1. Validate input data
      const inputValidation = this.validateInput(sourceData);
      if (inputValidation.length > 0) {
        return {
          success: false,
          error: "Input validation failed",
          executionTime: Date.now() - startTime,
          validationErrors: inputValidation
        };
      }

      // 2. Apply field mappings
      const mappedData = this.applyFieldMappings(sourceData, config.fieldMappings);

      // 3. Apply business rules
      const processedData = this.applyBusinessRules(mappedData, config.businessRules);

      // 4. Add metadata
      const finalData = this.addMetadata(processedData);

      // 5. Validate output
      const outputValidation = this.validateOutput(finalData);
      if (outputValidation.length > 0) {
        return {
          success: false,
          error: "Output validation failed",
          executionTime: Date.now() - startTime,
          validationErrors: outputValidation
        };
      }

      return {
        success: true,
        result: finalData,
        executionTime: Date.now() - startTime
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        executionTime: Date.now() - startTime
      };
    }
  }

  private validateInput(data: any): string[] {
    const errors: string[] = [];
    
    if (!data || typeof data !== 'object') {
      errors.push("Input must be a valid object");
      return errors;
    }

    // Add specific validation rules
    if (!data.CUSTOMER_ID) {
      errors.push("CUSTOMER_ID is required");
    }

    return errors;
  }

  private applyFieldMappings(sourceData: any, mappings: FieldMappingRule[]): any {
    const result: any = {};

    for (const mapping of mappings) {
      try {
        const transformedValue = this.applyTransformation(sourceData, mapping);
        this.setNestedProperty(result, mapping.targetField, transformedValue);
      } catch (error) {
        console.warn(`Failed to apply mapping for ${mapping.sourceField}:`, error);
      }
    }

    return result;
  }

  private applyTransformation(sourceData: any, mapping: FieldMappingRule): any {
    const { sourceField, transformation, transformationConfig } = mapping;

    switch (transformation) {
      case "direct":
        return sourceData[sourceField];

      case "concatenate":
        const fields = sourceField.split(",").map(f => f.trim());
        const values = fields.map(field => sourceData[field]).filter(Boolean);
        const separator = transformationConfig?.separator || " ";
        return values.join(separator);

      case "constant":
        return transformationConfig?.value;

      case "calculated":
        return this.evaluateFormula(sourceData, transformationConfig?.formula || "");

      case "conditional":
        return this.applyConditionalLogic(sourceData[sourceField], transformationConfig?.conditions || []);

      case "array_flatten":
        return this.flattenArray(sourceData[sourceField], transformationConfig);

      case "array_filter":
        return this.filterArray(sourceData[sourceField], transformationConfig);

      case "uppercase":
        return typeof sourceData[sourceField] === 'string' ? sourceData[sourceField].toUpperCase() : sourceData[sourceField];

      case "lowercase":
        return typeof sourceData[sourceField] === 'string' ? sourceData[sourceField].toLowerCase() : sourceData[sourceField];

      case "date_format":
        return this.formatDate(sourceData[sourceField], transformationConfig?.format);

      default:
        return sourceData[sourceField];
    }
  }

  private evaluateFormula(data: any, formula: string): any {
    // Simple formula evaluation - replace field names with values
    let expression = formula;
    
    // Replace field names with actual values
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`\\b${key}\\b`, 'g');
      expression = expression.replace(regex, data[key] || 0);
    });

    try {
      // Simple math evaluation (only allow basic operations)
      if (/^[\d+\-*/.() ]+$/.test(expression)) {
        return eval(expression);
      }
    } catch (error) {
      console.warn('Formula evaluation failed:', error);
    }
    
    return formula; // Return original if evaluation fails
  }

  private applyConditionalLogic(value: any, conditions: any[]): any {
    for (const condition of conditions) {
      if (condition.if === value) {
        return condition.then;
      }
    }
    return value; // Default to original value
  }

  private flattenArray(arrayData: any[], config?: any): any[] {
    if (!Array.isArray(arrayData)) return [];
    
    return arrayData.map((item, index) => ({
      ...item,
      _index: index,
      _id: `${config?.prefix || 'item'}_${index}`
    }));
  }

  private filterArray(arrayData: any[], config?: any): any[] {
    if (!Array.isArray(arrayData)) return [];
    
    if (!config?.filterField || !config?.filterValue) {
      return arrayData;
    }
    
    return arrayData.filter(item => item[config.filterField] === config.filterValue);
  }

  private formatDate(dateValue: any, format?: string): string {
    if (!dateValue) return "";
    
    try {
      const date = new Date(dateValue);
      if (format === 'ISO') {
        return date.toISOString();
      }
      return date.toLocaleDateString();
    } catch (error) {
      return dateValue.toString();
    }
  }

  private applyBusinessRules(data: any, rules: BusinessRule[]): any {
    let processedData = { ...data };

    for (const rule of rules) {
      if (rule.enabled) {
        processedData = this.executeBusinessRule(processedData, rule);
      }
    }

    return processedData;
  }

  private executeBusinessRule(data: any, rule: BusinessRule): any {
    // Implement specific business logic based on rule type
    switch (rule.name) {
      case "Loyalty Tier Mapping":
        return this.applyLoyaltyTierMapping(data);
      
      case "Address Normalization":
        return this.normalizeAddresses(data);
      
      default:
        return data;
    }
  }

  private applyLoyaltyTierMapping(data: any): any {
    if (data.customer?.tier) {
      const tierMappings: Record<string, string> = {
        'Bronze': 'STANDARD_CUSTOMER',
        'Silver': 'PREFERRED_CUSTOMER', 
        'Gold': 'PREMIUM_CUSTOMER',
        'Platinum': 'VIP_CUSTOMER'
      };
      
      data.customer.tier = tierMappings[data.customer.tier] || data.customer.tier;
    }
    
    return data;
  }

  private normalizeAddresses(data: any): any {
    if (data.addresses) {
      // Normalize address fields
      Object.keys(data.addresses).forEach(addressType => {
        const address = data.addresses[addressType];
        if (address.state) {
          // Convert state names to abbreviations
          const stateAbbr = this.getStateAbbreviation(address.state);
          address.stateCode = stateAbbr;
        }
        address.validated = true;
        address.normalizedAt = new Date().toISOString();
      });
    }
    
    return data;
  }

  private getStateAbbreviation(stateName: string): string {
    const stateMap: Record<string, string> = {
      'New York': 'NY',
      'California': 'CA',
      'Texas': 'TX',
      'Florida': 'FL',
      // Add more states as needed
    };
    
    return stateMap[stateName] || stateName;
  }

  private addMetadata(data: any): any {
    return {
      ...data,
      _metadata: {
        documentType: "MIGRATED_RECORD",
        migrationId: `MIG_${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`,
        processedAt: new Date().toISOString(),
        transformationEngine: "v2.0",
        sourceSystem: "Oracle_Database",
        targetSystem: "Elasticsearch",
        validationPassed: true,
        processingTimeMs: Date.now() % 1000
      }
    };
  }

  private validateOutput(data: any): string[] {
    const errors: string[] = [];
    
    // Check required fields
    if (!data.customer?.id) {
      errors.push("customer.id is required in output");
    }
    
    // Check metadata
    if (!data._metadata) {
      errors.push("Metadata is required");
    }
    
    return errors;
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
}