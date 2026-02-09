<template>
  <div class="sidebar-user">
    <div class="sidebar-user__avatar">
      {{ userInitials }}
    </div>
    <div class="sidebar-user__info">
      <div class="sidebar-user__name">{{ userFullName }}</div>
      <div class="sidebar-user__role">{{ userRole }}</div>
    </div>
    <div class="sidebar-user__actions">
      <button
        class="sidebar-user__action"
        :class="{ 'sidebar-user__action--notification': hasNotifications }"
        title="Thông báo"
        @click.stop="$emit('notifications')"
      >
        <i class="bi bi-bell"></i>
        <span v-if="hasNotifications" class="sidebar-user__badge"></span>
      </button>
      <button
        class="sidebar-user__action sidebar-user__action--logout"
        title="Đăng xuất"
        @click.stop="$emit('logout')"
      >
        <i class="bi bi-box-arrow-right"></i>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ROLE_NAMES } from '../sidebar.config';

interface Props {
  userFullName: string;
  userRole: string;
  hasNotifications?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  hasNotifications: false,
});

defineEmits<{
  (e: 'notifications'): void;
  (e: 'logout'): void;
}>();

const userInitials = computed(() => {
  const name = props.userFullName || 'User';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
});

const displayRole = computed(() => {
  return ROLE_NAMES[props.userRole] || props.userRole || 'Nhân viên';
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: $sidebar-footer-bg;
  border-radius: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);

  &__avatar {
    @include sidebar-user-avatar;
    width: 40px;
    height: 40px;
    border-radius: 10px;
    font-size: 14px;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__name {
    font-size: 14px;
    font-weight: 600;
    color: white;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__role {
    font-size: 11px;
    color: $sidebar-inactive-color;
  }

  &__actions {
    display: flex;
    gap: 4px;
  }

  &__action {
    position: relative;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.06);
    border: none;
    color: $sidebar-inactive-color;
    cursor: pointer;
    transition: all 0.2s ease;

    i {
      font-size: 16px;
    }

    &:hover {
      background: rgba(255, 255, 255, 0.12);
      color: $sidebar-hover-color;
    }

    &--notification {
      &:hover {
        color: #3b82f6;
      }
    }

    &--logout {
      &:hover {
        background: rgba(239, 68, 68, 0.15);
        color: #ef4444;
      }
    }
  }

  &__badge {
    position: absolute;
    top: 6px;
    right: 6px;
    width: 8px;
    height: 8px;
    background: #ef4444;
    border-radius: 50%;
    border: 2px solid $sidebar-bg;
  }
}
</style>
