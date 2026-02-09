/**
 * @file report.ts
 * @description TypeScript interfaces for Reports and Analytics domain
 * @author Senior Frontend Engineer
 * @created 2024
 */

/**
 * Dashboard KPI card data
 */
export interface DashboardKPI {
  id: string;
  title: string;
  value: number;
  previousValue?: number;
  change?: number;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: string;
  color: string;
  route?: string;
}

/**
 * Chart data structure
 */
export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

/**
 * Individual chart dataset
 */
export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string;
  borderWidth?: number;
  fill?: boolean;
  tension?: number;
}

/**
 * Department statistics
 */
export interface DepartmentStats {
  departmentId: string;
  departmentName: string;
  employeeCount: number;
  avgSalary: number;
  avgPerformance: number;
  attendanceRate: number;
  turnoverRate: number;
}

/**
 * Monthly trend data
 */
export interface MonthlyTrend {
  month: string;
  monthNumber: number;
  year: number;
  employees: number;
  newHires: number;
  departures: number;
  attendance: number;
  payroll: number;
}

/**
 * Report configuration
 */
export interface ReportConfig {
  id: string;
  name: string;
  type: ReportType;
  description: string;
  fields: ReportField[];
  filters: ReportFilter[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  groupBy?: string;
  createdBy: string;
  isPublic: boolean;
}

/**
 * Report field definition
 */
export interface ReportField {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'currency' | 'percentage';
  visible: boolean;
  sortable: boolean;
  format?: string;
}

/**
 * Report filter definition
 */
export interface ReportFilter {
  key: string;
  label: string;
  type: 'select' | 'date_range' | 'text' | 'number_range';
  required: boolean;
  options?: { label: string; value: string }[];
}

/**
 * Report type enum
 */
export enum ReportType {
  EMPLOYEE = 'employee',
  ATTENDANCE = 'attendance',
  PAYROLL = 'payroll',
  PERFORMANCE = 'performance',
  LEAVE = 'leave',
  RECRUITMENT = 'recruitment',
  TURNOVER = 'turnover'
}

/**
 * Export format options
 */
export enum ExportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  PRINT = 'print'
}

/**
 * Report period
 */
export interface ReportPeriod {
  type: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';
  startDate: string;
  endDate: string;
}

/**
 * Custom report request
 */
export interface CustomReportRequest {
  name: string;
  type: ReportType;
  period: ReportPeriod;
  filters: Record<string, unknown>;
  fields: string[];
  groupBy?: string;
  format?: ExportFormat;
}

/**
 * Report generation response
 */
export interface ReportResponse {
  id: string;
  name: string;
  type: ReportType;
  generatedAt: string;
  data: Record<string, unknown>[];
  summary: Record<string, unknown>;
  totalRecords: number;
  downloadUrl?: string;
}

/**
 * Real-time analytics data
 */
export interface AnalyticsData {
  timestamp: string;
  metrics: Record<string, number>;
  trends: TrendData[];
}

/**
 * Trend data point
 */
export interface TrendData {
  metric: string;
  current: number;
  previous: number;
  change: number;
  changePercent: number;
}








