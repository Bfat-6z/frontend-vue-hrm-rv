<template>
  <div class="leave-tabs">
    <div class="leave-tabs__nav" role="tablist">
      <button
        v-for="(tab, index) in tabs"
        :key="tab.id"
        :id="`tab-${tab.id}`"
        class="leave-tabs__tab"
        :class="{
          'leave-tabs__tab--active': activeTab === tab.id,
          'leave-tabs__tab--disabled': tab.adminOnly && !isAdmin,
          'leave-tabs__tab--has-badge': pendingCount && pendingCount > 0 && tab.id === 'approval'
        }"
        :disabled="tab.adminOnly && !isAdmin"
        :aria-selected="activeTab === tab.id"
        :aria-controls="`panel-${tab.id}`"
        role="tab"
        @click="handleTabClick(tab.id, tab.adminOnly)"
      >
        <span class="leave-tabs__tab-icon">
          <i :class="['bi', tab.icon]"></i>
        </span>
        <span class="leave-tabs__tab-label">{{ tab.label }}</span>
        <span v-if="pendingCount && pendingCount > 0 && tab.id === 'approval'" class="leave-tabs__tab-badge">
          {{ pendingCount > 99 ? '99+' : pendingCount }}
        </span>
        <span class="leave-tabs__tab-indicator"></span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface LeaveTab {
  id: string;
  label: string;
  icon: string;
  adminOnly?: boolean;
}

interface Props {
  tabs: LeaveTab[];
  activeTab: string;
  isAdmin?: boolean;
  pendingCount?: number;
}

defineProps<Props>();

const emit = defineEmits<{
  'update:activeTab': [tabId: string];
  tabChange: [tabId: string];
}>();

function handleTabClick(tabId: string, adminOnly?: boolean) {
  if (adminOnly) return;

  emit('update:activeTab', tabId);
  emit('tabChange', tabId);
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-tabs {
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

      .leave-tabs__tab-icon {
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

      .leave-tabs__tab-icon {
        color: $primary;
      }

      .leave-tabs__tab-indicator {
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
      .leave-tabs__tab-badge {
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
