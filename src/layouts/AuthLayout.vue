<template>
  <div class="auth-layout">
    <!-- Left Panel - Branding & Info -->
    <div class="auth-left-panel d-none d-md-flex flex-column justify-content-center align-items-center">
      <div class="auth-branding text-center text-white px-5">
        <!-- Logo -->
        <div class="auth-logo mb-5">
          <i class="bi bi-building display-1"></i>
        </div>
        
        <!-- Slogan -->
        <h1 class="auth-slogan fw-bold mb-4">
          Modern HR Management for Growing Teams
        </h1>
        
        <!-- Description -->
        <p class="auth-description mb-5 opacity-75">
          Streamline your HR operations, manage employees efficiently, and boost productivity with our comprehensive HRM solution.
        </p>
        
        <!-- Stats -->
        <div class="auth-stats row g-4 mb-5">
          <div class="col-4">
            <div class="stat-item">
              <h2 class="stat-value fw-bold">248+</h2>
              <p class="stat-label mb-0">Employees</p>
            </div>
          </div>
          <div class="col-4">
            <div class="stat-item">
              <h2 class="stat-value fw-bold">98%</h2>
              <p class="stat-label mb-0">Retention</p>
            </div>
          </div>
          <div class="col-4">
            <div class="stat-item">
              <h2 class="stat-value fw-bold">50+</h2>
              <p class="stat-label mb-0">Companies</p>
            </div>
          </div>
        </div>
        
        <!-- Features -->
        <div class="auth-features text-start">
          <div class="feature-item d-flex align-items-center mb-3">
            <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
            <span>Employee Management & Directory</span>
          </div>
          <div class="feature-item d-flex align-items-center mb-3">
            <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
            <span>Time & Attendance Tracking</span>
          </div>
          <div class="feature-item d-flex align-items-center mb-3">
            <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
            <span>Leave Management System</span>
          </div>
          <div class="feature-item d-flex align-items-center mb-3">
            <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
            <span>Payroll & Compensation</span>
          </div>
          <div class="feature-item d-flex align-items-center">
            <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
            <span>Performance Reviews & Analytics</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Right Panel - Form -->
    <div class="auth-right-panel d-flex flex-column justify-content-center">
      <div class="auth-form-container">
        <!-- Mobile Logo -->
        <div class="d-md-none text-center mb-5">
          <i class="bi bi-building display-3 text-primary"></i>
          <h4 class="mt-3 fw-bold">HRM System</h4>
        </div>

        <!-- Router View -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * @file AuthLayout.vue
 * @description Authentication layout component
 * @author Senior Frontend Engineer
 * @created 2024
 */

// No additional script needed
</script>

<style lang="scss" scoped>
@import '@/assets/styles/mixins';

.auth-layout {
  min-height: 100vh;
  display: flex;
}

.auth-left-panel {
  flex: 1;
  background: linear-gradient(135deg, $primary 0%, #7c3aed 50%, $primary-dark 100%);
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    opacity: 0.5;
  }
}

.auth-branding {
  position: relative;
  z-index: 1;
}

.auth-logo {
  i {
    font-size: 4rem;
    opacity: 0.9;
  }
}

.auth-slogan {
  font-size: 2.5rem;
  line-height: 1.2;
}

.auth-description {
  font-size: 1.1rem;
  line-height: 1.6;
}

.stat-item {
  padding: $spacing-4;
  background: rgba($white, 0.1);
  border-radius: $border-radius-lg;
  
  .stat-value {
    font-size: $font-size-3xl;
  }
  
  .stat-label {
    font-size: $font-size-sm;
    opacity: 0.8;
  }
}

.auth-features {
  max-width: 350px;
  margin: 0 auto;
}

.auth-right-panel {
  flex: 1;
  min-height: 100vh;
  background: $bg-body;
}

.auth-form-container {
  max-width: 450px;
  width: 100%;
  margin: 0 auto;
  padding: $spacing-8 $spacing-6;
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

// Responsive
@include media-breakpoint-down(md) {
  .auth-left-panel {
    display: none !important;
  }
  
  .auth-right-panel {
    padding: $spacing-4;
  }
  
  .auth-form-container {
    padding: $spacing-4;
  }
}
</style>

