<template>
    <router-link
      v-if="item.route"
      :to="item.route"
      class="sidebar-item"
      :class="{
        'sidebar-item--active': isActive,
        'sidebar-item--child': isChild,
      }"
    >
      <i :class="['sidebar-item__icon', 'bi', item.icon]"></i>
      <span class="sidebar-item__label">{{ item.label }}</span>
      <span
        v-if="item.badge && Number(item.badge) > 0"
        class="sidebar-item__badge"
      >
        {{ formatBadge(item.badge) }}
      </span>
      <span v-if="isChild && isActive" class="sidebar-item__active-indicator"></span>
    </router-link>

  <div
    v-else
    class="sidebar-item sidebar-item--parent"
    :class="{ 'sidebar-item--active': isActive }"
    @click="handleClick"
  >
    <i :class="['sidebar-item__icon', 'bi', item.icon]"></i>
    <span class="sidebar-item__label">{{ item.label }}</span>
    <i
      class="sidebar-item__expand bi bi-chevron-down"
      :class="{ 'sidebar-item__expand--rotated': isExpanded }"
    ></i>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { SidebarItem as SidebarItemType } from '../sidebar.config';

interface Props {
  item: SidebarItemType;
  isActive?: boolean;
  isExpanded?: boolean;
  isChild?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isActive: false,
  isExpanded: false,
  isChild: false,
});

const emit = defineEmits<{
  (e: 'toggle'): void;
}>();

const route = useRoute();

const isActive = computed(() => {
  if (props.isActive) return true;
  if (props.item.route) {
    return route.path === props.item.route;
  }
  return false;
});

function handleClick() {
  if (props.item.children) {
    emit('toggle');
  }
}

function formatBadge(badge: number | string): string {
  const num = Number(badge);
  if (num > 99) return '99+';
  return String(num);
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.sidebar-item {
  @include sidebar-nav-item;

  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 4px;
  border-radius: 12px;
  color: $sidebar-inactive-color;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;

  &__icon {
    font-size: 18px;
    width: 22px;
    flex-shrink: 0;
    transition: transform 0.2s ease;
  }

  &__label {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    flex: 1;
  }

  &__badge {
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
  }

  &__expand {
    font-size: 12px;
    transition: transform 0.25s ease;

    &--rotated {
      transform: rotate(180deg);
    }
  }

  &__active-indicator {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 3px;
    height: 24px;
    background: $sidebar-active-bg;
    border-radius: 0 2px 2px 0;
  }

  &:hover {
    background: $sidebar-hover-bg;
    color: $sidebar-hover-color;

    .sidebar-item__icon {
      transform: scale(1.05);
    }
  }

  &--active {
    background: $sidebar-active-bg;
    color: $sidebar-active-color;
    font-weight: 600;

    .sidebar-item__icon {
      color: $sidebar-active-color;
    }

    &:hover {
      background: darken($sidebar-active-bg, 5%);
      transform: translateX(2px);
    }
  }

  &--child {
    padding-left: 52px;
    font-size: $font-size-sm;

    .sidebar-item__icon {
      font-size: 14px;
      width: 20px;
    }
  }

  &--parent {
    position: relative;

    .sidebar-item__label {
      flex: 1;
    }
  }
}
</style>
