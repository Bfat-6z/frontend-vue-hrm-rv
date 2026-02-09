/**
 * @file payroll.ts
 * @description TypeScript interfaces for Payroll domain
 * @author Senior Frontend Engineer
 * @created 2024
 */

/**
 * Represents a payroll record
 */
export interface Payroll {
  id: string;
  employeeId: string;
  periodStart: string;
  periodEnd: string;
  basicSalary: number;
  allowances: Allowance[];
  deductions: Deduction[];
  netSalary: number;
  grossSalary: number;
  taxAmount: number;
  status: PayrollStatus;
  paymentDate?: string;
  paymentMethod?: string;
  notes?: string;
}

/**
 * Allowance types
 */
export interface Allowance {
  id: string;
  name: string;
  type: AllowanceType;
  amount: number;
  isTaxable: boolean;
}

/**
 * Deduction types
 */
export interface Deduction {
  id: string;
  name: string;
  type: DeductionType;
  amount: number;
  description?: string;
}

/**
 * Allowance type enum
 */
export enum AllowanceType {
  HOUSING = 'housing',
  TRANSPORT = 'transport',
  MEAL = 'meal',
  PHONE = 'phone',
  MEDICAL = 'medical',
  BONUS = 'bonus',
  COMMISSION = 'commission',
  OVERTIME = 'overtime',
  OTHER = 'other'
}

/**
 * Deduction type enum
 */
export enum DeductionType {
  TAX = 'tax',
  INSURANCE = 'insurance',
  PENSION = 'pension',
  LOAN = 'loan',
  ADVANCE = 'advance',
  ABSENT = 'absent',
  LATE = 'late',
  OTHER = 'other'
}

/**
 * Payroll status enum
 */
export enum PayrollStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  APPROVED = 'approved',
  PAID = 'paid',
  CANCELLED = 'cancelled'
}

/**
 * Salary component summary
 */
export interface SalarySummary {
  employeeId: string;
  month: number;
  year: number;
  basicSalary: number;
  totalAllowances: number;
  totalDeductions: number;
  netSalary: number;
}

/**
 * Payslip information
 */
export interface Payslip {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  periodStart: string;
  periodEnd: string;
  basicSalary: number;
  earnings: EarningsDetail[];
  deductions: DeductionsDetail;
  netSalary: number;
  status: PayrollStatus;
  generatedDate: string;
}

/**
 * Earnings breakdown detail
 */
export interface EarningsDetail {
  category: string;
  amount: number;
  description?: string;
}

/**
 * Deductions breakdown detail
 */
export interface DeductionsDetail {
  tax: number;
  insurance: number;
  pension: number;
  other: number;
  total: number;
}

/**
 * Payroll filter options
 */
export interface PayrollFilter {
  employeeId?: string;
  departmentId?: string;
  status?: PayrollStatus;
  periodFrom?: string;
  periodTo?: string;
  year?: number;
  month?: number;
}

/**
 * Payroll statistics
 */
export interface PayrollStats {
  totalPayroll: number;
  averageSalary: number;
  totalTax: number;
  totalDeductions: number;
  pendingPayments: number;
}








