/**
 * @file auth.ts
 * @description Authentication store for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import authService from '../services/auth.service';
import { LoginCredentials, User, LoginResponse } from '../types/user';
import { STORAGE_KEYS, ROUTES } from '../utils/constants';

/**
 * Authentication store using Pinia
 */
export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null);
  const accessToken = ref<string | null>(null);
  const refreshToken = ref<string | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);
  const userFullName = computed(() => user.value ? `${user.value.firstName} ${user.value.lastName}` : '');
  const userRole = computed(() => user.value?.role || null);

  // Actions

  /**
   * Initialize auth state from localStorage
   */
  function initializeAuth(): void {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    
    if (token && storedUser) {
      accessToken.value = token;
      refreshToken.value = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      try {
        user.value = JSON.parse(storedUser);
      } catch {
        clearAuth();
      }
    }
  }

  /**
   * Login user
   * @param credentials - Login credentials
   */
  async function login(credentials: LoginCredentials): Promise<boolean> {
    isLoading.value = true;
    error.value = null;
    
    try {
      const response: LoginResponse = await authService.login(credentials);
      
      user.value = response.user;
      accessToken.value = response.accessToken;
      refreshToken.value = response.refreshToken;
      
      return true;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Login failed';
      return false;
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * Logout user
   */
  async function logout(): Promise<void> {
    try {
      await authService.logout();
    } catch {
      // Ignore errors during logout
    } finally {
      clearAuth();
      window.location.href = ROUTES.LOGIN;
    }
  }

  /**
   * Clear authentication data
   */
  function clearAuth(): void {
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;
    error.value = null;
  }

  /**
   * Refresh access token
   */
  async function refreshAccessToken(): Promise<boolean> {
    try {
      const response = await authService.refreshToken();
      accessToken.value = response.accessToken;
      refreshToken.value = response.refreshToken;
      return true;
    } catch {
      clearAuth();
      return false;
    }
  }

  /**
   * Check if user has specific role
   * @param roles - Roles to check
   */
  function hasRole(roles: string | string[]): boolean {
    if (!user.value) return false;
    
    const roleArray = Array.isArray(roles) ? roles : [roles];
    return roleArray.includes(user.value.role);
  }

  /**
   * Get current user
   */
  function getCurrentUser(): User | null {
    return user.value;
  }

  return {
    // State
    user,
    accessToken,
    refreshToken,
    isLoading,
    error,
    // Getters
    isAuthenticated,
    userFullName,
    userRole,
    // Actions
    initializeAuth,
    login,
    logout,
    clearAuth,
    refreshAccessToken,
    hasRole,
    getCurrentUser,
  };
});

