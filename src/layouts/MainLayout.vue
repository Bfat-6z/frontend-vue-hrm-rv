/**
 * @file MainLayout.vue
 * @description Main application layout with sidebar and header
 * @author Senior Frontend Engineer
 * @created 2024
 */

<template>
  <div class="main-layout" :class="{ 'sidebar-collapsed': isDesktopSidebarCollapsed }">
    <!-- Desktop Sidebar (visible ≥ 1024px) -->
    <AppSidebar
      class="desktop-sidebar"
      :is-open="!isDesktopSidebarCollapsed"
      @update:isOpen="isDesktopSidebarCollapsed = !$event"
      @openNotifications="toggleNotificationDropdown"
    />

    <!-- Mobile Sidebar Overlay (visible < 1024px) -->
    <Transition name="slide">
      <div v-if="isMobileSidebarOpen" class="mobile-sidebar-overlay" @click="closeMobileSidebar">
        <div class="mobile-sidebar-wrapper" @click.stop>
          <AppSidebar 
            :is-open="true" 
            @update:isOpen="isMobileSidebarOpen = $event"
            @close="closeMobileSidebar"
            @openNotifications="handleMobileNotifications"
          />
        </div>
      </div>
    </Transition>

    <!-- Main Content Wrapper -->
    <div class="content-wrapper">
      <!-- Mobile Header (visible < 1024px) -->
      <header class="mobile-header">
        <button class="mobile-toggle" @click="toggleMobileSidebar">
          <i class="bi bi-list fs-5"></i>
        </button>

        <div class="header-actions">
          <!-- Notifications Button - Opens Overlay Panel -->
          <button
            class="btn btn-link text-dark position-relative notification-btn"
            type="button"
            @click.stop="toggleNotificationDropdown"
          >
            <i class="bi bi-bell"></i>
            <span v-if="unreadNotifications > 0" class="notification-badge"></span>
          </button>

          <!-- User Menu -->
          <div class="dropdown" ref="userDropdownRef">
            <button
              class="btn btn-link text-dark d-flex align-items-center p-1"
              type="button"
              @click.stop="toggleUserDropdown"
            >
              <div class="avatar avatar-sm rounded-circle me-1" :style="{ backgroundImage: `url(${user?.avatar || defaultAvatar})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
                <span v-if="!user?.avatar" class="d-flex align-items-center justify-content-center h-100 text-white fw-semibold" style="font-size: 0.75rem;">
                  {{ userInitials }}
                </span>
              </div>
              <i class="bi bi-chevron-down small ms-1" :class="{ 'rotate-180': isUserDropdownOpen }"></i>
            </button>
            <ul 
              class="dropdown-menu dropdown-menu-end p-0"
              :class="{ 'show': isUserDropdownOpen }"
            >
              <li>
                <router-link to="/profile" class="dropdown-item d-flex align-items-center py-2 px-3">
                  <i class="bi bi-person me-2"></i>
                  Hồ sơ của tôi
                </router-link>
              </li>
              <li>
                <router-link to="/settings" class="dropdown-item d-flex align-items-center py-2 px-3">
                  <i class="bi bi-gear me-2"></i>
                  Cài đặt
                </router-link>
              </li>
              <li><hr class="dropdown-divider m-0"></li>
              <li>
                <a href="#" class="dropdown-item d-flex align-items-center py-2 px-3 text-danger" @click.prevent="handleLogout">
                  <i class="bi bi-box-arrow-right me-2"></i>
                  Đăng xuất
                </a>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <!-- Page Body -->
      <main class="main-content">
        <div class="page-body">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </main>
    </div>

    <!-- Notification Dropdown Overlay (Shared - Desktop & Mobile) -->
    <Transition name="fade">
      <div 
        v-if="isNotificationDropdownOpen" 
        class="notification-dropdown-overlay"
        :class="{ 'sidebar-collapsed': isDesktopSidebarCollapsed }"
        @click="closeAllDropdowns"
      >
        <div class="notification-dropdown-panel" @click.stop>
          <!-- Header -->
          <div class="notification-header">
            <div class="header-content">
              <div class="d-flex align-items-center gap-2">
                <i class="bi bi-bell-fill fs-5"></i>
                <h5 class="mb-0 fw-bold">Thông báo</h5>
              </div>
              <span class="badge bg-primary">{{ unreadNotifications }}</span>
            </div>
            <button class="close-btn" @click="closeAllDropdowns" title="Đóng">
              <i class="bi bi-x-lg"></i>
            </button>
          </div>

          <!-- Tabs -->
          <div class="notification-tabs">
            <button class="tab-btn active">
              <i class="bi bi-inbox-fill"></i>
              Tất cả
            </button>
            <button class="tab-btn">
              <i class="bi bi-circle-fill"></i>
              Chưa đọc
            </button>
          </div>

          <!-- Notifications List -->
          <div class="notification-list">
            <!-- Notification Item 1 - Unread -->
            <div class="notification-item unread">
              <div class="notification-icon success">
                <i class="bi bi-check-circle-fill"></i>
              </div>
              <div class="notification-content">
                <h6 class="notification-title">Yêu cầu nghỉ phép được duyệt</h6>
                <p class="notification-text">Yêu cầu nghỉ phép của bạn từ ngày 10/02 - 12/02 đã được phê duyệt.</p>
                <span class="notification-time">
                  <i class="bi bi-clock"></i> 5 phút trước
                </span>
              </div>
            </div>

            <!-- Notification Item 2 - Unread -->
            <div class="notification-item unread">
              <div class="notification-icon primary">
                <i class="bi bi-person-plus-fill"></i>
              </div>
              <div class="notification-content">
                <h6 class="notification-title">Nhân viên mới được thêm</h6>
                <p class="notification-text">Nguyễn Văn A đã được thêm vào phòng ban Công nghệ thông tin.</p>
                <span class="notification-time">
                  <i class="bi bi-clock"></i> 1 giờ trước
                </span>
              </div>
            </div>

            <!-- Notification Item 3 - Read -->
            <div class="notification-item">
              <div class="notification-icon warning">
                <i class="bi bi-exclamation-triangle-fill"></i>
              </div>
              <div class="notification-content">
                <h6 class="notification-title">Nhắc nhở chấm công</h6>
                <p class="notification-text">Bạn chưa chấm công hôm nay. Vui lòng chấm công trước 9:00 AM.</p>
                <span class="notification-time">
                  <i class="bi bi-clock"></i> 2 giờ trước
                </span>
              </div>
            </div>

            <!-- Notification Item 4 - Read -->
            <div class="notification-item">
              <div class="notification-icon info">
                <i class="bi bi-info-circle-fill"></i>
              </div>
              <div class="notification-content">
                <h6 class="notification-title">Cập nhật hệ thống</h6>
                <p class="notification-text">Hệ thống sẽ bảo trì vào 11:00 PM - 1:00 AM ngày mai.</p>
                <span class="notification-time">
                  <i class="bi bi-clock"></i> 5 giờ trước
                </span>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="notification-footer">
            <a href="#" class="view-all-btn">
              Xem tất cả thông báo
              <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
/**
 * @file MainLayout.vue
 * @description Main application layout with sidebar and header
 * @author Senior Frontend Engineer
 * @created 2024
 */

import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import AppSidebar from '../modules/layout/AppSidebar.vue';

// Router & Stores
const router = useRouter();
const authStore = useAuthStore();

// State
const isMobileSidebarOpen = ref(false);
const isDesktopSidebarCollapsed = ref(false);
const defaultAvatar = 'https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff';
const isInitializing = ref(true);

// Dropdown states (Vue-managed, no Bootstrap JS needed)
const isNotificationDropdownOpen = ref(false);
const isUserDropdownOpen = ref(false);

// Dropdown refs
const userDropdownRef = ref<HTMLElement | null>(null);

// Computed
const user = computed(() => authStore.user);
const userFullName = computed(() => authStore.userFullName);
const userInitials = computed(() => {
  const name = userFullName.value || 'User';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
});
const unreadNotifications = ref(3);

// Check screen size for responsive behavior
const checkScreenSize = (): void => {
  const width = window.innerWidth;
  const isCurrentlyMobile = width < 1024;
  
  // Auto-close mobile sidebar when resizing to desktop
  if (!isCurrentlyMobile && isMobileSidebarOpen.value) {
    isMobileSidebarOpen.value = false;
    updateBodyScroll(false);
  }
  // Desktop sidebar visibility is handled entirely by CSS media queries
};

// Lock/unlock body scroll when mobile sidebar opens/closes
const updateBodyScroll = (shouldLock: boolean): void => {
  if (window.innerWidth < 1024) {
    if (shouldLock) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
};

// Sidebar methods
function toggleMobileSidebar(): void {
  isMobileSidebarOpen.value = !isMobileSidebarOpen.value;
  updateBodyScroll(isMobileSidebarOpen.value);
}

function closeMobileSidebar(): void {
  isMobileSidebarOpen.value = false;
  updateBodyScroll(false);
}

// Dropdown methods (Vue-managed)
function toggleNotificationDropdown(): void {
  isNotificationDropdownOpen.value = !isNotificationDropdownOpen.value;
  if (isNotificationDropdownOpen.value) {
    isUserDropdownOpen.value = false; // Close other dropdown
  }
}

function toggleUserDropdown(): void {
  isUserDropdownOpen.value = !isUserDropdownOpen.value;
  if (isUserDropdownOpen.value) {
    isNotificationDropdownOpen.value = false; // Close other dropdown
  }
}

function closeAllDropdowns(): void {
  isNotificationDropdownOpen.value = false;
  isUserDropdownOpen.value = false;
}

function handleMobileNotifications(): void {
  closeMobileSidebar();
  // Small delay to let sidebar close animation finish, then show notification
  setTimeout(() => {
    toggleNotificationDropdown();
  }, 300);
}

async function handleLogout(): Promise<void> {
  await authStore.logout();
}

// No need for Bootstrap dropdown initialization
// Using Vue state management instead

// Click outside handler (for user dropdown only - notification uses overlay)
const handleClickOutside = (event: MouseEvent): void => {
  const target = event.target as Node;
  
  // Check if click is outside user dropdown
  if (userDropdownRef.value && !userDropdownRef.value.contains(target)) {
    isUserDropdownOpen.value = false;
  }
};

// Lifecycle
onMounted(async () => {
  authStore.initializeAuth();
  isInitializing.value = false;
  
  // Add resize listener for responsive behavior
  window.addEventListener('resize', checkScreenSize);
  checkScreenSize(); // Initial check
  
  // Add click outside listener
  document.addEventListener('click', handleClickOutside);
});

// Cleanup
onBeforeUnmount(() => {
  window.removeEventListener('resize', checkScreenSize);
  document.removeEventListener('click', handleClickOutside);
  document.body.style.overflow = ''; // Restore scroll
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/mixins';

// Box sizing
*,
*::before,
*::after {
  box-sizing: border-box;
}

.main-layout {
  display: flex;
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
  position: relative;
  
  // Mobile: ensure no sidebar space
  @include media-desktop-down {
    .desktop-sidebar {
      display: none !important;
    }
  }
}

// Desktop Sidebar (≥ 1024px only)
.desktop-sidebar {
  // Hide completely on mobile
  @include media-desktop-down {
    display: none !important;
    visibility: hidden !important;
    pointer-events: none !important;
  }
  
  // Show on desktop
  @include media-desktop-up {
    display: flex !important;
    visibility: visible !important;
    pointer-events: auto !important;
  }
}

// Content Wrapper
.content-wrapper {
  flex: 1;
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  transition: margin-left $transition-normal;
  position: relative;
  // NO overflow here - it clips dropdown menus!
  
  // Desktop: has left margin for sidebar
  @include media-desktop-up {
    margin-left: $sidebar-width;
  }
  
  // Mobile: no margin
  @include media-desktop-down {
    margin-left: 0 !important;
  }
}

// Mobile Header (< 1024px only)
.mobile-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: $spacing-2 $spacing-3;
  background: $bg-header;
  border-bottom: 1px solid $gray-200;
  position: sticky;
  top: 0;
  z-index: $z-sticky;
  
  // Important: No overflow to prevent clipping dropdowns
  overflow: visible;

  @include media-desktop-up {
    display: none;
  }
  
  // Ensure dropdowns appear above everything
  .dropdown {
    position: relative; // Changed back to relative for proper positioning
  }
  
  .dropdown-menu {
    z-index: calc(#{$z-sticky} + 10); // Higher than mobile-header
    display: none; // Hidden by default
    position: absolute;
    top: 100%;
    right: 0;
    
    &.show {
      display: block; // Show when active
      animation: fadeInDown 0.2s ease;
    }
  }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Mobile Toggle
.mobile-toggle {
  padding: $spacing-2;
  background: transparent;
  border: none;
    border-radius: $border-radius;
  color: $gray-700;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: $gray-100;
    color: $gray-900;
    }
  }

// Header Actions
.header-actions {
  display: flex;
  align-items: center;
  gap: $spacing-1;
  flex-shrink: 0;
  
  .dropdown {
    display: flex;
    align-items: center;
  }
  
  .btn {
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: transparent;
    padding: $spacing-2;
    border-radius: $border-radius;
    transition: all 0.2s ease;
    
    &:hover {
      background-color: $gray-100;
    }
    
    &:focus {
      outline: none;
      box-shadow: none;
    }
    
    i.bi-chevron-down {
      transition: transform 0.2s ease;
      
      &.rotate-180 {
        transform: rotate(180deg);
      }
    }
  }
  
  .notification-btn {
    padding: $spacing-2;
    
    i {
      font-size: 22px;
      color: $gray-700;
      transition: color 0.2s ease;
    }
    
    &:hover i {
      color: $primary;
    }
  }
}

.avatar {
  width: 32px;
  height: 32px;
  object-fit: cover;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, $primary 0%, $primary-light 100%);
  
  &-sm {
    width: 32px;
    height: 32px;
  }
}

// Notification Badge
.notification-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 10px;
  height: 10px;
  background: $danger;
  border-radius: 50%;
  border: 2px solid $white;
  box-shadow: 0 0 0 1px rgba($danger, 0.2);
  animation: pulse-badge 2s infinite;
}

@keyframes pulse-badge {
  0%, 100% {
    box-shadow: 0 0 0 1px rgba($danger, 0.2);
  }
  50% {
    box-shadow: 0 0 0 4px rgba($danger, 0.2);
  }
}


// Main Content
.main-content {
  flex: 1;
  width: 100%;
  min-width: 0; // Prevent flex item from overflowing
  min-height: calc(100vh - 60px); // Subtract mobile header height
  background: $bg-body;
  overflow-x: hidden;
  // Let page-body handle scroll, not this level
}

.page-body {
  padding: $spacing-4;
  max-width: 100%;
  overflow-x: hidden;

  @include media-breakpoint-down(md) {
    padding: $spacing-3;
  }
  
  @include media-breakpoint-down(sm) {
    padding: $spacing-2;
  }
}

// Dropdown Menu - Base styles
.dropdown-menu {
  border: none;
  box-shadow: $shadow-xl;
  border-radius: $border-radius-lg;
  margin-top: $spacing-3;
  padding: 0;
  
  .dropdown-item {
    padding: $spacing-3 $spacing-4;
    transition: all 0.2s ease;
    font-size: $font-size-sm;
    
    &:hover {
      background-color: $gray-50;
    }
    
    &:active {
      background-color: $gray-100;
    }
  }
  
  .dropdown-header {
    background-color: $gray-50;
    font-weight: $font-weight-semibold;
    color: $gray-800;
    border-bottom: 1px solid $gray-200;
    
    // Desktop
    padding: $spacing-5;
    font-size: $font-size-lg;
    
    // Tablet and below
    @media (max-width: 1023px) {
      padding: $spacing-4;
      font-size: $font-size-base;
    }
    
    // Mobile
    @media (max-width: 767px) {
      padding: $spacing-3;
      font-size: $font-size-sm;
    }
    
    .badge {
      padding: $spacing-1 $spacing-2;
      min-width: 24px;
      
      // Desktop
      font-size: $font-size-xs;
      
      // Mobile
      @media (max-width: 767px) {
        font-size: 10px;
        min-width: 20px;
        padding: 2px 6px;
      }
    }
  }
  
  .dropdown-divider {
    margin: 0;
    border-color: $gray-200;
  }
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

// Print styles
@media print {
  .sidebar,
  .mobile-header,
  .sidebar-overlay,
  .mobile-sidebar-overlay {
    display: none !important;
  }

  .content-wrapper {
    margin-left: 0;
    width: 100%;
  }

  .page-body {
    padding: 0;
  }
}

// ============================================
// MOBILE SIDEBAR OVERLAY (< 1024px only)
// ============================================

.mobile-sidebar-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1040;
  display: flex;
  
  // Hide on desktop (≥ 1024px)
  @include media-desktop-up {
    display: none !important;
  }
}

.mobile-sidebar-wrapper {
  width: $sidebar-width;
  max-width: 85vw;
  height: 100%;
  background: $sidebar-bg;
  display: flex;
  flex-direction: column;
  position: relative;
  transform: translateX(0);
  transition: transform 0.3s ease;
  
  .app-sidebar {
    display: flex !important;
    position: static;
    width: 100%;
    height: 100%;
  }
}

// Slide transition for Vue Transition component
.slide-enter-active {
  transition: opacity 0.3s ease;
  
  .mobile-sidebar-wrapper {
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }
}

.slide-leave-active {
  transition: opacity 0.25s ease;
  
  .mobile-sidebar-wrapper {
    transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }
}

.slide-enter-from {
  opacity: 0;
  
  .mobile-sidebar-wrapper {
    transform: translateX(-100%);
  }
}

.slide-leave-to {
  opacity: 0;
  
  .mobile-sidebar-wrapper {
    transform: translateX(-100%);
  }
}

.slide-enter-to,
.slide-leave-from {
  opacity: 1;
  
  .mobile-sidebar-wrapper {
    transform: translateX(0);
  }
}

// Desktop Sidebar Collapsed State (≥ 1024px only)
.sidebar-collapsed {
  @include media-desktop-up {
    .content-wrapper {
      margin-left: $sidebar-collapsed-width;
    }
  }
  
  @include media-desktop-down {
    .content-wrapper {
      margin-left: 0;
    }
  }
}

// ============================================
// NOTIFICATION DROPDOWN OVERLAY (Shared - Desktop & Mobile)
// ============================================

.notification-dropdown-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  z-index: 1045; // Above sidebar (1040) but below modals (1050)
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 80px;
  animation: notificationFadeIn 0.2s ease;

  @include media-desktop-up {
    justify-content: flex-start;
    padding-left: calc($sidebar-width + 40px);
    padding-top: 100px;
  }

  &.sidebar-collapsed {
    @include media-desktop-up {
      padding-left: calc($sidebar-collapsed-width + 40px);
    }
  }
}

.notification-dropdown-panel {
  background: $white;
  border-radius: 20px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
  max-height: 85vh;
  overflow: hidden;
  animation: slideDown 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  display: flex;
  flex-direction: column;

  // Mobile
  width: calc(100vw - 32px);
  max-width: 400px;

  // Large Desktop (≥ 1400px) - TO NHẤT
  @media (min-width: 1400px) {
    width: 600px !important;
    max-width: 600px !important;
  }

  // Desktop (1024px - 1399px)
  @media (min-width: 1024px) and (max-width: 1399px) {
    width: 520px !important;
    max-width: 520px !important;
  }

  // Tablet (768px - 1023px)
  @media (min-width: 768px) and (max-width: 1023px) {
    width: 450px;
    max-width: 450px;
  }
}

// Header - TO HƠN
.notification-header {
  background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
  color: $white;
  position: relative;

  // Mobile
  padding: 20px 24px;

  // Desktop+
  @media (min-width: 1024px) {
    padding: 28px 32px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    padding: 32px 40px;
  }

  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-right: 48px;
  }

  .close-btn {
    position: absolute;
    background: rgba(255, 255, 255, 0.2);
    border: none;
    color: $white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    z-index: 10;

    // Mobile
    top: 20px;
    right: 20px;
    width: 32px;
    height: 32px;

    // Desktop+
    @media (min-width: 1024px) {
      top: 24px;
      right: 24px;
      width: 44px;
      height: 44px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      top: 28px;
      right: 28px;
      width: 48px;
      height: 48px;
    }

    &:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }

    i {
      // Mobile
      font-size: 14px;

      // Desktop+
      @media (min-width: 1024px) {
        font-size: 20px;
      }

      // Large Desktop
      @media (min-width: 1400px) {
        font-size: 22px;
      }
    }
  }

  h5 {
    color: $white;
    margin: 0;

    // Mobile
    font-size: 18px;

    // Desktop+
    @media (min-width: 1024px) {
      font-size: 26px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      font-size: 30px;
    }
  }

  i.bi-bell-fill {
    color: $white;

    // Mobile
    font-size: 20px;

    // Desktop+
    @media (min-width: 1024px) {
      font-size: 28px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      font-size: 32px;
    }
  }

  .badge {
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.3);

    // Mobile
    font-size: 12px;
    padding: 5px 10px;

    // Desktop+
    @media (min-width: 1024px) {
      font-size: 16px;
      padding: 8px 16px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      font-size: 18px;
      padding: 10px 20px;
    }
  }
}

// Tabs - Responsive TO HƠN
.notification-tabs {
  display: flex;
  gap: 0;
  background: $gray-50;
  border-bottom: 1px solid $gray-200;

  .tab-btn {
    flex: 1;
    background: transparent;
    border: none;
    color: $gray-600;
    font-weight: $font-weight-medium;
    cursor: pointer;
    transition: all 0.2s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;

    // Mobile
    padding: 12px 16px;
    font-size: 13px;
    gap: 6px;

    // Desktop+
    @media (min-width: 1024px) {
      padding: 18px 24px;
      font-size: 17px;
      gap: 10px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      padding: 22px 28px;
      font-size: 19px;
      gap: 12px;
    }

    i {
      // Mobile
      font-size: 10px;

      // Desktop+
      @media (min-width: 1024px) {
        font-size: 15px;
      }

      // Large Desktop
      @media (min-width: 1400px) {
        font-size: 17px;
      }
    }

    &.active {
      color: #0ea5e9;
      background: $white;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: #0ea5e9;
        border-radius: 3px 3px 0 0;
      }
    }

    &:hover:not(.active) {
      background: rgba(0, 0, 0, 0.02);
      color: $gray-800;
    }
  }
}

// Notifications List - TO HƠN
.notification-list {
  flex: 1;
  overflow-y: auto;

  // Mobile
  padding: 8px 0;

  // Desktop+
  @media (min-width: 1024px) {
    padding: 12px 0;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    padding: 16px 0;
  }

  // Custom scrollbar
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: $gray-100;
  }

  &::-webkit-scrollbar-thumb {
    background: $gray-300;
    border-radius: 4px;

    &:hover {
      background: $gray-400;
    }
  }
}

// Notification Item - TO HƠN
.notification-item {
  display: flex;
  cursor: pointer;
  transition: all 0.2s ease;
  border-left: 4px solid transparent;
  position: relative;

  // Mobile
  padding: 14px 16px;
  gap: 12px;

  // Desktop+
  @media (min-width: 1024px) {
    padding: 24px 32px;
    gap: 20px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    padding: 28px 40px;
    gap: 24px;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    height: 1px;
    background: $gray-100;

    // Mobile
    left: 16px;
    right: 16px;

    // Desktop+
    @media (min-width: 1024px) {
      left: 32px;
      right: 32px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      left: 40px;
      right: 40px;
    }
  }

  &:last-child::after {
    display: none;
  }

  &.unread {
    background: rgba(14, 165, 233, 0.06);
    border-left-color: #0ea5e9;

    .notification-title {
      color: $gray-900;
      font-weight: $font-weight-bold;
    }
  }

  &:hover {
    background: $gray-50;
    transform: translateX(3px);
  }
}

// Notification Icon - TO HƠN
.notification-icon {
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  // Mobile
  width: 44px;
  height: 44px;
  font-size: 20px;

  // Desktop+
  @media (min-width: 1024px) {
    width: 64px;
    height: 64px;
    font-size: 30px;
    border-radius: 16px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    width: 72px;
    height: 72px;
    font-size: 34px;
    border-radius: 18px;
  }

  &.success {
    background: rgba($success, 0.12);
    color: $success-dark;
  }

  &.primary {
    background: rgba($primary, 0.12);
    color: $primary-dark;
  }

  &.warning {
    background: rgba($warning, 0.12);
    color: $warning-dark;
  }

  &.info {
    background: rgba($info, 0.12);
    color: $info-dark;
  }
}

.notification-content {
  flex: 1;
  min-width: 0;
}

// Notification Title - TO HƠN
.notification-title {
  font-weight: $font-weight-semibold;
  color: $gray-800;
  line-height: 1.4;

  // Mobile
  font-size: 14px;
  margin: 0 0 4px 0;

  // Desktop+
  @media (min-width: 1024px) {
    font-size: 20px;
    margin: 0 0 8px 0;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    font-size: 22px;
    margin: 0 0 10px 0;
  }
}

// Notification Text - TO HƠN
.notification-text {
  color: $gray-600;
  line-height: 1.6;

  // Mobile
  font-size: 13px;
  margin: 0 0 6px 0;

  // Desktop+
  @media (min-width: 1024px) {
    font-size: 16px;
    margin: 0 0 10px 0;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    font-size: 18px;
    margin: 0 0 12px 0;
  }
}

// Notification Time - TO HƠN
.notification-time {
  display: inline-flex;
  align-items: center;
  color: $gray-500;

  // Mobile
  gap: 4px;
  font-size: 12px;

  // Desktop+
  @media (min-width: 1024px) {
    gap: 8px;
    font-size: 15px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    gap: 10px;
    font-size: 16px;
  }

  i {
    // Mobile
    font-size: 11px;

    // Desktop+
    @media (min-width: 1024px) {
      font-size: 14px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      font-size: 15px;
    }
  }
}

// Footer - TO HƠN
.notification-footer {
  border-top: 1px solid $gray-200;
  background: $gray-50;

  // Mobile
  padding: 14px 16px;

  // Desktop+
  @media (min-width: 1024px) {
    padding: 24px 32px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    padding: 28px 40px;
  }
}

// View All Button - TO HƠN
.view-all-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0ea5e9;
  text-decoration: none;
  font-weight: $font-weight-semibold;
  transition: all 0.2s ease;

  // Mobile
  gap: 6px;
  font-size: 13px;
  padding: 10px 14px;
  border-radius: 8px;

  // Desktop+
  @media (min-width: 1024px) {
    gap: 12px;
    font-size: 18px;
    padding: 16px 28px;
    border-radius: 12px;
  }

  // Large Desktop
  @media (min-width: 1400px) {
    gap: 14px;
    font-size: 20px;
    padding: 18px 32px;
    border-radius: 14px;
  }

  &:hover {
    background: #0ea5e9;
    color: $white;
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(14, 165, 233, 0.4);
  }

  i {
    transition: transform 0.2s ease;

    // Mobile
    font-size: 12px;

    // Desktop+
    @media (min-width: 1024px) {
      font-size: 16px;
    }

    // Large Desktop
    @media (min-width: 1400px) {
      font-size: 18px;
    }
  }

  &:hover i {
    transform: translateX(5px);
  }
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes notificationFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
</style>

