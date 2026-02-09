/**
 * @file LeaveOverviewTab.vue
 * @description Tab 1: Tổng quan (Overview) - Dashboard with leave balance cards and CTA
 */

<template>
  <div class="leave-overview-tab">
    <!-- Header with CTA -->
    <div class="leave-overview-tab__header">
      <div class="leave-overview-tab__header-content">
        <h2 class="leave-overview-tab__title">
          <i class="bi bi-speedometer2"></i>
          Tổng quan nghỉ phép
        </h2>
        <p class="leave-overview-tab__subtitle">Xem nhanh số ngày phép và tạo yêu cầu mới</p>
      </div>
      <button class="leave-overview-tab__cta-btn" @click="handleCreateRequest">
        <i class="bi bi-plus-lg"></i>
        Tạo yêu cầu nghỉ
      </button>
    </div>

    <!-- Balance Cards Grid -->
    <div class="leave-overview-tab__cards">
      <LeaveStatsCard
        v-for="(balance, index) in balanceCards"
        :key="balance.type"
        :icon="balance.icon"
        :label="balance.label"
        :value="balance.available"
        :unit="'ngày'"
        :subtext="`${balance.used} ngày đã sử dụng / ${balance.total} ngày`"
        :color-theme="balance.colorTheme"
        :used="balance.used"
        :total="balance.total"
        :show-progress="true"
        class="leave-overview-tab__stat-card"
        :style="{ animationDelay: `${index * 80}ms` }"
      />
    </div>

    <!-- Summary Stats Row -->
    <div class="leave-overview-tab__summary">
      <div class="leave-overview-tab__summary-card leave-overview-tab__summary-card--used">
        <div class="leave-overview-tab__summary-icon">
          <i class="bi bi-calendar-x"></i>
        </div>
        <div class="leave-overview-tab__summary-content">
          <span class="leave-overview-tab__summary-value">{{ totalUsedDays }}</span>
          <span class="leave-overview-tab__summary-label">Tổng ngày đã nghỉ</span>
        </div>
      </div>
      <div class="leave-overview-tab__summary-card leave-overview-tab__summary-card--remaining">
        <div class="leave-overview-tab__summary-icon">
          <i class="bi bi-calendar-check"></i>
        </div>
        <div class="leave-overview-tab__summary-content">
          <span class="leave-overview-tab__summary-value">{{ totalRemainingDays }}</span>
          <span class="leave-overview-tab__summary-label">Tổng ngày còn lại</span>
        </div>
      </div>
      <div class="leave-overview-tab__summary-card leave-overview-tab__summary-card--pending">
        <div class="leave-overview-tab__summary-icon">
          <i class="bi bi-clock"></i>
        </div>
        <div class="leave-overview-tab__summary-content">
          <span class="leave-overview-tab__summary-value">{{ pendingDays }}</span>
          <span class="leave-overview-tab__summary-label">Ngày chờ duyệt</span>
        </div>
      </div>
      <div class="leave-overview-tab__summary-card leave-overview-tab__summary-card--approved">
        <div class="leave-overview-tab__summary-icon">
          <i class="bi bi-check-circle"></i>
        </div>
        <div class="leave-overview-tab__summary-content">
          <span class="leave-overview-tab__summary-value">{{ approvedDays }}</span>
          <span class="leave-overview-tab__summary-label">Ngày đã duyệt</span>
        </div>
      </div>
    </div>

    <!-- Recent Activity Preview -->
    <div class="leave-overview-tab__recent">
      <div class="leave-overview-tab__recent-header">
        <h3>
          <i class="bi bi-clock-history"></i>
          Yêu cầu gần đây
        </h3>
        <button class="leave-overview-tab__view-all-btn" @click="$emit('view-all')">
          Xem tất cả
          <i class="bi bi-arrow-right"></i>
        </button>
      </div>
      <div class="leave-overview-tab__recent-list">
        <div
          v-for="(request, index) in recentRequests"
          :key="request.id"
          class="leave-overview-tab__recent-item"
          :style="{ animationDelay: `${0.3 + index * 0.05}s` }"
        >
          <div class="leave-overview-tab__recent-avatar" :style="{ background: getAvatarBg(request.employee_name) }">
            {{ getInitials(request.employee_name) }}
          </div>
          <div class="leave-overview-tab__recent-content">
            <div class="leave-overview-tab__recent-info">
              <span class="leave-overview-tab__recent-name">{{ request.employee_name }}</span>
              <span class="leave-overview-tab__recent-type">{{ getLeaveTypeLabel(request.leave_type) }}</span>
            </div>
            <div class="leave-overview-tab__recent-meta">
              <span class="leave-overview-tab__recent-dates">
                {{ formatDate(request.start_date) }} - {{ formatDate(request.end_date) }}
              </span>
              <span :class="['leave-overview-tab__recent-status', `status-${request.status}`]">
                {{ getStatusLabel(request.status) }}
              </span>
            </div>
          </div>
        </div>
        <div v-if="recentRequests.length === 0" class="leave-overview-tab__recent-empty">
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
import type { LeaveBalance, LeaveRequest } from '@/types/leave';

interface Props {
  balanceCards?: LeaveBalance[];
  requests?: LeaveRequest[];
}

const props = withDefaults(defineProps<Props>(), {
  balanceCards: () => [],
  requests: () => []
});

const emit = defineEmits<{
  'create-request': [];
  'view-all': [];
}>();

// Computed
const totalUsedDays = computed(() => {
  if (!props.balanceCards.length) return 0;
  return props.balanceCards.reduce((sum, card) => sum + card.used, 0);
});

const totalRemainingDays = computed(() => {
  if (!props.balanceCards.length) return 0;
  return props.balanceCards.reduce((sum, card) => sum + card.available, 0);
});

const pendingDays = computed(() => {
  return props.requests
    .filter(r => r.status === 'pending')
    .reduce((sum, r) => sum + r.days_count, 0);
});

const approvedDays = computed(() => {
  return props.requests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + r.days_count, 0);
});

const recentRequests = computed(() => {
  return [...props.requests]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5);
});

// Methods
function handleCreateRequest() {
  emit('create-request');
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

function getAvatarBg(name: string): string {
  const colors = [
    'rgba(14, 165, 233, 0.1)',
    'rgba(34, 197, 94, 0.1)',
    'rgba(245, 158, 11, 0.1)',
    'rgba(139, 92, 246, 0.1)',
    'rgba(236, 72, 153, 0.1)',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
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

.leave-overview-tab {
  animation: fade-in 0.4s ease;
}

.leave-overview-tab__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: $spacing-6;
  padding-bottom: $spacing-5;
  border-bottom: 1px solid $border-color;

  @include media-breakpoint-down(md) {
    flex-direction: column;
    gap: $spacing-4;
  }
}

.leave-overview-tab__title {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  font-size: $font-size-xl;
  font-weight: 600;
  color: $gray-900;
  margin: 0 0 $spacing-1 0;

  i {
    color: $primary;
    font-size: 24px;
  }
}

.leave-overview-tab__subtitle {
  font-size: $font-size-sm;
  color: $gray-500;
  margin: 0;
}

.leave-overview-tab__cta-btn {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  padding: $spacing-3 $spacing-5;
  background: $primary;
  border: none;
  border-radius: $border-radius;
  color: white;
  font-size: $font-size-sm;
  font-weight: 500;
  cursor: pointer;
  transition: all $transition-fast;

  i {
    font-size: 16px;
  }

  &:hover {
    background: darken($primary, 5%);
    transform: translateY(-1px);
    box-shadow: $shadow-md;
  }
}

.leave-overview-tab__cards {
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

.leave-overview-tab__stat-card {
  animation: slide-up 0.4s ease forwards;
  opacity: 0;
}

.leave-overview-tab__summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-4;
  margin-bottom: $spacing-6;

  @include media-breakpoint-down(md) {
    grid-template-columns: repeat(2, 1fr);
  }

  @include media-breakpoint-down(sm) {
    grid-template-columns: 1fr;
  }
}

.leave-overview-tab__summary-card {
  @include card-base;
  display: flex;
  align-items: center;
  gap: $spacing-4;
  padding: $spacing-5;
  transition: all $transition-normal;

  &:hover {
    transform: translateY(-2px);
    box-shadow: $shadow-lg;
  }
}

.leave-overview-tab__summary-icon {
  width: 56px;
  height: 56px;
  border-radius: $border-radius;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;

  .leave-overview-tab__summary-card--used & {
    background: rgba($danger, 0.1);
    color: $danger;
  }

  .leave-overview-tab__summary-card--remaining & {
    background: rgba($success, 0.1);
    color: $success;
  }

  .leave-overview-tab__summary-card--pending & {
    background: rgba($warning, 0.1);
    color: $warning;
  }

  .leave-overview-tab__summary-card--approved & {
    background: rgba($primary, 0.1);
    color: $primary;
  }
}

.leave-overview-tab__summary-content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.leave-overview-tab__summary-value {
  font-size: $font-size-2xl;
  font-weight: 700;
  color: $gray-900;
  line-height: 1.2;
}

.leave-overview-tab__summary-label {
  font-size: $font-size-sm;
  color: $gray-500;
}

.leave-overview-tab__recent {
  @include card-base;
  padding: 0;
  overflow: hidden;
}

.leave-overview-tab__recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-4 $spacing-5;
  border-bottom: 1px solid $border-color;
  background: $gray-50;

  h3 {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-base;
    font-weight: 600;
    color: $gray-800;
    margin: 0;

    i {
      color: $primary;
      font-size: 18px;
    }
  }
}

.leave-overview-tab__view-all-btn {
  display: flex;
  align-items: center;
  gap: $spacing-1;
  background: none;
  border: none;
  color: $primary;
  font-size: $font-size-sm;
  font-weight: 500;
  cursor: pointer;
  transition: color $transition-fast;

  &:hover {
    color: darken($primary, 10%);
  }

  i {
    font-size: 12px;
  }
}

.leave-overview-tab__recent-list {
  padding: $spacing-2;
}

.leave-overview-tab__recent-item {
  display: flex;
  align-items: center;
  gap: $spacing-3;
  padding: $spacing-3;
  border-radius: $border-radius;
  transition: background $transition-fast;
  animation: fade-in 0.3s ease forwards;
  opacity: 0;

  &:hover {
    background: $gray-50;
  }
}

.leave-overview-tab__recent-avatar {
  width: 40px;
  height: 40px;
  border-radius: $border-radius;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  color: $primary;
  flex-shrink: 0;
}

.leave-overview-tab__recent-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.leave-overview-tab__recent-info {
  display: flex;
  align-items: center;
  gap: $spacing-2;
}

.leave-overview-tab__recent-name {
  font-size: $font-size-sm;
  font-weight: 500;
  color: $gray-900;
}

.leave-overview-tab__recent-type {
  font-size: $font-size-xs;
  color: $gray-500;
}

.leave-overview-tab__recent-meta {
  display: flex;
  align-items: center;
  gap: $spacing-3;
}

.leave-overview-tab__recent-dates {
  font-size: $font-size-xs;
  color: $gray-500;
}

.leave-overview-tab__recent-status {
  font-size: $font-size-xs;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;

  &.status-pending {
    background: rgba($warning, 0.1);
    color: darken($warning, 10%);
  }

  &.status-approved {
    background: rgba($success, 0.1);
    color: $success;
  }

  &.status-rejected {
    background: rgba($danger, 0.1);
    color: $danger;
  }
}

.leave-overview-tab__recent-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: $spacing-8;
  color: $gray-400;

  i {
    font-size: 48px;
    margin-bottom: $spacing-2;
  }

  p {
    margin: 0;
    font-size: $font-size-sm;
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
