/**
 * @file dashboard.service.ts
 * @description Dashboard and analytics service for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { DashboardKPI, ChartData } from '../types/report';

/**
 * Get dashboard KPI cards data
 */
export async function getDashboardKPIs(): Promise<DashboardKPI[]> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  return [
    {
      id: 'total-employees',
      title: 'Total Employees',
      value: 248,
      previousValue: 235,
      change: 5.5,
      changeType: 'increase',
      icon: 'bi-people',
      color: 'primary',
      route: '/employees',
    },
    {
      id: 'present-today',
      title: 'Present Today',
      value: 232,
      previousValue: 228,
      change: 1.8,
      changeType: 'increase',
      icon: 'bi-person-check',
      color: 'success',
      route: '/attendance',
    },
    {
      id: 'on-leave',
      title: 'On Leave',
      value: 12,
      previousValue: 8,
      change: -33.3,
      changeType: 'decrease',
      icon: 'bi-calendar-minus',
      color: 'warning',
      route: '/leave',
    },
    {
      id: 'pending-requests',
      title: 'Pending Requests',
      value: 18,
      previousValue: 15,
      change: -20,
      changeType: 'decrease',
      icon: 'bi-hourglass-split',
      color: 'info',
      route: '/leave',
    },
  ];
}

/**
 * Get attendance overview chart data
 */
export async function getAttendanceChartData(): Promise<ChartData> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Present',
        data: [220, 235, 228, 240, 225, 45, 30],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Absent',
        data: [15, 8, 12, 5, 18, 180, 195],
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'On Leave',
        data: [13, 5, 8, 3, 5, 23, 23],
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };
}

/**
 * Get department distribution chart data
 */
export async function getDepartmentDistributionData(): Promise<ChartData> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    labels: ['Engineering', 'Sales', 'Marketing', 'Operations', 'Finance', 'HR', 'Support', 'Product', 'Design', 'Legal'],
    datasets: [
      {
        label: 'Employees',
        data: [45, 25, 18, 30, 15, 12, 22, 10, 8, 5],
        backgroundColor: [
          '#4f46e5',
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#3b82f6',
          '#8b5cf6',
          '#ec4899',
          '#14b8a6',
          '#f97316',
          '#64748b',
        ],
      },
    ],
  };
}

/**
 * Get recent leave requests
 */
export async function getRecentLeaveRequests(): Promise<{
  id: string;
  employeeName: string;
  avatar: string;
  type: string;
  dates: string;
  status: string;
}[]> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  return [
    {
      id: '1',
      employeeName: 'Sarah Johnson',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=10b981&color=fff',
      type: 'Annual Leave',
      dates: 'Feb 5 - Feb 7',
      status: 'pending',
    },
    {
      id: '2',
      employeeName: 'Michael Chen',
      avatar: 'https://ui-avatars.com/api/?name=Michael+Chen&background=3b82f6&color=fff',
      type: 'Sick Leave',
      dates: 'Feb 3 - Feb 4',
      status: 'approved',
    },
    {
      id: '3',
      employeeName: 'Emily Davis',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=f59e0b&color=fff',
      type: 'Personal',
      dates: 'Feb 10',
      status: 'pending',
    },
    {
      id: '4',
      employeeName: 'Robert Wilson',
      avatar: 'https://ui-avatars.com/api/?name=Robert+Wilson&background=ef4444&color=fff',
      type: 'Work From Home',
      dates: 'Feb 8 - Feb 9',
      status: 'approved',
    },
    {
      id: '5',
      employeeName: 'Jessica Brown',
      avatar: 'https://ui-avatars.com/api/?name=Jessica+Brown&background=8b5cf6&color=fff',
      type: 'Annual Leave',
      dates: 'Feb 12 - Feb 16',
      status: 'pending',
    },
  ];
}

/**
 * Get monthly attendance trends
 */
export async function getMonthlyAttendanceTrends(): Promise<ChartData> {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Attendance Rate (%)',
        data: [92, 94, 91, 93, 95, 94, 92, 93, 95, 94, 93, 96],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };
}

/**
 * Get payroll summary
 */
export async function getPayrollSummary(): Promise<{
  totalPayroll: number;
  averageSalary: number;
  pendingPayments: number;
}> {
  await new Promise(resolve => setTimeout(resolve, 400));
  
  return {
    totalPayroll: 1850000,
    averageSalary: 7500,
    pendingPayments: 125000,
  };
}

/**
 * Get recent activities
 */
export async function getRecentActivities(): Promise<{
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  icon: string;
  color: string;
}[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return [
    {
      id: '1',
      user: 'Sarah Johnson',
      action: 'approved leave request for',
      target: 'Michael Chen',
      time: '5 minutes ago',
      icon: 'bi-check-circle',
      color: 'success',
    },
    {
      id: '2',
      user: 'System',
      action: 'processed payroll for',
      target: 'January 2024',
      time: '1 hour ago',
      icon: 'bi-cash-stack',
      color: 'primary',
    },
    {
      id: '3',
      user: 'Robert Wilson',
      action: 'added new employee',
      target: 'David Lee',
      time: '2 hours ago',
      icon: 'bi-person-plus',
      color: 'info',
    },
    {
      id: '4',
      user: 'Emily Davis',
      action: 'updated performance review for',
      target: '5 employees',
      time: '3 hours ago',
      icon: 'bi-graph-up',
      color: 'warning',
    },
    {
      id: '5',
      user: 'HR System',
      action: 'sent interview reminder to',
      target: '4 candidates',
      time: '4 hours ago',
      icon: 'bi-calendar-event',
      color: 'secondary',
    },
  ];
}

/**
 * Get upcoming birthdays
 */
export async function getUpcomingBirthdays(): Promise<{
  id: string;
  name: string;
  avatar: string;
  date: string;
  department: string;
}[]> {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  return [
    {
      id: '1',
      name: 'John Smith',
      avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=4f46e5&color=fff',
      date: 'Feb 15',
      department: 'Engineering',
    },
    {
      id: '2',
      name: 'Amanda Taylor',
      avatar: 'https://ui-avatars.com/api/?name=Amanda+Taylor&background=ec4899&color=fff',
      date: 'Feb 20',
      department: 'Product',
    },
    {
      id: '3',
      name: 'James Anderson',
      avatar: 'https://ui-avatars.com/api/?name=James+Anderson&background=f97316&color=fff',
      date: 'Feb 25',
      department: 'Operations',
    },
  ];
}

export default {
  getDashboardKPIs,
  getAttendanceChartData,
  getDepartmentDistributionData,
  getRecentLeaveRequests,
  getMonthlyAttendanceTrends,
  getPayrollSummary,
  getRecentActivities,
  getUpcomingBirthdays,
};








