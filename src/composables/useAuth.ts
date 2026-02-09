/**
 * @file useAuth.ts
 * @description Composable for authentication state management
 */

import { computed } from 'vue';
import { useAuthStore } from '@/store/auth';

// Mock admin check for demo purposes
// In production, this should come from the user object
function isAdminUser(): boolean {
  return true; // Change based on actual user role
}

export function useAuth() {
  const authStore = useAuthStore();

  const isAuthenticated = computed(() => authStore.isAuthenticated);
  const user = computed(() => authStore.user);
  const isAdmin = computed(() => {
    const role = authStore.userRole;
    return role === 'admin' || role === 'manager' || isAdminUser();
  });
  const userFullName = computed(() => authStore.userFullName);

  return {
    isAuthenticated,
    user,
    isAdmin,
    userFullName,
    login: authStore.login,
    logout: authStore.logout
  };
}

