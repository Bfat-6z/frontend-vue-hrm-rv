/**
 * @file leave.ts
 * @description Leave request type definitions
 */

export type LeaveType = 'annual' | 'sick' | 'personal' | 'maternity' | 'paternity' | 'unpaid' | 'wfh' | 'other';
export type LeaveStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface LeaveRequest {
  id: string;
  employee_id: string;
  employee_code: string;
  employee_name: string;
  department: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  days_count: number;
  reason?: string;
  status: LeaveStatus;
  approved_by?: string;
  approved_at?: string;
  rejected_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateLeaveRequestData {
  employee_id: string;
  leave_type: LeaveType;
  start_date: string;
  end_date: string;
  days_count: number;
  reason?: string;
}

export interface LeaveFilters {
  status: LeaveStatus | 'all';
  leave_type: LeaveType | 'all';
  search: string;
}

export interface LeaveStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface LeaveBalance {
  type: LeaveType;
  label: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  colorTheme: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  total: number;
  used: number;
  available: number;
}
