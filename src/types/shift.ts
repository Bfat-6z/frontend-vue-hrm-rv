/**
 * @file shift.ts
 * @description Shift management type definitions
 */

export interface Shift {
  id: string;
  name: string;
  start_time: string; // "08:00"
  end_time: string; // "17:00"
  break_duration: number; // minutes
  days_of_week: number[]; // [1,2,3,4,5] for Mon-Fri, 0=Sunday, 6=Saturday
  notes?: string;
  employee_count?: number; // Number of employees assigned
  created_at: string;
  updated_at: string;
}

export interface CreateShiftData {
  name: string;
  start_time: string;
  end_time: string;
  break_duration: number;
  days_of_week: number[];
  notes?: string;
}

export interface UpdateShiftData extends CreateShiftData {
  id: string;
}

export interface ShiftAssignment {
  id: string;
  shift_id: string;
  employee_id: string;
  employee_name: string;
  effective_date: string;
  created_at: string;
}
