/**
 * @file index.ts
 * @description Vue Router configuration for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../store/auth';

// Layouts
import MainLayout from '../layouts/MainLayout.vue';

// Auth Pages
import Login from '../pages/auth/Login.vue';

// Dashboard - eager load (first page)
import Dashboard from '../modules/dashboard/views/Dashboard.vue';

// All other pages use LAZY LOADING for performance
// Attendance pages
const AttendanceClockInView = () => import('../modules/attendance/views/AttendanceClockInView.vue');
const AttendanceHistoryView = () => import('../modules/attendance/views/AttendanceHistoryView.vue');
const ShiftManagementView = () => import('../modules/attendance/views/ShiftManagementView.vue');
const CorrectionRequestsView = () => import('../modules/attendance/views/CorrectionRequestsView.vue');

// Leave pages
const LeaveView = () => import('../modules/leave/views/LeaveView.vue');

// Payroll pages
const PayrollView = () => import('../modules/payroll/views/PayrollView.vue');

// Employee pages
const EmployeesView = () => import('../modules/employees/views/EmployeesView.vue');
const RecruitmentView = () => import('../modules/recruitment/views/RecruitmentView.vue');
const PerformanceView = () => import('../modules/performance/views/PerformanceView.vue');

// Other pages - Placeholder views
const RolesView = () => import('../modules/performance/views/PerformanceView.vue'); // Temporarily using PerformanceView as placeholder
const SettingsView = () => import('../modules/performance/views/PerformanceView.vue'); // Temporarily using PerformanceView as placeholder

/**
 * Route definitions
 */
const routes: RouteRecordRaw[] = [
  // Auth Routes (No layout)
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false, title: 'Login' },
  },

  // Main Routes (With sidebar layout)
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true, title: 'Dashboard', icon: 'bi-speedometer2' },
      },
      {
        path: 'employees',
        name: 'Employees',
        component: EmployeesView,
        meta: { requiresAuth: true, title: 'Employee Directory' },
      },
      {
        path: 'employees/manage',
        redirect: '/employees'
      },
      {
        path: 'employees/onboarding',
        redirect: '/employees'
      },
      {
        path: 'employees/documents',
        redirect: '/employees'
      },
      {
        path: 'attendance',
        name: 'Attendance',
        component: AttendanceClockInView,
        meta: { requiresAuth: true, title: 'Clock In/Out' },
      },
      {
        path: 'attendance/history',
        name: 'AttendanceHistory',
        component: AttendanceHistoryView,
        meta: { requiresAuth: true, title: 'Attendance History' },
      },
      {
        path: 'attendance/shifts',
        name: 'AttendanceShifts',
        component: ShiftManagementView,
        meta: { requiresAuth: true, title: 'Shift Management' },
      },
      {
        path: 'attendance/corrections',
        name: 'AttendanceCorrections',
        component: CorrectionRequestsView,
        meta: { requiresAuth: true, title: 'Correction Requests' },
      },
      {
        path: 'leave',
        name: 'Leave',
        component: LeaveView,
        meta: { requiresAuth: true, title: 'Leave Management' },
      },
      {
        path: 'leave/balance',
        redirect: '/leave'
      },
      {
        path: 'leave/calendar',
        redirect: '/leave'
      },
      {
        path: 'leave/history',
        redirect: '/leave'
      },
      {
        path: 'leave/approvals',
        redirect: '/leave'
      },
      {
        path: 'payroll',
        name: 'Payroll',
        component: PayrollView,
        meta: { requiresAuth: true, title: 'Payroll Overview' },
      },
      {
        path: 'payroll/payslips',
        redirect: '/payroll'
      },
      {
        path: 'payroll/tax',
        redirect: '/payroll'
      },
      {
        path: 'payroll/history',
        redirect: '/payroll'
      },
      {
        path: 'recruitment',
        name: 'Recruitment',
        component: RecruitmentView,
        meta: { requiresAuth: true, title: 'Job Postings' },
      },
      {
        path: 'recruitment/candidates',
        name: 'RecruitmentCandidates',
        component: RecruitmentView,
        meta: { requiresAuth: true, title: 'Candidates' },
      },
      {
        path: 'recruitment/interviews',
        name: 'RecruitmentInterviews',
        component: RecruitmentView,
        meta: { requiresAuth: true, title: 'Interviews' },
      },
      {
        path: 'recruitment/offers',
        name: 'RecruitmentOffers',
        component: RecruitmentView,
        meta: { requiresAuth: true, title: 'Offers' },
      },
      {
        path: 'performance',
        name: 'Performance',
        component: PerformanceView,
        meta: { requiresAuth: true, title: 'KPI Tracking' },
      },
      {
        path: 'performance/reviews',
        name: 'PerformanceReviews',
        component: PerformanceView,
        meta: { requiresAuth: true, title: 'Performance Reviews' },
      },
      {
        path: 'performance/360',
        name: 'Performance360',
        component: PerformanceView,
        meta: { requiresAuth: true, title: '360 Feedback' },
      },
      {
        path: 'roles',
        name: 'Roles',
        component: RolesView,
        meta: { requiresAuth: true, title: 'Roles & Permissions', icon: 'bi-shield-lock' },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: SettingsView,
        meta: { requiresAuth: true, title: 'Settings', icon: 'bi-gear' },
      },
    ],
  },

  // 404 Route
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../pages/NotFound.vue'),
    meta: { requiresAuth: false, title: 'Page Not Found' },
  },
];

/**
 * Create router instance
 */
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { top: 0 };
    }
  },
});

/**
 * Navigation guards
 */

// Before each navigation
router.beforeEach(async (to, _from, next) => {
  // Update document title
  const baseTitle = 'HRM System';
  document.title = to.meta.title ? `${to.meta.title} | ${baseTitle}` : baseTitle;

  // Check if route requires authentication
  if (to.meta.requiresAuth) {
    const authStore = useAuthStore();

    // Initialize auth if not already done - wait for it to complete
    if (!authStore.accessToken) {
      await authStore.initializeAuth();
    }

    // Redirect to login if not authenticated
    if (!authStore.isAuthenticated) {
      next({
        name: 'Login',
        query: { redirect: to.fullPath },
      });
      return;
    }
  }

  next();
});

// After each navigation
router.afterEach((_to, _from) => {
  // Reset loading states if needed
});

export default router;
