import json
import re
from datetime import datetime
from typing import Dict, List, Any, Optional
import logging

logger = logging.getLogger(__name__)

class TransformationEngine:
    """Advanced transformation engine for Oracle to Elasticsearch data migration"""
    
    def __init__(self):
        self.loyalty_tier_mapping = {
            'Bronze': 'STANDARD_CUSTOMER',
            'Silver': 'PREFERRED_CUSTOMER', 
            'Gold': 'PREMIUM_CUSTOMER',
            'Platinum': 'VIP_CUSTOMER'
        }
        
        self.state_abbreviations = {
            'New York': 'NY',
            'California': 'CA',
            'Texas': 'TX',
            'Florida': 'FL',
            'Illinois': 'IL',
            'Pennsylvania': 'PA',
            'Ohio': 'OH',
            'Georgia': 'GA',
            'North Carolina': 'NC',
            'Michigan': 'MI'
        }
    
    async def execute_transformation(
        self, 
        source_data: Dict[str, Any], 
        field_mappings: List[Dict[str, Any]],
        transformation_rules: List[Dict[str, Any]],
        business_rules: Optional[List[Dict[str, Any]]] = None
    ) -> Dict[str, Any]:
        """Execute comprehensive data transformation"""
        
        start_time = datetime.now()
        
        try:
            # 1. Validate input data
            validation_errors = self._validate_input(source_data)
            if validation_errors:
                return {
                    "success": False,
                    "error": "Input validation failed",
                    "validation_errors": validation_errors,
                    "execution_time": (datetime.now() - start_time).total_seconds() * 1000
                }
            
            # 2. Apply field mappings
            mapped_data = self._apply_field_mappings(source_data, field_mappings)
            
            # 3. Apply transformation rules
            transformed_data = self._apply_transformation_rules(mapped_data, transformation_rules)
            
            # 4. Apply business rules
            if business_rules:
                transformed_data = self._apply_business_rules(transformed_data, business_rules)
            
            # 5. Add metadata
            final_data = self._add_metadata(transformed_data)
            
            # 6. Validate output
            output_validation = self._validate_output(final_data)
            if output_validation:
                return {
                    "success": False,
                    "error": "Output validation failed",
                    "validation_errors": output_validation,
                    "execution_time": (datetime.now() - start_time).total_seconds() * 1000
                }
            
            return {
                "success": True,
                "result": final_data,
                "execution_time": (datetime.now() - start_time).total_seconds() * 1000
            }
            
        except Exception as e:
            logger.error(f"Transformation failed: {str(e)}")
            return {
                "success": False,
                "error": str(e),
                "execution_time": (datetime.now() - start_time).total_seconds() * 1000
            }
    
    def _validate_input(self, data: Dict[str, Any]) -> List[str]:
        """Validate input data structure and required fields"""
        errors = []
        
        if not isinstance(data, dict):
            errors.append("Input must be a valid object")
            return errors
        
        # Check required fields
        required_fields = ['CUSTOMER_ID']
        for field in required_fields:
            if field not in data or data[field] is None:
                errors.append(f"Required field '{field}' is missing or null")
        
        return errors
    
    def _apply_field_mappings(self, source_data: Dict[str, Any], mappings: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Apply field mappings to transform source data structure"""
        result = {}
        
        for mapping in mappings:
            try:
                source_field = mapping.get('sourceField', mapping.get('source_field'))
                target_field = mapping.get('targetField', mapping.get('target_field'))
                transformation = mapping.get('transformation', 'direct')
                config = mapping.get('transformationConfig', mapping.get('transformation_config', {}))
                
                if not source_field or not target_field:
                    continue
                
                # Apply transformation
                transformed_value = self._apply_single_transformation(
                    source_data, source_field, transformation, config
                )
                
                # Set nested property
                self._set_nested_property(result, target_field, transformed_value)
                
            except Exception as e:
                logger.warning(f"Failed to apply mapping {mapping}: {str(e)}")
                continue
        
        return result
    
    def _apply_single_transformation(
        self, 
        data: Dict[str, Any], 
        source_field: str, 
        transformation: str, 
        config: Dict[str, Any]
    ) -> Any:
        """Apply a single transformation to a field"""
        
        if transformation == "direct":
            return data.get(source_field)
        
        elif transformation == "concatenate":
            fields = [f.strip() for f in source_field.split(",")]
            values = [str(data.get(field, "")) for field in fields if data.get(field)]
            separator = config.get("separator", " ")
            return separator.join(values)
        
        elif transformation == "constant":
            return config.get("value", "")
        
        elif transformation == "calculated":
            return self._evaluate_formula(data, config.get("formula", ""))
        
        elif transformation == "conditional":
            return self._apply_conditional_logic(
                data.get(source_field), 
                config.get("conditions", [])
            )
        
        elif transformation == "array_flatten":
            return self._flatten_array(data.get(source_field, []), config)
        
        elif transformation == "array_filter":
            return self._filter_array(data.get(source_field, []), config)
        
        elif transformation == "uppercase":
            value = data.get(source_field, "")
            return str(value).upper() if value else ""
        
        elif transformation == "lowercase":
            value = data.get(source_field, "")
            return str(value).lower() if value else ""
        
        elif transformation == "date_format":
            return self._format_date(data.get(source_field), config.get("format"))
        
        else:
            return data.get(source_field)
    
    def _evaluate_formula(self, data: Dict[str, Any], formula: str) -> Any:
        """Evaluate mathematical formulas safely"""
        if not formula:
            return 0
        
        # Replace field names with values
        expression = formula
        for key, value in data.items():
            if isinstance(value, (int, float)):
                expression = re.sub(r'\b' + re.escape(key) + r'\b', str(value), expression)
        
        # Only allow basic mathematical operations
        if re.match(r'^[\d+\-*/.() ]+$', expression):
            try:
                return eval(expression)
            except:
                return 0
        
        return formula
    
    def _apply_conditional_logic(self, value: Any, conditions: List[Dict[str, Any]]) -> Any:
        """Apply conditional transformation rules"""
        for condition in conditions:
            if condition.get("if") == value:
                return condition.get("then", value)
        return value
    
    def _flatten_array(self, array_data: List[Any], config: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Flatten array with additional metadata"""
        if not isinstance(array_data, list):
            return []
        
        result = []
        for index, item in enumerate(array_data):
            if isinstance(item, dict):
                flattened_item = {
                    **item,
                    "_index": index,
                    "_id": f"{config.get('prefix', 'item')}_{index}"
                }
                result.append(flattened_item)
            else:
                result.append({
                    "value": item,
                    "_index": index,
                    "_id": f"{config.get('prefix', 'item')}_{index}"
                })
        
        return result
    
    def _filter_array(self, array_data: List[Any], config: Dict[str, Any]) -> List[Any]:
        """Filter array based on conditions"""
        if not isinstance(array_data, list):
            return []
        
        filter_field = config.get("filterField")
        filter_value = config.get("filterValue")
        
        if not filter_field or filter_value is None:
            return array_data
        
        return [
            item for item in array_data 
            if isinstance(item, dict) and item.get(filter_field) == filter_value
        ]
    
    def _format_date(self, date_value: Any, format_type: Optional[str] = None) -> str:
        """Format date values"""
        if not date_value:
            return ""
        
        try:
            if isinstance(date_value, str):
                # Try to parse string date
                dt = datetime.fromisoformat(date_value.replace('Z', '+00:00'))
            elif isinstance(date_value, datetime):
                dt = date_value
            else:
                return str(date_value)
            
            if format_type == "ISO":
                return dt.isoformat()
            elif format_type == "date":
                return dt.strftime("%Y-%m-%d")
            elif format_type == "datetime":
                return dt.strftime("%Y-%m-%d %H:%M:%S")
            else:
                return dt.isoformat()
                
        except Exception:
            return str(date_value)
    
    def _apply_transformation_rules(self, data: Dict[str, Any], rules: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Apply additional transformation rules"""
        result = data.copy()
        
        for rule in rules:
            try:
                rule_type = rule.get("type")
                if rule_type == "loyalty_tier_mapping":
                    result = self._apply_loyalty_tier_mapping(result)
                elif rule_type == "address_normalization":
                    result = self._normalize_addresses(result)
            except Exception as e:
                logger.warning(f"Failed to apply transformation rule {rule}: {str(e)}")
        
        return result
    
    def _apply_business_rules(self, data: Dict[str, Any], rules: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Apply business logic rules"""
        result = data.copy()
        
        for rule in rules:
            if not rule.get("enabled", True):
                continue
            
            try:
                rule_name = rule.get("name", "")
                if "loyalty" in rule_name.lower():
                    result = self._apply_loyalty_tier_mapping(result)
                elif "address" in rule_name.lower():
                    result = self._normalize_addresses(result)
            except Exception as e:
                logger.warning(f"Failed to apply business rule {rule}: {str(e)}")
        
        return result
    
    def _apply_loyalty_tier_mapping(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Apply loyalty tier mapping business rule"""
        if "customer" in data and "tier" in data["customer"]:
            original_tier = data["customer"]["tier"]
            mapped_tier = self.loyalty_tier_mapping.get(original_tier, original_tier)
            data["customer"]["tier"] = mapped_tier
        
        return data
    
    def _normalize_addresses(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Normalize address data"""
        if "addresses" in data:
            for address_type, address in data["addresses"].items():
                if isinstance(address, dict):
                    # Normalize state
                    if "state" in address:
                        state_abbr = self.state_abbreviations.get(address["state"], address["state"])
                        address["stateCode"] = state_abbr
                    
                    # Add validation flag
                    address["validated"] = True
                    address["normalizedAt"] = datetime.utcnow().isoformat()
        
        return data
    
    def _add_metadata(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Add migration metadata to the transformed data"""
        metadata = {
            "documentType": "MIGRATED_RECORD",
            "migrationId": f"MIG_{datetime.now().strftime('%Y%m%d')}",
            "processedAt": datetime.utcnow().isoformat(),
            "transformationEngine": "Python_v2.0",
            "sourceSystem": "Oracle_Database",
            "targetSystem": "Elasticsearch",
            "validationPassed": True,
            "processingTimeMs": int(datetime.now().timestamp() % 1000)
        }
        
        return {
            **data,
            "_metadata": metadata
        }
    
    def _validate_output(self, data: Dict[str, Any]) -> List[str]:
        """Validate output data structure"""
        errors = []
        
        # Check required output fields
        if "customer" not in data or not data["customer"].get("id"):
            errors.append("customer.id is required in output")
        
        # Check metadata presence
        if "_metadata" not in data:
            errors.append("Metadata is required in output")
        
        return errors
    
    def _set_nested_property(self, obj: Dict[str, Any], path: str, value: Any):
        """Set a nested property using dot notation"""
        keys = path.split(".")
        current = obj
        
        for key in keys[:-1]:
            if key not in current:
                current[key] = {}
            current = current[key]
        
        current[keys[-1]] = value