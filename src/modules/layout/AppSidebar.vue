/**
 * @file AppSidebar.vue
 * @description Modern sidebar navigation component for HRM System
 * @author Senior Frontend Engineer
 * @created 2024
 */

<template>
  <div class="sidebar-wrapper">
    <!-- Sidebar -->
    <aside class="app-sidebar" :class="{ 'is-open': isOpen }">
      <!-- Header -->
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <div class="logo-icon">
            <i class="bi bi-grid-1x2"></i>
          </div>
          <span class="logo-text">HRM Pro</span>
        </div>

        <!-- Collapse Toggle Button -->
        <button
          class="collapse-btn"
          @click="toggleCollapse"
          :title="isOpen ? 'Thu gọn' : 'Mở rộng'"
        >
          <i :class="isOpen ? 'bi bi-chevron-left' : 'bi bi-chevron-right'"></i>
        </button>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav">
        <!-- Groups with children -->
        <template v-for="group in menuGroups" :key="group.id">
          <SidebarGroup
            v-if="group.children && group.children.length > 0"
            :group="group"
            :default-expanded="defaultExpandedGroups.includes(group.id)"
            @expand="handleGroupExpand"
            @collapse="handleGroupCollapse"
          />
        </template>

        <!-- Direct links (items without children) -->
        <template v-for="item in menuItems" :key="item.id">
          <SidebarItem
            v-if="!item.children || item.children.length === 0"
            :item="item"
            :is-active="isActiveRoute(item.route)"
          />
        </template>
      </nav>

      <!-- Footer -->
      <div class="sidebar-footer">
        <SidebarUser
          :user-full-name="userFullName"
          :user-role="userRole"
          :has-notifications="hasNotifications"
          @notifications="handleNotifications"
          @logout="handleLogout"
        />
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
/**
 * AppSidebar.vue - Refactored with data-driven architecture
 */

import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth';
import { SIDEBAR_CONFIG, getActiveGroupId } from '../sidebar/components';

// Components
import SidebarItem from '../sidebar/components/SidebarItem.vue';
import SidebarGroup from '../sidebar/components/SidebarGroup.vue';
import SidebarUser from '../sidebar/components/SidebarUser.vue';

// Props & Emits
interface Props {
  isOpen?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isOpen: true,
});

const emit = defineEmits<{
  (e: 'update:isOpen', value: boolean): void;
  (e: 'close'): void;
  (e: 'openNotifications'): void;
}>();

// Composables
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// State
const isMobile = ref(false);
const hasNotifications = ref(true);
const expandedGroups = ref<string[]>([]);

// Get menu groups (items with children) and direct items
const menuGroups = computed(() => {
  return SIDEBAR_CONFIG.filter(item => item.children && item.children.length > 0);
});

const menuItems = computed(() => {
  return SIDEBAR_CONFIG.filter(item => !item.children || item.children.length === 0);
});

// Default expanded groups based on current route
const defaultExpandedGroups = computed(() => {
  const activeGroup = getActiveGroupId(route.path);
  if (activeGroup) {
    return [activeGroup];
  }
  return ['attendance']; // Default expanded
});

// User info
const userFullName = computed(() => authStore.userFullName || 'User');

const userRole = computed(() => {
  const role = authStore.userRole || '';
  const roleNames: Record<string, string> = {
    admin: 'Quản trị viên',
    hr_manager: 'Quản lý HR',
    manager: 'Trưởng nhóm',
    employee: 'Nhân viên',
    finance: 'Tài chính',
  };
  return roleNames[role] || 'Nhân viên';
});

// Mobile detection
const checkMobile = (): void => {
  isMobile.value = window.innerWidth < 1024;
};

// Active route checker
const isActiveRoute = (path?: string): boolean => {
  if (!path) return false;
  return route.path === path;
};

// Group expand/collapse handlers
function handleGroupExpand(groupId: string) {
  if (!expandedGroups.value.includes(groupId)) {
    expandedGroups.value.push(groupId);
  }
}

function handleGroupCollapse(groupId: string) {
  const index = expandedGroups.value.indexOf(groupId);
  if (index > -1) {
    expandedGroups.value.splice(index, 1);
  }
}

// UI handlers
function toggleCollapse(): void {
  emit('update:isOpen', !props.isOpen);
}

function closeSidebar(): void {
  emit('close');
}

function handleNotifications(): void {
  emit('openNotifications');
}

async function handleLogout(): Promise<void> {
  await authStore.logout();
  router.push('/login');
}

// Lifecycle
onMounted(() => {
  checkMobile();
  window.addEventListener('resize', checkMobile);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile);
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/mixins';

// ═══════════════════════════════════════════════════════════════
// SIDEBAR BASE
// ═══════════════════════════════════════════════════════════════

.app-sidebar {
  @include sidebar-base;
  transition: width $transition-normal, transform $transition-normal;
  overflow: visible;

  // Collapsed state (when isOpen = false) - ONLY on desktop (≥ 1024px)
  &:not(.is-open) {
    @include media-desktop-up {
      width: $sidebar-collapsed-width;

      .sidebar-header {
        padding: $spacing-3;
        justify-content: center;
      }

      .sidebar-logo {
        .logo-text {
          display: none;
        }
      }

      .collapse-btn {
        right: -10px;

        i::before {
          content: "\f285"; // bi-chevron-right
        }
      }

      .sidebar-footer {
        padding: $spacing-3;
        align-items: center;
        gap: 8px;
      }

      // Collapsed mode - sidebar items
      .sidebar-nav .sidebar-item {
        padding: $spacing-3;
        justify-content: center;
      }

      .sidebar-nav .sidebar-item i {
        margin-right: 0;
        font-size: $font-size-lg;
      }

      .sidebar-nav .sidebar-item .sidebar-item__label {
        display: none;
      }

      // Collapsed mode - hide expand icons
      .sidebar-nav .sidebar-group .sidebar-item--parent .sidebar-item__expand {
        display: none;
      }

      // Collapsed mode - hide children
      .sidebar-nav .sidebar-group__children {
        display: none;
      }

      // Collapsed mode - sidebar user
      .sidebar-footer .sidebar-user {
        flex-direction: column;
        gap: 0;
        padding: $spacing-3;
      }

      .sidebar-footer .sidebar-user__avatar {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        font-size: $font-size-sm;
      }

      .sidebar-footer .sidebar-user__info {
        display: none;
      }

      .sidebar-footer .sidebar-user__actions {
        flex-direction: column;
        width: 100%;
        gap: 4px;
      }

      .sidebar-footer .sidebar-user__action {
        height: 40px;
        border-radius: 8px;
      }

      .sidebar-footer .sidebar-user__action i {
        font-size: 17px;
      }

      .sidebar-footer .sidebar-user__badge {
        top: 8px;
        right: calc(50% - 11px);
        width: 6px;
        height: 6px;
      }
    }
  }
}

// ═══════════════════════════════════════════════════════════════
// HEADER
// ═══════════════════════════════════════════════════════════════

.sidebar-header {
  position: relative;
  @include sidebar-header;
}

// ═══════════════════════════════════════════════════════════════
// LOGO
// ═══════════════════════════════════════════════════════════════

.sidebar-logo {
  @include sidebar-logo;
}

.logo-icon {
  @include sidebar-logo-icon;
}

.logo-text {
  @include sidebar-logo-text;
}

.collapse-btn {
  position: absolute;
  right: -10px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: $sidebar-bg;
  border: 2px solid rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.9);
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  z-index: 100;

  &:hover {
    background: lighten($sidebar-bg, 10%);
    border-color: rgba(255, 255, 255, 0.4);
    box-shadow: 0 3px 12px rgba(0, 0, 0, 0.4);
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }

  // Mobile: hide the button (< 1024px)
  @include media-desktop-down {
    display: none;
  }

  i {
    font-size: 14px;
    line-height: 1;
  }
}

// ═══════════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════════

.sidebar-nav {
  @include sidebar-nav;
}

// ═══════════════════════════════════════════════════════════════
// FOOTER
// ═══════════════════════════════════════════════════════════════

.sidebar-footer {
  padding: $sidebar-footer-padding;
  background: transparent;
  flex-shrink: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

// ═══════════════════════════════════════════════════════════════
// RESPONSIVE (Mobile/Tablet < 1024px)
// ═══════════════════════════════════════════════════════════════

@include media-desktop-down {
  .sidebar-header {
    padding: 16px;
  }

  .logo-text {
    font-size: 16px;
  }

  .sidebar-footer {
    padding: 12px 16px;
  }
}
</style>
