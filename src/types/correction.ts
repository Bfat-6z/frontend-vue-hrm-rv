/**
 * @file correction.ts
 * @description Attendance correction request type definitions
 */

export type CorrectionStatus = 'pending' | 'approved' | 'rejected';

export interface CorrectionRequest {
  id: string;
  employee_id: string;
  employee_code: string;
  employee_name: string;
  date: string;
  original_check_in?: string;
  original_check_out?: string;
  corrected_check_in: string;
  corrected_check_out: string;
  reason: string;
  attachment_url?: string;
  status: CorrectionStatus;
  approved_by?: string;
  approved_at?: string;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCorrectionData {
  employee_id: string;
  date: string;
  original_check_in?: string;
  original_check_out?: string;
  corrected_check_in: string;
  corrected_check_out: string;
  reason: string;
  attachment_url?: string;
}

export interface ApproveCorrectionData {
  id: string;
  decision: 'approve' | 'reject';
  admin_notes?: string;
}
