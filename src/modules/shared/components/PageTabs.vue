/**
 * @file PageTabs.vue
 * @description Standardized tab navigation component with consistent animations
 * Used across all modules for internal tab navigation
 */

<template>
  <div class="page-tabs">
    <nav class="page-tabs__nav" role="tablist">
      <button
        v-for="(tab, index) in tabs"
        :key="tab.id"
        :id="`tab-${tab.id}`"
        class="page-tabs__tab"
        :class="{
          'page-tabs__tab--active': activeTab === tab.id,
          'page-tabs__tab--disabled': tab.disabled,
          'page-tabs__tab--has-badge': tab.badge && tab.badge > 0
        }"
        :disabled="tab.disabled"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
        role="tab"
        @click="handleTabClick(tab.id, tab.disabled)"
      >
        <span class="page-tabs__tab-icon">
          <i v-if="tab.icon" :class="['bi', tab.icon]"></i>
        </span>
        <span class="page-tabs__tab-label">{{ tab.label }}</span>
        <span v-if="tab.badge && tab.badge > 0" class="page-tabs__tab-badge">
          {{ tab.badge > 99 ? '99+' : tab.badge }}
        </span>
        <span class="page-tabs__tab-indicator"></span>
      </button>
    </nav>
  </div>
</template>

<script setup lang="ts">
export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  badge?: number;
  disabled?: boolean;
}

interface Props {
  tabs: TabItem[];
  activeTab: string;
}

defineProps<Props>();

const emit = defineEmits<{
  'update:activeTab': [tabId: string];
  'tabChange': [tabId: string];
}>();

function handleTabClick(tabId: string, disabled?: boolean) {
  if (disabled) return;

  emit('update:activeTab', tabId);
  emit('tabChange', tabId);
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.page-tabs {
  width: 100%;
  margin-bottom: $spacing-6;

  &__nav {
    display: flex;
    gap: 0;
    border-bottom: 1px solid $border-color;
    overflow-x: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  &__tab {
    position: relative;
    display: flex;
    align-items: center;
    gap: $spacing-2;
    padding: $spacing-3 $spacing-5;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    color: $gray-500;
    font-size: $font-size-sm;
    font-weight: 500;
    cursor: pointer;
    transition: all $transition-fast;
    white-space: nowrap;
    user-select: none;

    &:hover:not(:disabled) {
      color: $gray-700;
      background: $gray-50;

      .page-tabs__tab-icon {
        color: $gray-600;
        transform: scale(1.05);
      }
    }

    &:focus-visible {
      outline: 2px solid $primary;
      outline-offset: -2px;
      border-radius: 4px;
    }

    &--active {
      color: $primary;

      .page-tabs__tab-icon {
        color: $primary;
      }

      .page-tabs__tab-indicator {
        position: absolute;
        bottom: -2px;
        left: 0;
        right: 0;
        height: 2px;
        background: $primary;
        animation: tabIndicator 0.3s ease forwards;
      }
    }

    &--disabled {
      cursor: not-allowed;
      opacity: 0.5;

      &:hover {
        background: transparent;
      }
    }

    &--has-badge {
      .page-tabs__tab-badge {
        animation: pulse 2s infinite;
      }
    }
  }

  &__tab-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    transition: all $transition-fast;

    i {
      font-size: 16px;
    }
  }

  &__tab-label {
    position: relative;
    z-index: 1;
  }

  &__tab-badge {
    position: relative;
    z-index: 2;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    font-size: 11px;
    font-weight: 600;
    color: white;
    background: $danger;
    border-radius: 10px;
    margin-left: $spacing-1;
  }

  &__tab-indicator {
    display: none;
  }

  @include media-breakpoint-down(sm) {
    &__tab {
      padding: $spacing-2 $spacing-4;
      font-size: $font-size-xs;

      &-icon i {
        font-size: 14px;
      }
    }

    &__tab-badge {
      min-width: 18px;
      height: 18px;
      padding: 0 4px;
      font-size: 10px;
    }
  }
}

@keyframes tabIndicator {
  from {
    transform: scaleX(0);
    transform-origin: left;
  }
  to {
    transform: scaleX(1);
    transform-origin: left;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.7;
  }
}
</style>
