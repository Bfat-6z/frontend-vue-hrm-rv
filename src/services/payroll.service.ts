/**
 * @file payroll.service.ts
 * @description Payroll management service for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { Payroll, PayrollFilter, PayrollStatus, Payslip, SalarySummary, PayrollStats } from '../types/payroll';
import { AllowanceType, DeductionType } from '../types/payroll';

/**
 * Mock payroll data
 */
const MOCK_PAYROLLS: Payroll[] = [
  {
    id: '1',
    employeeId: '1',
    periodStart: '2024-01-01',
    periodEnd: '2024-01-31',
    basicSalary: 7916.67,
    allowances: [
      { id: '1', name: 'Housing Allowance', type: AllowanceType.HOUSING, amount: 500, isTaxable: false },
      { id: '2', name: 'Transport Allowance', type: AllowanceType.TRANSPORT, amount: 200, isTaxable: false },
      { id: '3', name: 'Phone Allowance', type: AllowanceType.PHONE, amount: 100, isTaxable: false },
    ],
    deductions: [
      { id: '1', name: 'Income Tax', type: DeductionType.TAX, amount: 950 },
      { id: '2', name: 'Health Insurance', type: DeductionType.INSURANCE, amount: 150 },
      { id: '3', name: 'Pension', type: DeductionType.PENSION, amount: 400 },
    ],
    netSalary: 7216.67,
    grossSalary: 8716.67,
    taxAmount: 950,
    status: PayrollStatus.PAID,
    paymentDate: '2024-02-01',
  },
  {
    id: '2',
    employeeId: '2',
    periodStart: '2024-01-01',
    periodEnd: '2024-01-31',
    basicSalary: 7083.33,
    allowances: [
      { id: '1', name: 'Housing Allowance', type: AllowanceType.HOUSING, amount: 400, isTaxable: false },
      { id: '2', name: 'Transport Allowance', type: AllowanceType.TRANSPORT, amount: 150, isTaxable: false },
    ],
    deductions: [
      { id: '1', name: 'Income Tax', type: DeductionType.TAX, amount: 780 },
      { id: '2', name: 'Health Insurance', type: DeductionType.INSURANCE, amount: 120 },
      { id: '3', name: 'Pension', type: DeductionType.PENSION, amount: 350 },
    ],
    netSalary: 6383.33,
    grossSalary: 7633.33,
    taxAmount: 780,
    status: PayrollStatus.PAID,
    paymentDate: '2024-02-01',
  },
];

/**
 * Mock payslips data
 */
const MOCK_PAYSLIPS: Payslip[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'John Smith',
    department: 'Engineering',
    position: 'Senior Software Engineer',
    periodStart: '2024-01-01',
    periodEnd: '2024-01-31',
    basicSalary: 7916.67,
    earnings: [
      { category: 'Basic Salary', amount: 7916.67 },
      { category: 'Housing Allowance', amount: 500 },
      { category: 'Transport Allowance', amount: 200 },
      { category: 'Phone Allowance', amount: 100 },
    ],
    deductions: {
      tax: 950,
      insurance: 150,
      pension: 400,
      other: 0,
      total: 1500,
    },
    netSalary: 7216.67,
    status: PayrollStatus.PAID,
    generatedDate: '2024-02-01',
  },
];

/**
 * Get payroll records
 * @param filter - Filter options
 * @param page - Page number
 * @param limit - Items per page
 */
export async function getPayrolls(
  filter?: PayrollFilter,
  page: number = 1,
  limit: number = 10
): Promise<{ payrolls: Payroll[]; total: number; page: number; limit: number; totalPages: number }> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  let filtered = [...MOCK_PAYROLLS];
  
  if (filter) {
    if (filter.employeeId) {
      filtered = filtered.filter(p => p.employeeId === filter.employeeId);
    }
    if (filter.status) {
      filtered = filtered.filter(p => p.status === filter.status);
    }
  }
  
  const total = filtered.length;
  const totalPages = Math.ceil(total / limit);
  const start = (page - 1) * limit;
  const payrolls = filtered.slice(start, start + limit);
  
  return { payrolls, total, page, limit, totalPages };
}

/**
 * Get payslips for employee
 * @param employeeId - Employee ID
 */
export async function getPayslips(employeeId: string): Promise<Payslip[]> {
  await new Promise(resolve => setTimeout(resolve, 400));
  return MOCK_PAYSLIPS.filter(p => p.employeeId === employeeId);
}

/**
 * Get single payslip
 * @param payslipId - Payslip ID
 */
export async function getPayslipById(payslipId: string): Promise<Payslip | null> {
  await new Promise(resolve => setTimeout(resolve, 300));
  return MOCK_PAYSLIPS.find(p => p.id === payslipId) || null;
}

/**
 * Get salary summary for employee
 * @param employeeId - Employee ID
 * @param year - Year
 */
export async function getSalarySummary(employeeId: string, year: number): Promise<SalarySummary> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return {
    employeeId,
    month: 1,
    year,
    basicSalary: 7916.67,
    totalAllowances: 800,
    totalDeductions: 1500,
    netSalary: 7216.67,
  };
}

/**
 * Get payroll statistics
 */
export async function getPayrollStats(): Promise<PayrollStats> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  return {
    totalPayroll: 1850000,
    averageSalary: 7500,
    totalTax: 185000,
    totalDeductions: 250000,
    pendingPayments: 125000,
  };
}

/**
 * Process payroll
 * @param periodStart - Period start date
 * @param periodEnd - Period end date
 */
export async function processPayroll(_periodStart: string, _periodEnd: string): Promise<Payroll[]> {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate processing payroll
  return MOCK_PAYROLLS;
}

/**
 * Generate payslip PDF
 * @param payslipId - Payslip ID
 */
export async function generatePayslipPDF(_payslipId: string): Promise<Blob> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Simulate PDF generation
  return new Blob(['PDF content'], { type: 'application/pdf' });
}

export default {
  getPayrolls,
  getPayslips,
  getPayslipById,
  getSalarySummary,
  getPayrollStats,
  processPayroll,
  generatePayslipPDF,
};

