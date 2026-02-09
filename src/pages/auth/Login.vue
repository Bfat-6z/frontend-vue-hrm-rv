<template>
  <div class="login-page">
    <!-- Form Header -->
    <div class="login-header mb-5">
      <h2 class="login-title fw-bold">Welcome Back</h2>
      <p class="login-subtitle text-muted">Sign in to your HRM account</p>
    </div>

    <!-- Error Alert -->
    <div v-if="error" class="alert alert-danger alert-dismissible fade show" role="alert">
      <i class="bi bi-exclamation-triangle-fill me-2"></i>
      {{ error }}
      <button type="button" class="btn-close" @click="error = ''"></button>
    </div>

    <!-- Login Form -->
    <form @submit.prevent="handleLogin" class="login-form">
      <!-- Email Field -->
      <div class="mb-4">
        <label for="email" class="form-label fw-medium">Email Address</label>
        <div class="input-group">
          <span class="input-group-text bg-light border-end-0">
            <i class="bi bi-envelope text-muted"></i>
          </span>
          <input
            type="email"
            id="email"
            class="form-control border-start-0"
            placeholder="name@company.com"
            v-model="credentials.email"
            required
            :disabled="isLoading"
          />
        </div>
      </div>

      <!-- Password Field -->
      <div class="mb-4">
        <label for="password" class="form-label fw-medium">Password</label>
        <div class="input-group">
          <span class="input-group-text bg-light border-end-0">
            <i class="bi bi-lock text-muted"></i>
          </span>
          <input
            :type="showPassword ? 'text' : 'password'"
            id="password"
            class="form-control border-start-0"
            placeholder="Enter your password"
            v-model="credentials.password"
            required
            :disabled="isLoading"
          />
          <button
            type="button"
            class="btn btn-light border"
            @click="showPassword = !showPassword"
          >
            <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
          </button>
        </div>
      </div>

      <!-- Remember Me & Forgot Password -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div class="form-check">
          <input
            type="checkbox"
            id="rememberMe"
            class="form-check-input"
            v-model="credentials.rememberMe"
          />
          <label for="rememberMe" class="form-check-label text-muted">Remember me</label>
        </div>
        <a href="#" class="text-primary text-decoration-none small">Forgot password?</a>
      </div>

      <!-- Submit Button -->
      <button
        type="submit"
        class="btn btn-primary w-100 py-3 mb-4"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-box-arrow-in-right me-2"></i>
        {{ isLoading ? 'Signing in...' : 'Sign In' }}
      </button>
    </form>

    <!-- Divider -->
    <div class="login-divider position-relative my-4">
      <hr class="text-muted" />
      <span class="position-absolute top-50 start-50 translate-middle bg-white px-3 text-muted small">
        Quick Demo Access
      </span>
    </div>

    <!-- Demo Login Buttons -->
    <div class="demo-logins">
      <p class="text-center text-muted small mb-3">Click to login with demo accounts</p>
      <div class="row g-2">
        <div v-for="user in demoUsers" :key="user.email" class="col-6">
          <button
            type="button"
            :class="`btn btn-outline-${user.color} w-100 py-2 demo-btn`"
            @click="quickLogin(user)"
            :disabled="isLoading"
          >
            <i class="bi bi-person-fill me-1"></i>
            {{ user.role }}
          </button>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="login-footer text-center mt-5">
      <p class="text-muted small mb-0">
        Don't have an account?
        <a href="#" class="text-primary text-decoration-none">Contact Administrator</a>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @file Login.vue
 * @description Login page component for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { ref, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../store/auth';
import { LoginCredentials } from '../../types/user';
import { DEMO_USERS } from '../../utils/constants';

// Router & Store
const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();

// State
const isLoading = ref(false);
const error = ref('');
const showPassword = ref(false);
const demoUsers = DEMO_USERS;

// Form data
const credentials = reactive<LoginCredentials>({
  email: '',
  password: '',
  rememberMe: false,
});

// Methods

/**
 * Handle form submission
 */
async function handleLogin(): Promise<void> {
  // Validation
  if (!credentials.email || !credentials.password) {
    error.value = 'Please enter both email and password';
    return;
  }

  isLoading.value = true;
  error.value = '';

  try {
    const success = await authStore.login({
      email: credentials.email,
      password: credentials.password,
      rememberMe: credentials.rememberMe,
    });

    if (success) {
      // Redirect to dashboard or intended page
      const redirectPath = route.query.redirect as string || '/dashboard';
      router.push(redirectPath);
    } else {
      error.value = authStore.error || 'Invalid credentials';
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login failed';
  } finally {
    isLoading.value = false;
  }
}

/**
 * Quick login with demo user
 * @param user - Demo user data
 */
async function quickLogin(user: typeof DEMO_USERS[0]): Promise<void> {
  isLoading.value = true;
  error.value = '';

  try {
    const success = await authStore.login({
      email: user.email,
      password: user.password,
      rememberMe: false,
    });

    if (success) {
      router.push('/dashboard');
    } else {
      error.value = authStore.error || 'Login failed';
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login failed';
  } finally {
    isLoading.value = false;
  }
}
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables';

.login-page {
  padding: $spacing-4;
}

.login-header {
  text-align: center;
}

.login-title {
  font-size: $font-size-2xl;
  color: $gray-900;
  margin-bottom: $spacing-1;
}

.login-subtitle {
  font-size: $font-size-sm;
}

.login-form {
  .input-group-text {
    border-radius: $border-radius 0 0 $border-radius;
  }

  input.form-control {
    border-radius: 0 $border-radius $border-radius 0;

    &:focus {
      box-shadow: none;
      border-color: $border-color;
    }
  }

  .btn {
    border-radius: 0 $border-radius $border-radius 0;
  }
}

.login-divider {
  hr {
    opacity: 0.2;
  }
}

.demo-btn {
  font-size: $font-size-sm;
  transition: all $transition-fast;

  &:hover {
    transform: translateY(-1px);
  }
}

.login-footer {
  a {
    font-weight: $font-weight-medium;
  }
}

// Alert
.alert {
  border: none;
  border-radius: $border-radius;
}
</style>

