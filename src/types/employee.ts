/**
 * @file employee.ts
 * @description Employee type definitions
 */

export type EmployeeStatus = 'active' | 'inactive' | 'on-leave' | 'terminated';

export interface Employee {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: EmployeeStatus;
  hire_date: string;
  salary: number;
  avatar?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEmployeeData {
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  status: EmployeeStatus;
  hire_date: string;
  salary: number;
  avatar?: string;
  address?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  notes?: string;
}

export interface UpdateEmployeeData extends Partial<CreateEmployeeData> {
  id: string;
}

export interface EmployeeStats {
  total: number;
  active: number;
  inactive: number;
  onLeave: number;
  terminated: number;
}

export interface EmployeeFilters {
  search: string;
  status: EmployeeStatus | 'all';
  department: string;
}

