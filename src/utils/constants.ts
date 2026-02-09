/**
 * @file constants.ts
 * @description Application-wide constants
 * @author Senior Frontend Engineer
 * @created 2024
 */

/**
 * API Configuration
 */
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
};

/**
 * API Delays (ms) - for simulated API calls
 */
export const API_DELAYS = {
  FAST: 300,
  NORMAL: 500,
  SLOW: 800,
} as const;

/**
 * Avatar API
 */
export const AVATAR_API_URL = 'https://ui-avatars.com/api';

/**
 * Pagination defaults
 */
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
};

/**
 * Date format constants
 */
export const DATE_FORMAT = {
  DISPLAY: 'MMM DD, YYYY',
  DISPLAY_FULL: 'MMMM DD, YYYY',
  DISPLAY_TIME: 'MMM DD, YYYY HH:mm',
  API: 'YYYY-MM-DD',
  API_FULL: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
  MONTH_YEAR: 'MMMM YYYY',
  SHORT: 'MM/DD/YYYY',
};

/**
 * Currency configuration
 */
export const CURRENCY = {
  SYMBOL: '$',
  CODE: 'USD',
  LOCALE: 'en-US',
};

/**
 * Time format constants
 */
export const TIME_FORMAT = {
  DISPLAY_12H: 'hh:mm A',
  DISPLAY_24H: 'HH:mm',
  API: 'HH:mm:ss',
};

/**
 * Application routes
 */
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  EMPLOYEES: '/employees',
  ATTENDANCE: '/attendance',
  LEAVE: '/leave',
  LEAVE_OVERVIEW: '/leave/overview',
  LEAVE_CALENDAR: '/leave/calendar',
  PAYROLL: '/payroll',
  RECRUITMENT: '/recruitment',
  PERFORMANCE: '/performance',
  REPORTS: '/reports',
  SETTINGS: '/settings',
  NOT_FOUND: '/404',
};

/**
 * Navigation menu items
 */
export const NAV_MENU = [
  { 
    id: 'dashboard', 
    label: 'Tổng quan', 
    icon: 'bi-speedometer2', 
    route: ROUTES.DASHBOARD 
  },
  { 
    id: 'attendance', 
    label: 'Chấm công', 
    icon: 'bi-clock',
    children: [
      { id: 'clock-in-out', label: 'Vào/Ra', icon: 'bi-box-arrow-in-right', route: ROUTES.ATTENDANCE },
      { id: 'attendance-history', label: 'Lịch sử chấm công', icon: 'bi-clock-history', route: '/attendance/history' },
      { id: 'shift-management', label: 'Quản lý ca làm', icon: 'bi-calendar3', route: '/attendance/shifts' },
      { id: 'correction-requests', label: 'Yêu cầu điều chỉnh', icon: 'bi-pencil-square', route: '/attendance/corrections' },
    ]
  },
  {
    id: 'leave',
    label: 'Nghỉ phép',
    icon: 'bi-calendar-check',
    route: ROUTES.LEAVE
  },
  { 
    id: 'payroll', 
    label: 'Bảng lương', 
    icon: 'bi-cash-stack',
    children: [
      { id: 'salary-details', label: 'Chi tiết lương', icon: 'bi-wallet2', route: ROUTES.PAYROLL },
      { id: 'payslips', label: 'Phiếu lương', icon: 'bi-file-earmark-text', route: '/payroll/payslips' },
      { id: 'tax-insurance', label: 'Thuế & Bảo hiểm', icon: 'bi-shield-check', route: '/payroll/tax' },
      { id: 'salary-history', label: 'Lịch sử lương', icon: 'bi-clock-history', route: '/payroll/history' },
    ]
  },
  { 
    id: 'employees', 
    label: 'Nhân viên', 
    icon: 'bi-people',
    children: [
      { id: 'employee-directory', label: 'Danh sách nhân viên', icon: 'bi-person-lines-fill', route: ROUTES.EMPLOYEES },
      { id: 'manage-employees', label: 'Quản lý nhân viên', icon: 'bi-person-gear', route: '/employees/manage' },
      { id: 'onboarding', label: 'Nhập môn', icon: 'bi-person-plus-fill', route: '/employees/onboarding' },
      { id: 'documents', label: 'Hồ sơ', icon: 'bi-file-earmark-person', route: '/employees/documents' },
    ]
  },
  { 
    id: 'recruitment', 
    label: 'Tuyển dụng', 
    icon: 'bi-person-plus',
    children: [
      { id: 'job-postings', label: 'Tin tuyển dụng', icon: 'bi-megaphone', route: ROUTES.RECRUITMENT },
      { id: 'candidates', label: 'Ứng viên', icon: 'bi-people', route: '/recruitment/candidates' },
      { id: 'interviews', label: 'Phỏng vấn', icon: 'bi-chat-left-text', route: '/recruitment/interviews' },
      { id: 'offers', label: 'Đề nghị làm việc', icon: 'bi-envelope-check', route: '/recruitment/offers' },
    ]
  },
  { 
    id: 'performance', 
    label: 'Hiệu suất', 
    icon: 'bi-graph-up',
    children: [
      { id: 'kpi-tracking', label: 'Theo dõi KPI', icon: 'bi-bullseye', route: ROUTES.PERFORMANCE },
      { id: 'reviews', label: 'Đánh giá', icon: 'bi-star', route: '/performance/reviews' },
      { id: '360-feedback', label: 'Phản hồi 360°', icon: 'bi-arrow-repeat', route: '/performance/360' },
    ]
  },
  { 
    id: 'roles', 
    label: 'Phân quyền', 
    icon: 'bi-shield-lock', 
    route: '/roles' 
  },
  { 
    id: 'settings', 
    label: 'Cài đặt', 
    icon: 'bi-gear', 
    route: ROUTES.SETTINGS 
  },
];

/**
 * Department list
 */
export const DEPARTMENTS = [
  { id: '1', name: 'Engineering' },
  { id: '2', name: 'Human Resources' },
  { id: '3', name: 'Marketing' },
  { id: '4', name: 'Sales' },
  { id: '5', name: 'Finance' },
  { id: '6', name: 'Operations' },
  { id: '7', name: 'Customer Support' },
  { id: '8', name: 'Product' },
  { id: '9', name: 'Design' },
  { id: '10', name: 'Legal' },
];

/**
 * Employment types
 */
export const EMPLOYMENT_TYPES = [
  { value: 'full_time', label: 'Full Time' },
  { value: 'part_time', label: 'Part Time' },
  { value: 'contract', label: 'Contract' },
  { value: 'internship', label: 'Internship' },
  { value: 'temporary', label: 'Temporary' },
];

/**
 * Experience levels
 */
export const EXPERIENCE_LEVELS = [
  { value: 'entry', label: 'Entry Level' },
  { value: 'mid', label: 'Mid Level' },
  { value: 'senior', label: 'Senior Level' },
  { value: 'lead', label: 'Lead/Principal' },
  { value: 'executive', label: 'Executive' },
];

/**
 * Leave types
 */
export const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave', color: '#4f46e5' },
  { value: 'sick', label: 'Sick Leave', color: '#ef4444' },
  { value: 'personal', label: 'Personal Leave', color: '#3b82f6' },
  { value: 'maternity', label: 'Maternity Leave', color: '#10b981' },
  { value: 'paternity', label: 'Paternity Leave', color: '#10b981' },
  { value: 'bereavement', label: 'Bereavement Leave', color: '#64748b' },
  { value: 'unpaid', label: 'Unpaid Leave', color: '#f59e0b' },
  { value: 'compensatory', label: 'Compensatory Leave', color: '#818cf8' },
  { value: 'wfh', label: 'Work From Home', color: '#6366f1' },
];

/**
 * Candidate sources
 */
export const CANDIDATE_SOURCES = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'indeed', label: 'Indeed' },
  { value: 'referral', label: 'Employee Referral' },
  { value: 'company_website', label: 'Company Website' },
  { value: 'job_board', label: 'Job Board' },
  { value: 'campus', label: 'Campus Recruitment' },
  { value: 'agency', label: 'Recruitment Agency' },
  { value: 'other', label: 'Other' },
];

/**
 * Pipeline stages
 */
export const PIPELINE_STAGES = [
  { id: 'screening', name: 'Screening', color: '#6366f1', order: 1 },
  { id: 'phone_interview', name: 'Phone Interview', color: '#8b5cf6', order: 2 },
  { id: 'onsite_interview', name: 'On-site Interview', color: '#a855f7', order: 3 },
  { id: 'technical', name: 'Technical', color: '#d946ef', order: 4 },
  { id: 'final', name: 'Final Round', color: '#ec4899', order: 5 },
  { id: 'offer', name: 'Offer', color: '#10b981', order: 6 },
];

/**
 * User roles
 */
export const USER_ROLES = [
  { value: 'admin', label: 'Administrator', description: 'Full system access' },
  { value: 'hr_manager', label: 'HR Manager', description: 'Manage HR operations' },
  { value: 'manager', label: 'Manager', description: 'Manage team members' },
  { value: 'employee', label: 'Employee', description: 'Standard employee access' },
  { value: 'finance', label: 'Finance', description: 'Access to payroll and finance' },
];

/**
 * Status options
 */
export const STATUS_OPTIONS = [
  { value: 'active', label: 'Active', class: 'success' },
  { value: 'inactive', label: 'Inactive', class: 'danger' },
  { value: 'on_leave', label: 'On Leave', class: 'warning' },
  { value: 'probation', label: 'Probation', class: 'info' },
  { value: 'terminated', label: 'Terminated', class: 'secondary' },
];

/**
 * Chart colors palette
 */
export const CHART_COLORS = {
  primary: '#4f46e5',
  secondary: '#64748b',
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
  teal: '#14b8a6',
  orange: '#f97316',
  indigo: '#6366f1',
  cyan: '#06b6d4',
  lime: '#84cc16',
  rose: '#f43f5e',
  amber: '#f59e0b',
  colors: [
    '#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#3b82f6',
    '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#6366f1'
  ],
};

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'hrm_access_token',
  REFRESH_TOKEN: 'hrm_refresh_token',
  USER: 'hrm_user',
  THEME: 'hrm_theme',
  LANGUAGE: 'hrm_language',
};

/**
 * Demo user accounts
 */
export const DEMO_USERS = [
  {
    role: 'Admin',
    email: 'admin@hrm.com',
    password: 'admin123',
    color: 'primary',
  },
  {
    role: 'HR Manager',
    email: 'hr@hrm.com',
    password: 'hr123',
    color: 'success',
  },
  {
    role: 'Employee',
    email: 'employee@hrm.com',
    password: 'emp123',
    color: 'info',
  },
  {
    role: 'Finance',
    email: 'finance@hrm.com',
    password: 'fin123',
    color: 'warning',
  },
];

/**
 * Quick actions
 */
export const QUICK_ACTIONS = [
  { id: 'clock_in', label: 'Clock In', icon: 'bi-clock-in', color: 'success' },
  { id: 'clock_out', label: 'Clock Out', icon: 'bi-clock-out', color: 'danger' },
  { id: 'leave_request', label: 'Leave Request', icon: 'bi-calendar-plus', color: 'primary' },
  { id: 'payslip', label: 'View Payslip', icon: 'bi-file-earmark-text', color: 'info' },
  { id: 'profile', label: 'My Profile', icon: 'bi-person', color: 'secondary' },
  { id: 'settings', label: 'Settings', icon: 'bi-gear', color: 'warning' },
];


