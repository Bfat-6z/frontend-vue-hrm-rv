<template>
  <div class="leave-overview">
    <!-- Stats Cards Grid -->
    <div class="leave-overview__stats-grid">
      <LeaveStatsCard
        v-for="(balance, index) in balanceCards"
        :key="balance.type"
        :icon="balance.icon"
        :label="balance.label"
        :value="balance.available"
        :unit="'ngày'"
        :subtext="`${balance.used} ngày đã sử dụng`"
        :color-theme="balance.colorTheme"
        :used="balance.used"
        :total="balance.total"
        :show-progress="true"
        class="leave-overview__stat-card"
        :style="{ animationDelay: `${index * 80}ms` }"
      />
    </div>

    <!-- Quick Actions & Recent Activity -->
    <div class="leave-overview__sections">
      <!-- Quick Actions -->
      <div class="leave-overview__section leave-overview__section--actions">
        <div class="leave-overview__section-header">
          <h4 class="leave-overview__section-title">
            <i class="bi bi-lightning"></i>
            Thao tác nhanh
          </h4>
        </div>
        <div class="leave-overview__actions">
          <button
            v-for="action in quickActions"
            :key="action.id"
            class="leave-overview__action-btn"
            :class="`leave-overview__action-btn--${action.theme}`"
            @click="$emit('action', action.id)"
          >
            <i :class="['bi', action.icon]"></i>
            <span>{{ action.label }}</span>
          </button>
        </div>
      </div>

      <!-- Recent Requests Summary -->
      <div class="leave-overview__section leave-overview__section--recent">
        <div class="leave-overview__section-header">
          <h4 class="leave-overview__section-title">
            <i class="bi bi-clock-history"></i>
            Yêu cầu gần đây
          </h4>
          <button class="leave-overview__view-all" @click="$emit('viewAll')">
            Xem tất cả
            <i class="bi bi-arrow-right"></i>
          </button>
        </div>

        <div v-if="recentRequests.length > 0" class="leave-overview__recent-list">
          <div
            v-for="request in recentRequests"
            :key="request.id"
            class="leave-overview__recent-item"
          >
            <div class="leave-overview__recent-avatar">
              {{ getInitials(request.employee_name) }}
            </div>
            <div class="leave-overview__recent-content">
              <div class="leave-overview__recent-name">{{ request.employee_name }}</div>
              <div class="leave-overview__recent-details">
                <span :class="['leave-overview__recent-type', `type-${request.leave_type}`]">
                  {{ getLeaveTypeLabel(request.leave_type) }}
                </span>
                <span class="leave-overview__recent-date">
                  {{ formatDate(request.start_date) }}
                </span>
              </div>
            </div>
            <div class="leave-overview__recent-status">
              <span :class="['status-badge', `status-${request.status}`]">
                {{ getStatusLabel(request.status) }}
              </span>
            </div>
          </div>
        </div>

        <div v-else class="leave-overview__empty">
          <i class="bi bi-inbox"></i>
          <p>Chưa có yêu cầu nào</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LeaveStatsCard from './LeaveStatsCard.vue';
import type { LeaveRequest, LeaveBalance } from '@/types/leave';

interface Props {
  balanceCards: LeaveBalance[];
  requests: LeaveRequest[];
}

const props = defineProps<Props>();

defineEmits<{
  action: [actionId: string];
  viewAll: [];
}>();

const recentRequests = computed(() => {
  return [...props.requests]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);
});

const quickActions = [
  { id: 'create', label: 'Tạo yêu cầu', icon: 'bi-plus-circle', theme: 'primary' },
  { id: 'calendar', label: 'Xem lịch', icon: 'bi-calendar3', theme: 'info' },
  { id: 'history', label: 'Lịch sử', icon: 'bi-clock-history', theme: 'secondary' }
];

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit'
  });
}

function getLeaveTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    annual: 'Nghỉ phép năm',
    sick: 'Nghỉ ốm',
    personal: 'Nghỉ cá nhân',
    wfh: 'Làm việc từ xa',
    unpaid: 'Nghỉ không lương',
    other: 'Khác'
  };
  return labels[type] || type;
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối',
    cancelled: 'Đã hủy'
  };
  return labels[status] || status;
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-overview {
  animation: fade-in 0.4s ease;

  &__stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-4;
    margin-bottom: $spacing-6;

    @include media-breakpoint-down(lg) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include media-breakpoint-down(sm) {
      grid-template-columns: 1fr;
    }
  }

  &__stat-card {
    animation: slide-up 0.4s ease forwards;
    opacity: 0;
  }

  &__sections {
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    gap: $spacing-5;

    @include media-breakpoint-down(lg) {
      grid-template-columns: 1fr;
    }
  }

  &__section {
    @include card-base;
    padding: 0;
    overflow: hidden;
  }

  &__section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $spacing-4 $spacing-5;
    border-bottom: 1px solid $border-color;
    background: $gray-50;
  }

  &__section-title {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-base;
    font-weight: 600;
    color: $gray-800;
    margin: 0;

    i {
      font-size: 18px;
      color: $primary;
    }
  }

  &__view-all {
    display: flex;
    align-items: center;
    gap: $spacing-1;
    font-size: $font-size-sm;
    color: $primary;
    font-weight: 500;
    background: none;
    border: none;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      color: $primary-hover;
      gap: $spacing-2;
    }

    i {
      font-size: 12px;
    }
  }

  &__actions {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: $spacing-3;
    padding: $spacing-5;

    @include media-breakpoint-down(sm) {
      grid-template-columns: 1fr;
    }
  }

  &__action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-2;
    padding: $spacing-4;
    border: 1px solid $border-color;
    border-radius: $border-radius-lg;
    background: $white;
    cursor: pointer;
    transition: all $transition-fast;

    i {
      font-size: 24px;
    }

    span {
      font-size: $font-size-sm;
      font-weight: 500;
      color: $gray-700;
    }

    &--primary {
      i { color: $primary; }
      &:hover { border-color: $primary; background: rgba($primary, 0.05); }
    }

    &--info {
      i { color: $info; }
      &:hover { border-color: $info; background: rgba($info, 0.05); }
    }

    &--secondary {
      i { color: $secondary; }
      &:hover { border-color: $secondary; background: rgba($secondary, 0.05); }
    }
  }

  &__recent-list {
    padding: $spacing-2;
  }

  &__recent-item {
    display: flex;
    align-items: center;
    gap: $spacing-3;
    padding: $spacing-3;
    border-radius: $border-radius;
    transition: all $transition-fast;

    &:hover {
      background: $gray-50;
    }
  }

  &__recent-avatar {
    width: 40px;
    height: 40px;
    border-radius: $border-radius;
    background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: $font-size-sm;
    font-weight: 600;
    flex-shrink: 0;
  }

  &__recent-content {
    flex: 1;
    min-width: 0;
  }

  &__recent-name {
    font-size: $font-size-sm;
    font-weight: 500;
    color: $gray-800;
    margin-bottom: 2px;
  }

  &__recent-details {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-xs;
  }

  &__recent-type {
    padding: 2px 8px;
    border-radius: 4px;
    font-weight: 500;

    &.type-annual {
      background: rgba($primary, 0.12);
      color: $primary;
    }

    &.type-sick {
      background: rgba($danger, 0.12);
      color: $danger;
    }

    &.type-personal {
      background: rgba($success, 0.12);
      color: $success;
    }

    &.type-wfh {
      background: rgba($warning, 0.12);
      color: darken($warning, 10%);
    }
  }

  &__recent-date {
    color: $gray-500;
  }

  &__recent-status {
    flex-shrink: 0;
  }

  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: $spacing-12 $spacing-6;
    color: $gray-400;

    i {
      font-size: 3rem;
      margin-bottom: $spacing-3;
    }

    p {
      font-size: $font-size-sm;
      color: $gray-500;
      margin: 0;
    }
  }
}

.status-badge {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 500;

  &.status-pending {
    background: rgba($warning, 0.12);
    color: darken($warning, 10%);
  }

  &.status-approved {
    background: rgba($success, 0.12);
    color: $success;
  }

  &.status-rejected {
    background: rgba($danger, 0.12);
    color: $danger;
  }

  &.status-cancelled {
    background: rgba($gray-400, 0.2);
    color: $gray-600;
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
