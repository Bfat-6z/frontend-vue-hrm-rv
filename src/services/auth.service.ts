/**
 * @file auth.service.ts
 * @description Authentication service for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { LoginCredentials, LoginResponse, User, UserRole } from '../types/user';
import { STORAGE_KEYS } from '../utils/constants';

/**
 * Mock user data for demo
 */
const MOCK_USERS: Record<string, { password: string; user: User }> = {
  'admin@hrm.com': {
    password: 'admin123',
    user: {
      id: '1',
      email: 'admin@hrm.com',
      firstName: 'Admin',
      lastName: 'User',
      avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=4f46e5&color=fff',
      role: UserRole.ADMIN,
      departmentId: '2',
      employeeId: 'EMP001',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  },
  'hr@hrm.com': {
    password: 'hr123',
    user: {
      id: '2',
      email: 'hr@hrm.com',
      firstName: 'Sarah',
      lastName: 'Johnson',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Johnson&background=10b981&color=fff',
      role: UserRole.HR_MANAGER,
      departmentId: '2',
      employeeId: 'EMP002',
      createdAt: '2024-01-15T00:00:00Z',
      updatedAt: '2024-01-15T00:00:00Z',
    },
  },
  'employee@hrm.com': {
    password: 'emp123',
    user: {
      id: '3',
      email: 'employee@hrm.com',
      firstName: 'John',
      lastName: 'Smith',
      avatar: 'https://ui-avatars.com/api/?name=John+Smith&background=3b82f6&color=fff',
      role: UserRole.EMPLOYEE,
      departmentId: '1',
      employeeId: 'EMP003',
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    },
  },
  'finance@hrm.com': {
    password: 'fin123',
    user: {
      id: '4',
      email: 'finance@hrm.com',
      firstName: 'Emily',
      lastName: 'Davis',
      avatar: 'https://ui-avatars.com/api/?name=Emily+Davis&background=f59e0b&color=fff',
      role: UserRole.FINANCE,
      departmentId: '5',
      employeeId: 'EMP004',
      createdAt: '2024-02-15T00:00:00Z',
      updatedAt: '2024-02-15T00:00:00Z',
    },
  },
};

/**
 * Login user with credentials
 * @param credentials - User email and password
 * @returns Login response with user and tokens
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const userData = MOCK_USERS[credentials.email];
  
  if (!userData || userData.password !== credentials.password) {
    throw new Error('Invalid email or password');
  }
  
  const response: LoginResponse = {
    user: userData.user,
    accessToken: 'mock_access_token_' + Date.now(),
    refreshToken: 'mock_refresh_token_' + Date.now(),
    expiresIn: 3600,
  };
  
  // Store tokens in localStorage
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, response.accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.refreshToken);
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.user));
  
  return response;
}

/**
 * Logout current user
 */
export async function logout(): Promise<void> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Clear local storage
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.USER);
}

/**
 * Get current user from localStorage
 */
export function getCurrentUser(): User | null {
  const userStr = localStorage.getItem(STORAGE_KEYS.USER);
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const user = getCurrentUser();
  return !!(token && user);
}

/**
 * Refresh access token
 */
export async function refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
  const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
  
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const newAccessToken = 'mock_access_token_' + Date.now();
  const newRefreshToken = 'mock_refresh_token_' + Date.now();
  
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
  
  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
}

/**
 * Change user password
 */
export async function changePassword(
  _currentPassword: string,
  _newPassword: string
): Promise<void> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In real app, this would validate current password and update
  // Password changed successfully
}

/**
 * Request password reset
 */
export async function requestPasswordReset(_email: string): Promise<void> {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));
  // Password reset link sent to email
}

export default {
  login,
  logout,
  getCurrentUser,
  isAuthenticated,
  refreshToken,
  changePassword,
  requestPasswordReset,
};

