<template>
  <div class="correction-list">
    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <span>Đang tải dữ liệu...</span>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="corrections.length === 0" class="empty-state">
      <div class="empty-state__icon">
        <i class="bi bi-inbox"></i>
      </div>
      <h3 class="empty-state__title">Chưa có yêu cầu điều chỉnh</h3>
      <p class="empty-state__description">
        Các yêu cầu điều chỉnh chấm công sẽ xuất hiện ở đây
      </p>
    </div>

    <!-- Desktop Table View -->
    <div v-else class="table-container d-none d-lg-block">
      <table class="data-table">
        <thead>
          <tr>
            <th class="th-employee">Nhân viên</th>
            <th class="th-date">Ngày</th>
            <th class="th-time">Thời gian gốc</th>
            <th class="th-time">Điều chỉnh</th>
            <th class="th-reason">Lý do</th>
            <th class="th-status">Trạng thái</th>
            <th class="th-actions">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="item in corrections" 
            :key="item.id"
            class="data-row"
            :class="{ 'row-pending': item.status === 'pending' }"
          >
            <!-- Employee -->
            <td class="td-employee">
              <div class="employee-cell">
                <div class="employee-avatar">
                  {{ getInitials(item.employee_name) }}
                </div>
                <div class="employee-info">
                  <span class="employee-name">{{ item.employee_name }}</span>
                  <span class="employee-code">{{ item.employee_code }}</span>
                </div>
              </div>
            </td>

            <!-- Date -->
            <td class="td-date">
              <div class="date-cell">
                <span class="date-day">{{ formatDateDay(item.date) }}</span>
                <span class="date-full">{{ formatDateFull(item.date) }}</span>
              </div>
            </td>

            <!-- Original Time -->
            <td class="td-time">
              <div class="time-cell time-original">
                <div class="time-item">
                  <i class="bi bi-box-arrow-in-right"></i>
                  <span>{{ item.original_check_in || '--:--' }}</span>
                </div>
                <div class="time-item">
                  <i class="bi bi-box-arrow-right"></i>
                  <span>{{ item.original_check_out || '--:--' }}</span>
                </div>
              </div>
            </td>

            <!-- Corrected Time -->
            <td class="td-time">
              <div class="time-cell time-corrected">
                <div class="time-item">
                  <i class="bi bi-box-arrow-in-right"></i>
                  <span>{{ item.corrected_check_in }}</span>
                </div>
                <div class="time-item">
                  <i class="bi bi-box-arrow-right"></i>
                  <span>{{ item.corrected_check_out }}</span>
                </div>
              </div>
            </td>

            <!-- Reason -->
            <td class="td-reason">
              <div class="reason-cell" :title="item.reason">
                {{ item.reason }}
              </div>
            </td>

            <!-- Status -->
            <td class="td-status">
              <div class="status-badge" :class="getStatusClass(item.status)">
                <i :class="getStatusIcon(item.status)"></i>
                <span>{{ getStatusLabel(item.status) }}</span>
              </div>
            </td>

            <!-- Actions -->
            <td class="td-actions">
              <div class="actions-cell">
                <template v-if="item.status === 'pending' && isAdmin">
                  <button
                    class="action-btn action-btn--approve"
                    @click="$emit('approve', item)"
                    :disabled="loadingItems[item.id]"
                    title="Phê duyệt"
                  >
                    <span v-if="loadingItems[item.id]" class="btn-spinner"></span>
                    <i v-else class="bi bi-check-lg"></i>
                  </button>
                  <button
                    class="action-btn action-btn--reject"
                    @click="$emit('reject', item)"
                    :disabled="loadingItems[item.id]"
                    title="Từ chối"
                  >
                    <span v-if="loadingItems[item.id]" class="btn-spinner"></span>
                    <i v-else class="bi bi-x-lg"></i>
                  </button>
                </template>
                <button
                  class="action-btn action-btn--view"
                  @click="$emit('view', item)"
                  title="Xem chi tiết"
                >
                  <i class="bi bi-eye"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Mobile/Tablet Card View -->
    <div v-if="corrections.length > 0" class="cards-container d-lg-none">
      <div 
        v-for="item in corrections" 
        :key="item.id"
        class="request-card"
        :class="{ 'card-pending': item.status === 'pending' }"
      >
        <!-- Card Header -->
        <div class="request-card__header">
          <div class="card-employee">
            <div class="employee-avatar employee-avatar--sm">
              {{ getInitials(item.employee_name) }}
            </div>
            <div class="employee-info">
              <span class="employee-name">{{ item.employee_name }}</span>
              <span class="employee-code">{{ item.employee_code }}</span>
            </div>
          </div>
          <div class="status-badge status-badge--sm" :class="getStatusClass(item.status)">
            <i :class="getStatusIcon(item.status)"></i>
            <span>{{ getStatusLabel(item.status) }}</span>
          </div>
        </div>

        <!-- Card Body -->
        <div class="request-card__body">
          <!-- Date -->
          <div class="card-info-row">
            <div class="info-label">
              <i class="bi bi-calendar3"></i>
              <span>Ngày</span>
            </div>
            <div class="info-value">{{ formatDateFull(item.date) }}</div>
          </div>

          <!-- Time Comparison -->
          <div class="card-time-section">
            <div class="time-block">
              <div class="time-block__label">Thời gian gốc</div>
              <div class="time-block__values">
                <span><i class="bi bi-box-arrow-in-right"></i> {{ item.original_check_in || '--:--' }}</span>
                <span><i class="bi bi-box-arrow-right"></i> {{ item.original_check_out || '--:--' }}</span>
              </div>
            </div>
            <div class="time-arrow">
              <i class="bi bi-arrow-right"></i>
            </div>
            <div class="time-block time-block--highlight">
              <div class="time-block__label">Điều chỉnh</div>
              <div class="time-block__values">
                <span><i class="bi bi-box-arrow-in-right"></i> {{ item.corrected_check_in }}</span>
                <span><i class="bi bi-box-arrow-right"></i> {{ item.corrected_check_out }}</span>
              </div>
            </div>
          </div>

          <!-- Reason -->
          <div class="card-reason">
            <div class="reason-label">
              <i class="bi bi-chat-left-text"></i>
              <span>Lý do</span>
            </div>
            <div class="reason-text">{{ item.reason }}</div>
          </div>
        </div>

        <!-- Card Footer -->
        <div class="request-card__footer">
          <template v-if="item.status === 'pending' && isAdmin">
            <button
              class="card-action card-action--approve"
              @click="$emit('approve', item)"
              :disabled="loadingItems[item.id]"
            >
              <span v-if="loadingItems[item.id]" class="btn-spinner"></span>
              <template v-else>
                <i class="bi bi-check-lg"></i>
                <span>Phê duyệt</span>
              </template>
            </button>
            <button
              class="card-action card-action--reject"
              @click="$emit('reject', item)"
              :disabled="loadingItems[item.id]"
            >
              <span v-if="loadingItems[item.id]" class="btn-spinner"></span>
              <template v-else>
                <i class="bi bi-x-lg"></i>
                <span>Từ chối</span>
              </template>
            </button>
          </template>
          <button
            class="card-action card-action--view"
            @click="$emit('view', item)"
          >
            <i class="bi bi-eye"></i>
            <span>Chi tiết</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CorrectionRequest, CorrectionStatus } from '@/types/correction';

interface Props {
  corrections: CorrectionRequest[];
  loading?: boolean;
  isAdmin?: boolean;
  loadingItems?: Record<string, boolean>;
}

withDefaults(defineProps<Props>(), {
  loading: false,
  isAdmin: false,
  loadingItems: () => ({})
});

defineEmits<{
  approve: [request: CorrectionRequest];
  reject: [request: CorrectionRequest];
  view: [request: CorrectionRequest];
}>();

// Utilities
function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

function formatDateDay(dateStr: string): string {
  const date = new Date(dateStr);
  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return days[date.getDay()];
}

function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function getStatusClass(status: CorrectionStatus): string {
  const classes: Record<CorrectionStatus, string> = {
    pending: 'status--pending',
    approved: 'status--approved',
    rejected: 'status--rejected'
  };
  return classes[status];
}

function getStatusIcon(status: CorrectionStatus): string {
  const icons: Record<CorrectionStatus, string> = {
    pending: 'bi bi-clock',
    approved: 'bi bi-check-circle-fill',
    rejected: 'bi bi-x-circle-fill'
  };
  return icons[status];
}

function getStatusLabel(status: CorrectionStatus): string {
  const labels: Record<CorrectionStatus, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối'
  };
  return labels[status];
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

// ============================================
// Loading State
// ============================================
.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: $gray-500;
  font-size: 14px;

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid $gray-200;
    border-top-color: $primary;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// ============================================
// Empty State
// ============================================
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 24px;
  text-align: center;

  &__icon {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background: linear-gradient(135deg, $gray-100 0%, $gray-200 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;

    i {
      font-size: 36px;
      color: $gray-400;
    }
  }

  &__title {
    font-size: 18px;
    font-weight: 600;
    color: $gray-800;
    margin: 0 0 8px 0;
  }

  &__description {
    font-size: 14px;
    color: $gray-500;
    margin: 0;
    max-width: 300px;
  }
}

// ============================================
// Table Styles (Desktop)
// ============================================
.table-container {
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid $gray-200;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: $gray-100;
  }

  &::-webkit-scrollbar-thumb {
    background: $gray-300;
    border-radius: 3px;
  }
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  thead {
    background: $gray-50;
    border-bottom: 1px solid $gray-200;

    th {
      padding: 14px 16px;
      font-size: 12px;
      font-weight: 600;
      color: $gray-600;
      text-align: left;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
      border-bottom: 2px solid $gray-200;
    }
  }

  tbody {
    .data-row {
      border-bottom: 1px solid $gray-100;
      transition: background-color 0.15s ease;

      &:hover {
        background-color: $gray-50;
      }

      &:last-child {
        border-bottom: none;
      }

      &.row-pending {
        background: rgba($warning, 0.03);

        &:hover {
          background: rgba($warning, 0.06);
        }
      }
    }

    td {
      padding: 16px;
      vertical-align: middle;
    }
  }

  .th-employee { min-width: 180px; }
  .th-date { min-width: 100px; }
  .th-time { min-width: 110px; }
  .th-reason { min-width: 200px; }
  .th-status { min-width: 120px; }
  .th-actions { min-width: 140px; text-align: right; }
}

// Employee Cell
.employee-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.employee-avatar {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, $primary 0%, darken($primary, 10%) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;

  &--sm {
    width: 36px;
    height: 36px;
    font-size: 12px;
    border-radius: 8px;
  }
}

.employee-info {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .employee-name {
    font-size: 14px;
    font-weight: 500;
    color: $gray-900;
    line-height: 1.3;
  }

  .employee-code {
    font-size: 12px;
    color: $gray-500;
  }
}

// Date Cell
.date-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;

  .date-day {
    font-size: 11px;
    font-weight: 600;
    color: $gray-500;
    text-transform: uppercase;
  }

  .date-full {
    font-size: 14px;
    color: $gray-800;
    font-weight: 500;
  }
}

// Time Cell
.time-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;

  .time-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-family: 'SF Mono', 'Menlo', monospace;

    i {
      font-size: 12px;
      color: $gray-400;
    }
  }

  &.time-original {
    color: $gray-600;
  }

  &.time-corrected {
    color: $primary;
    font-weight: 500;

    i {
      color: $primary;
    }
  }
}

// Reason Cell
.reason-cell {
  font-size: 13px;
  color: $gray-700;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  cursor: default;
  max-width: 280px;
}

// Status Badge
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;

  i {
    font-size: 12px;
  }

  &.status--pending {
    background: rgba($warning, 0.12);
    color: darken($warning, 10%);
  }

  &.status--approved {
    background: rgba($success, 0.12);
    color: darken($success, 10%);
  }

  &.status--rejected {
    background: rgba($danger, 0.12);
    color: darken($danger, 5%);
  }

  &--sm {
    padding: 4px 10px;
    font-size: 11px;

    i {
      font-size: 11px;
    }
  }
}

// Actions Cell
.actions-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.action-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  i {
    font-size: 16px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--approve {
    background: rgba($success, 0.1);
    color: $success;

    &:hover:not(:disabled) {
      background: $success;
      color: white;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba($success, 0.3);
    }
  }

  &--reject {
    background: rgba($danger, 0.1);
    color: $danger;

    &:hover:not(:disabled) {
      background: $danger;
      color: white;
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba($danger, 0.3);
    }
  }

  &--view {
    background: $gray-100;
    color: $gray-600;

    &:hover {
      background: $gray-200;
      color: $gray-800;
    }
  }
}

.btn-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

// ============================================
// Card Styles (Mobile/Tablet)
// ============================================
.cards-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.request-card {
  background: white;
  border: 1px solid $gray-200;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.2s ease;

  &:hover {
    border-color: $gray-300;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  }

  &.card-pending {
    border-left: 4px solid $warning;
  }

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 16px;
    background: $gray-50;
    border-bottom: 1px solid $gray-100;
  }

  &__body {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  &__footer {
    display: flex;
    gap: 8px;
    padding: 12px 16px;
    background: $gray-50;
    border-top: 1px solid $gray-100;
  }
}

.card-employee {
  display: flex;
  align-items: center;
  gap: 10px;
}

.card-info-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid $gray-100;

  .info-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: $gray-500;

    i {
      font-size: 14px;
    }
  }

  .info-value {
    font-size: 14px;
    font-weight: 500;
    color: $gray-800;
  }
}

.card-time-section {
  display: flex;
  align-items: stretch;
  gap: 12px;
  padding: 12px;
  background: $gray-50;
  border-radius: 8px;

  @media (max-width: 480px) {
    flex-direction: column;
    gap: 8px;
  }
}

.time-block {
  flex: 1;
  padding: 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid $gray-200;

  &__label {
    font-size: 11px;
    font-weight: 600;
    color: $gray-500;
    text-transform: uppercase;
    margin-bottom: 8px;
  }

  &__values {
    display: flex;
    flex-direction: column;
    gap: 4px;

    span {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-family: 'SF Mono', 'Menlo', monospace;
      color: $gray-700;

      i {
        font-size: 12px;
        color: $gray-400;
      }
    }
  }

  &--highlight {
    border-color: $primary;
    background: rgba($primary, 0.02);

    .time-block__label {
      color: $primary;
    }

    .time-block__values span {
      color: $primary;
      font-weight: 500;

      i {
        color: $primary;
      }
    }
  }
}

.time-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  color: $gray-400;

  @media (max-width: 480px) {
    transform: rotate(90deg);
    padding: 4px 0;
  }
}

.card-reason {
  .reason-label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 600;
    color: $gray-500;
    text-transform: uppercase;
    margin-bottom: 8px;

    i {
      font-size: 13px;
    }
  }

  .reason-text {
    font-size: 14px;
    color: $gray-700;
    line-height: 1.6;
    padding: 12px;
    background: $gray-50;
    border-radius: 8px;
    border-left: 3px solid $gray-300;
  }
}

.card-action {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  i {
    font-size: 14px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &--approve {
    background: $success;
    color: white;

    &:hover:not(:disabled) {
      background: darken($success, 5%);
    }
  }

  &--reject {
    background: $danger;
    color: white;

    &:hover:not(:disabled) {
      background: darken($danger, 5%);
    }
  }

  &--view {
    background: white;
    color: $gray-700;
    border: 1px solid $gray-300;

    &:hover {
      background: $gray-50;
      border-color: $gray-400;
    }
  }
}
</style>
