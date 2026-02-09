<template>
  <div class="leave-history">
    <!-- Header -->
    <div class="leave-history__header">
      <div class="leave-history__header-left">
        <h3 class="leave-history__title">
          <i class="bi bi-clock-history"></i>
          Lịch sử nghỉ phép
        </h3>
        <p class="leave-history__subtitle">Theo dõi tất cả yêu cầu nghỉ phép của bạn</p>
      </div>
      <div class="leave-history__header-right">
        <!-- Search -->
        <div class="leave-history__search">
          <i class="bi bi-search"></i>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Tìm kiếm..."
            class="leave-history__search-input"
          />
        </div>
        <!-- Filters -->
        <div class="leave-history__filters">
          <select v-model="statusFilter" class="leave-history__filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ duyệt</option>
            <option value="approved">Đã duyệt</option>
            <option value="rejected">Từ chối</option>
            <option value="cancelled">Đã hủy</option>
          </select>
          <select v-model="typeFilter" class="leave-history__filter-select">
            <option value="all">Tất cả loại</option>
            <option value="annual">Nghỉ phép năm</option>
            <option value="sick">Nghỉ ốm</option>
            <option value="personal">Nghỉ cá nhân</option>
            <option value="wfh">Làm việc từ xa</option>
            <option value="unpaid">Nghỉ không lương</option>
            <option value="other">Khác</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="leave-history__skeleton">
      <div v-for="n in 5" :key="n" class="leave-history__skeleton-row">
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--avatar"></div>
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--large"></div>
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--medium"></div>
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--small"></div>
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--medium"></div>
        <div class="leave-history__skeleton-cell leave-history__skeleton-cell--badge"></div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredRequests.length === 0" class="leave-history__empty">
      <EmptyState
        icon="bi-inbox"
        title="Không có yêu cầu nào"
        subtitle="Không tìm thấy yêu cầu nghỉ phép phù hợp"
      />
    </div>

    <!-- Table -->
    <div v-else class="leave-history__table-container">
      <table class="leave-history__table">
        <thead>
          <tr>
            <th class="leave-history__th leave-history__th--employee">
              <button class="leave-history__th-btn" @click="sortBy('employee_name')">
                Nhân viên
                <i v-if="sortColumn === 'employee_name'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--type">
              <button class="leave-history__th-btn" @click="sortBy('leave_type')">
                Loại nghỉ
                <i v-if="sortColumn === 'leave_type'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--date">
              <button class="leave-history__th-btn" @click="sortBy('start_date')">
                Ngày bắt đầu
                <i v-if="sortColumn === 'start_date'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--date">
              <button class="leave-history__th-btn" @click="sortBy('end_date')">
                Ngày kết thúc
                <i v-if="sortColumn === 'end_date'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--days">
              <button class="leave-history__th-btn" @click="sortBy('days_count')">
                Số ngày
                <i v-if="sortColumn === 'days_count'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--status">
              <button class="leave-history__th-btn" @click="sortBy('status')">
                Trạng thái
                <i v-if="sortColumn === 'status'" :class="['bi', sortDirection === 'asc' ? 'bi-arrow-up' : 'bi-arrow-down']"></i>
              </button>
            </th>
            <th class="leave-history__th leave-history__th--reason">Lý do</th>
          </tr>
        </thead>
        <tbody>
          <TransitionGroup name="table-row">
            <tr
              v-for="request in filteredRequests"
              :key="request.id"
              class="leave-history__tr"
              :class="`status-${request.status}`"
            >
              <td class="leave-history__td leave-history__td--employee">
                <div class="leave-history__employee">
                  <div class="leave-history__avatar">
                    {{ getInitials(request.employee_name) }}
                  </div>
                  <div class="leave-history__employee-info">
                    <span class="leave-history__employee-name">{{ request.employee_name }}</span>
                    <span class="leave-history__employee-code">{{ request.employee_code }}</span>
                  </div>
                </div>
              </td>
              <td class="leave-history__td leave-history__td--type">
                <span :class="['leave-history__type-badge', `type-${request.leave_type}`]">
                  {{ getLeaveTypeLabel(request.leave_type) }}
                </span>
              </td>
              <td class="leave-history__td leave-history__td--date">
                {{ formatDate(request.start_date) }}
              </td>
              <td class="leave-history__td leave-history__td--date">
                {{ formatDate(request.end_date) }}
              </td>
              <td class="leave-history__td leave-history__td--days">
                <span class="leave-history__days-count">{{ request.days_count }}</span>
                <span class="leave-history__days-label">ngày</span>
              </td>
              <td class="leave-history__td leave-history__td--status">
                <span :class="['leave-history__status-badge', `status-${request.status}`]">
                  {{ getStatusLabel(request.status) }}
                </span>
              </td>
              <td class="leave-history__td leave-history__td--reason">
                <div class="leave-history__reason" :title="request.reason">
                  {{ request.reason || '-' }}
                </div>
              </td>
            </tr>
          </TransitionGroup>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div v-if="filteredRequests.length > 0" class="leave-history__pagination">
      <div class="leave-history__pagination-info">
        Hiển thị {{ filteredRequests.length }} / {{ requests.length }} yêu cầu
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import EmptyState from '@/modules/shared/components/EmptyState.vue';
import type { LeaveRequest, LeaveStatus, LeaveType } from '@/types/leave';

interface Props {
  requests: LeaveRequest[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
});

// Filters
const searchQuery = ref('');
const statusFilter = ref<LeaveStatus | 'all'>('all');
const typeFilter = ref<LeaveType | 'all'>('all');
const sortColumn = ref<string>('created_at');
const sortDirection = ref<'asc' | 'desc'>('desc');

// Filtered and sorted requests
const filteredRequests = computed(() => {
  let result = [...props.requests];

  // Search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(r =>
      r.employee_name.toLowerCase().includes(query) ||
      r.reason?.toLowerCase().includes(query) ||
      r.employee_code.toLowerCase().includes(query)
    );
  }

  // Status filter
  if (statusFilter.value !== 'all') {
    result = result.filter(r => r.status === statusFilter.value);
  }

  // Type filter
  if (typeFilter.value !== 'all') {
    result = result.filter(r => r.leave_type === typeFilter.value);
  }

  // Sorting
  result.sort((a, b) => {
    let aVal: any, bVal: any;

    switch (sortColumn.value) {
      case 'employee_name':
        aVal = a.employee_name.toLowerCase();
        bVal = b.employee_name.toLowerCase();
        break;
      case 'leave_type':
        aVal = a.leave_type;
        bVal = b.leave_type;
        break;
      case 'start_date':
        aVal = new Date(a.start_date).getTime();
        bVal = new Date(b.start_date).getTime();
        break;
      case 'end_date':
        aVal = new Date(a.end_date).getTime();
        bVal = new Date(b.end_date).getTime();
        break;
      case 'days_count':
        aVal = a.days_count;
        bVal = b.days_count;
        break;
      case 'status':
        aVal = a.status;
        bVal = b.status;
        break;
      default:
        aVal = new Date(a.created_at).getTime();
        bVal = new Date(b.created_at).getTime();
    }

    if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1;
    return 0;
  });

  return result;
});

function sortBy(column: string) {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortColumn.value = column;
    sortDirection.value = 'desc';
  }
}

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
    month: '2-digit',
    year: 'numeric'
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

.leave-history {
  @include card-base;
  padding: 0;
  overflow: hidden;
  animation: fade-in 0.3s ease;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: $spacing-5;
    border-bottom: 1px solid $border-color;
    background: $gray-50;

    @include media-breakpoint-down(md) {
      flex-direction: column;
      gap: $spacing-4;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $gray-900;
    margin: 0 0 $spacing-1 0;

    i {
      color: $primary;
      font-size: 20px;
    }
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $gray-500;
    margin: 0;
  }

  &__header-right {
    display: flex;
    gap: $spacing-3;
    flex-wrap: wrap;

    @include media-breakpoint-down(md) {
      width: 100%;
    }
  }

  &__search {
    position: relative;
    display: flex;
    align-items: center;

    i {
      position: absolute;
      left: $spacing-3;
      color: $gray-400;
      font-size: 14px;
    }

    &-input {
      padding: $spacing-2 $spacing-3 $spacing-2 $spacing-10;
      border: 1px solid $border-color;
      border-radius: $border-radius;
      font-size: $font-size-sm;
      width: 200px;
      transition: all $transition-fast;

      &:focus {
        outline: none;
        border-color: $primary;
        box-shadow: 0 0 0 3px rgba($primary, 0.1);
      }

      @include media-breakpoint-down(sm) {
        width: 100%;
      }
    }
  }

  &__filters {
    display: flex;
    gap: $spacing-2;

    @include media-breakpoint-down(sm) {
      width: 100%;
    }
  }

  &__filter-select {
    padding: $spacing-2 $spacing-8 $spacing-2 $spacing-3;
    border: 1px solid $border-color;
    border-radius: $border-radius;
    font-size: $font-size-sm;
    background: $white url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e") right $spacing-2 center no-repeat;
    background-size: 16px;
    cursor: pointer;
    appearance: none;
    transition: all $transition-fast;

    &:focus {
      outline: none;
      border-color: $primary;
    }

    @include media-breakpoint-down(sm) {
      flex: 1;
    }
  }

  &__table-container {
    overflow-x: auto;
  }

  &__table {
    width: 100%;
    border-collapse: collapse;
  }

  &__th,
  &__td {
    padding: $spacing-4;
    text-align: left;
    border-bottom: 1px solid $border-color;
  }

  &__th {
    background: $gray-50;
    font-size: $font-size-xs;
    font-weight: 600;
    color: $gray-600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    white-space: nowrap;

    &--employee { min-width: 180px; }
    &--type { min-width: 140px; }
    &--date { min-width: 120px; }
    &--days { min-width: 100px; text-align: center; }
    &--status { min-width: 120px; }
    &--reason { min-width: 200px; }
  }

  &__th-btn {
    display: flex;
    align-items: center;
    gap: $spacing-1;
    background: none;
    border: none;
    cursor: pointer;
    color: inherit;
    font: inherit;
    text-transform: inherit;
    letter-spacing: inherit;
    white-space: nowrap;

    i {
      font-size: 12px;
      color: $gray-400;
    }

    &:hover {
      color: $primary;
    }
  }

  &__tr {
    transition: all $transition-fast;

    &:hover {
      background: $gray-50;
    }

    &:last-child td {
      border-bottom: none;
    }
  }

  &__employee {
    display: flex;
    align-items: center;
    gap: $spacing-3;
  }

  &__avatar {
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

  &__employee-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  &__employee-name {
    font-size: $font-size-sm;
    font-weight: 500;
    color: $gray-900;
    @include text-truncate;
  }

  &__employee-code {
    font-size: $font-size-xs;
    color: $gray-500;
  }

  &__type-badge {
    display: inline-flex;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: $font-size-xs;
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

    &.type-unpaid {
      background: rgba($gray-500, 0.12);
      color: $gray-600;
    }

    &.type-other {
      background: rgba($info, 0.12);
      color: $info;
    }
  }

  &__days-count {
    font-weight: 600;
    color: $gray-900;
  }

  &__days-label {
    font-size: $font-size-xs;
    color: $gray-500;
    margin-left: 2px;
  }

  &__status-badge {
    display: inline-flex;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: $font-size-xs;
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

  &__reason {
    font-size: $font-size-sm;
    color: $gray-700;
    @include text-ellipsis;
    max-width: 250px;
  }

  &__pagination {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-4 $spacing-5;
    border-top: 1px solid $border-color;
    background: $gray-50;
  }

  &__pagination-info {
    font-size: $font-size-sm;
    color: $gray-600;
  }

  &__empty {
    padding: $spacing-12 $spacing-6;
  }

  // Skeleton
  &__skeleton {
    padding: $spacing-5;
  }

  &__skeleton-row {
    display: flex;
    gap: $spacing-4;
    padding: $spacing-4 0;
    border-bottom: 1px solid $border-color;

    &:last-child {
      border-bottom: none;
    }
  }

  &__skeleton-cell {
    background: linear-gradient(90deg, $gray-100 0%, $gray-200 50%, $gray-100 100%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 4px;

    &--avatar { width: 40px; height: 40px; flex-shrink: 0; border-radius: $border-radius; }
    &--large { flex: 1; height: 20px; }
    &--medium { width: 100px; height: 20px; }
    &--small { width: 60px; height: 20px; }
    &--badge { width: 80px; height: 26px; }
  }
}

// Table row transition
.table-row-enter-active,
.table-row-leave-active {
  transition: all 0.3s ease;
}

.table-row-enter-from,
.table-row-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
