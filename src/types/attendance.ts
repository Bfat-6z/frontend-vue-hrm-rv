/**
 * @file attendance.ts
 * @description Attendance type definitions
 */

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'half-day' | 'leave';

export interface Attendance {
  id: string;
  employee_id: string;
  employee_code: string;
  employee_name: string;
  employee_avatar?: string;
  department: string;
  salary?: number; // Monthly salary in VND
  date: string;
  check_in?: string;
  check_out?: string;
  working_hours?: number; // in minutes
  work_hours_formatted?: string; // "8h 30m"
  status: AttendanceStatus;
  notes?: string;
  late_minutes?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateAttendanceData {
  employee_id: string;
  date: string;
  check_in?: string;
  check_out?: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface UpdateAttendanceData {
  id: string;
  check_in?: string;
  check_out?: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface AttendanceFilters {
  month: string;
  year: string;
  status: AttendanceStatus | 'all';
  employee_id?: string;
  search?: string;
}

export interface AttendanceStats {
  total_days: number;
  on_time: number;
  late: number;
  absent: number;
  leave: number;
  working_hours_avg: number;
  on_time_rate: number;
}

export interface MonthlyAttendance {
  month: number;
  year: number;
  attendances: Attendance[];
  stats: AttendanceStats;
}
