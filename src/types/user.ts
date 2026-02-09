/**
 * @file user.ts
 * @description TypeScript interfaces for User and Authentication domain
 * @author Senior Frontend Engineer
 * @created 2024
 */

/**
 * User model
 */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: UserRole;
  departmentId?: string;
  employeeId?: string;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * User role enum
 */
export enum UserRole {
  ADMIN = 'admin',
  HR_MANAGER = 'hr_manager',
  EMPLOYEE = 'employee',
  FINANCE = 'finance',
  MANAGER = 'manager'
}

/**
 * Login credentials
 */
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Login response
 */
export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

/**
 * Auth state in Pinia store
 */
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * Permission types
 */
export interface Permission {
  resource: string;
  actions: string[];
}

/**
 * User permissions
 */
export interface UserPermissions {
  userId: string;
  permissions: Permission[];
}

/**
 * Session information
 */
export interface Session {
  id: string;
  userId: string;
  device: string;
  browser: string;
  ip: string;
  loginTime: string;
  lastActivity: string;
  isActive: boolean;
}








