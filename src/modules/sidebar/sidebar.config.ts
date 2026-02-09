/**
 * @file sidebar.config.ts
 * @description Sidebar navigation configuration - Data-driven menu system
 * @author Senior Frontend Engineer
 * @created 2024
 */

import type { RouteRecordRaw } from 'vue-router';

/**
 * Sidebar item interface
 */
export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  route?: string;
  children?: SidebarItem[];
  badge?: number | string;
  permission?: string[];
}

/**
 * Role-based permission checker
 */
export type PermissionChecker = (requiredPermission?: string) => boolean;

/**
 * Create sidebar configuration with permission filtering
 */
export function createSidebarConfig(
  items: SidebarItem[],
  checkPermission: PermissionChecker
): SidebarItem[] {
  return items.filter(item => {
    // Check if item has permission requirement
    if (item.permission && !checkPermission(item.permission[0])) {
      return false;
    }

    // Filter children
    if (item.children) {
      item.children = item.children.filter(child => {
        if (child.permission && !checkPermission(child.permission[0])) {
          return false;
        }
        return true;
      });
    }

    return true;
  });
}

/**
 * Check if a route belongs to a sidebar group
 */
export function isRouteInGroup(routePath: string, groupId: string): boolean {
  const groupRouteMap: Record<string, string[]> = {
    dashboard: ['/dashboard'],
    attendance: ['/attendance'],
    leave: ['/leave'],
    payroll: ['/payroll'],
    employees: ['/employees'],
    recruitment: ['/recruitment'],
    performance: ['/performance'],
    roles: ['/roles'],
    settings: ['/settings'],
  };

  const routes = groupRouteMap[groupId] || [];
  return routes.some(route => routePath.startsWith(route));
}

/**
 * Get the active group ID for a route
 */
export function getActiveGroupId(routePath: string): string | null {
  const groupIds = [
    'dashboard',
    'attendance',
    'leave',
    'payroll',
    'employees',
    'recruitment',
    'performance',
    'roles',
    'settings',
  ];

  for (const groupId of groupIds) {
    if (isRouteInGroup(routePath, groupId)) {
      return groupId;
    }
  }

  return null;
}

/**
 * Default sidebar configuration
 */
export const SIDEBAR_CONFIG: SidebarItem[] = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    icon: 'bi-speedometer2',
    route: '/dashboard',
  },
  {
    id: 'attendance',
    label: 'Chấm công',
    icon: 'bi-clock',
    children: [
      {
        id: 'clock-in-out',
        label: 'Vào/Ra',
        icon: 'bi-box-arrow-in-right',
        route: '/attendance',
      },
      {
        id: 'attendance-history',
        label: 'Lịch sử chấm công',
        icon: 'bi-clock-history',
        route: '/attendance/history',
      },
      {
        id: 'shift-management',
        label: 'Quản lý ca làm',
        icon: 'bi-calendar3',
        route: '/attendance/shifts',
      },
      {
        id: 'correction-requests',
        label: 'Yêu cầu điều chỉnh',
        icon: 'bi-pencil-square',
        route: '/attendance/corrections',
      },
    ],
  },
  {
    id: 'leave',
    label: 'Nghỉ phép',
    icon: 'bi-calendar-check',
    route: '/leave',
  },
  {
    id: 'payroll',
    label: 'Bảng lương',
    icon: 'bi-cash-stack',
    children: [
      {
        id: 'salary-details',
        label: 'Chi tiết lương',
        icon: 'bi-wallet2',
        route: '/payroll',
      },
      {
        id: 'payslips',
        label: 'Phiếu lương',
        icon: 'bi-file-earmark-text',
        route: '/payroll/payslips',
      },
      {
        id: 'tax-insurance',
        label: 'Thuế & Bảo hiểm',
        icon: 'bi-shield-check',
        route: '/payroll/tax',
      },
      {
        id: 'salary-history',
        label: 'Lịch sử lương',
        icon: 'bi-clock-history',
        route: '/payroll/history',
      },
    ],
  },
  {
    id: 'employees',
    label: 'Nhân viên',
    icon: 'bi-people',
    children: [
      {
        id: 'employee-directory',
        label: 'Danh sách nhân viên',
        icon: 'bi-person-lines-fill',
        route: '/employees',
      },
      {
        id: 'manage-employees',
        label: 'Quản lý nhân viên',
        icon: 'bi-person-gear',
        route: '/employees/manage',
      },
      {
        id: 'onboarding',
        label: 'Nhập môn',
        icon: 'bi-person-plus-fill',
        route: '/employees/onboarding',
      },
      {
        id: 'documents',
        label: 'Hồ sơ',
        icon: 'bi-file-earmark-person',
        route: '/employees/documents',
      },
    ],
  },
  {
    id: 'recruitment',
    label: 'Tuyển dụng',
    icon: 'bi-person-plus',
    children: [
      {
        id: 'job-postings',
        label: 'Tin tuyển dụng',
        icon: 'bi-megaphone',
        route: '/recruitment',
      },
      {
        id: 'candidates',
        label: 'Ứng viên',
        icon: 'bi-people',
        route: '/recruitment/candidates',
      },
      {
        id: 'interviews',
        label: 'Phỏng vấn',
        icon: 'bi-chat-left-text',
        route: '/recruitment/interviews',
      },
      {
        id: 'offers',
        label: 'Đề nghị làm việc',
        icon: 'bi-envelope-check',
        route: '/recruitment/offers',
      },
    ],
  },
  {
    id: 'performance',
    label: 'Hiệu suất',
    icon: 'bi-graph-up',
    children: [
      {
        id: 'kpi-tracking',
        label: 'Theo dõi KPI',
        icon: 'bi-bullseye',
        route: '/performance',
      },
      {
        id: 'reviews',
        label: 'Đánh giá',
        icon: 'bi-star',
        route: '/performance/reviews',
      },
      {
        id: '360-feedback',
        label: 'Phản hồi 360°',
        icon: 'bi-arrow-repeat',
        route: '/performance/360',
      },
    ],
  },
  {
    id: 'roles',
    label: 'Phân quyền',
    icon: 'bi-shield-lock',
    route: '/roles',
  },
  {
    id: 'settings',
    label: 'Cài đặt',
    icon: 'bi-gear',
    route: '/settings',
  },
];

/**
 * Role names mapping
 */
export const ROLE_NAMES: Record<string, string> = {
  admin: 'Quản trị viên',
  hr_manager: 'Quản lý HR',
  manager: 'Trưởng nhóm',
  employee: 'Nhân viên',
  finance: 'Tài chính',
};

/**
 * Collapse animation duration
 */
export const COLLAPSE_DURATION = 250;
