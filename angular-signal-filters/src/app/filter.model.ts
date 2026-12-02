export type FilterDataType = 'string' | 'number' | 'date';

export type FilterOperator =
  | 'equals'
  | 'notEquals'
  | 'contains'
  | 'greaterThan'
  | 'lessThan'
  | 'in'
  | 'notIn'
  | 'inRange'
  | 'notInRange';

export type FilterPrimitive = string | number;

export interface FilterConfig {
  filterType: FilterDataType;
  type: FilterOperator;
  value: FilterPrimitive | FilterPrimitive[] | null;
}
