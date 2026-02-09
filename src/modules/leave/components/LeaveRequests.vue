<template>
  <div class="leave-requests">
    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="requests.length === 0" class="empty-state">
      <EmptyState
        icon="bi-inbox"
        title="Không có yêu cầu nghỉ phép"
        subtitle="Chưa có yêu cầu nghỉ phép nào"
      >
        <template #actions>
          <button class="btn btn-primary" @click="$emit('create')">
            <i class="bi bi-plus-lg"></i>
            Tạo yêu cầu mới
          </button>
        </template>
      </EmptyState>
    </div>

    <!-- Requests List -->
    <div v-else class="requests-list">
      <!-- Desktop Table View -->
      <div class="table-container d-none d-lg-block">
        <table class="data-table">
          <thead>
            <tr>
              <th class="th-employee">Nhân viên</th>
              <th class="th-type">Loại nghỉ</th>
              <th class="th-date">Ngày bắt đầu</th>
              <th class="th-date">Ngày kết thúc</th>
              <th class="th-days">Số ngày</th>
              <th class="th-status">Trạng thái</th>
              <th class="th-reason">Lý do</th>
              <th class="th-actions" v-if="isAdmin">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="request in requests" :key="request.id" :class="`status-${request.status}`">
              <td class="td-employee">
                <div class="employee-cell">
                  <div class="employee-avatar">
                    {{ getInitials(request.employee_name) }}
                  </div>
                  <div class="employee-info">
                    <span class="employee-name">{{ request.employee_name }}</span>
                    <span class="employee-code">{{ request.employee_code }}</span>
                  </div>
                </div>
              </td>
              <td class="td-type">
                <span :class="['type-badge', `type-${request.leave_type}`]">
                  {{ getLeaveTypeLabel(request.leave_type) }}
                </span>
              </td>
              <td class="td-date">{{ formatDate(request.start_date) }}</td>
              <td class="td-date">{{ formatDate(request.end_date) }}</td>
              <td class="td-days">{{ request.days_count }} ngày</td>
              <td class="td-status">
                <span :class="['status-badge', `status-${request.status}`]">
                  {{ getStatusLabel(request.status) }}
                </span>
              </td>
              <td class="td-reason">
                <div class="reason-cell" :title="request.reason">
                  {{ request.reason }}
                </div>
              </td>
              <td class="td-actions" v-if="isAdmin">
                <div class="actions-cell">
                  <button
                    v-if="request.status === 'pending'"
                    class="action-btn action-btn--approve"
                    @click="$emit('approve', request.id)"
                    title="Phê duyệt"
                  >
                    <i class="bi bi-check-lg"></i>
                  </button>
                  <button
                    v-if="request.status === 'pending'"
                    class="action-btn action-btn--reject"
                    @click="$emit('reject', request.id)"
                    title="Từ chối"
                  >
                    <i class="bi bi-x-lg"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import EmptyState from '@/modules/shared/components/EmptyState.vue';
import type { LeaveRequest } from '@/types/leave';

interface Props {
  requests: LeaveRequest[];
  loading?: boolean;
  isAdmin?: boolean;
}

defineProps<Props>();

defineEmits<{
  create: [];
  approve: [id: string];
  reject: [id: string];
  cancel: [id: string];
}>();

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('vi-VN');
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
@import '@/assets/styles/variables';

.leave-requests {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  overflow: hidden;
}

.loading-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;

  thead {
    background: $gray-50;
    border-bottom: 2px solid $gray-200;

    th {
      padding: 14px 16px;
      font-size: 12px;
      font-weight: 600;
      color: $gray-600;
      text-align: left;
      text-transform: uppercase;
      white-space: nowrap;
      border-bottom: none;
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
    }

    td {
      padding: 16px;
      vertical-align: middle;
    }
  }
}

.th-employee { min-width: 180px; }
.th-type { min-width: 140px; }
.th-date { min-width: 120px; }
.th-days { min-width: 100px; }
.th-status { min-width: 120px; }
.th-reason { min-width: 200px; }
.th-actions { min-width: 120px; text-align: center; }

.td-employee {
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
  }

  .employee-info {
    display: flex;
    flex-direction: column;
    gap: 2px;

    .employee-name {
      font-size: 14px;
      font-weight: 500;
      color: $gray-900;
    }

    .employee-code {
      font-size: 12px;
      color: $gray-500;
    }
  }
}

.type-badge {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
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

.status-badge {
  display: inline-flex;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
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

.reason-cell {
  font-size: 13px;
  color: $gray-700;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  max-width: 280px;
}

.actions-cell {
  display: flex;
  align-items: center;
  justify-content: center;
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

  &:hover {
    transform: translateY(-1px);
  }

  &--approve {
    background: rgba($success, 0.1);
    color: $success;

    &:hover {
      background: $success;
      color: white;
      box-shadow: 0 4px 12px rgba($success, 0.3);
    }
  }

  &--reject {
    background: rgba($danger, 0.1);
    color: $danger;

    &:hover {
      background: $danger;
      color: white;
      box-shadow: 0 4px 12px rgba($danger, 0.3);
    }
  }
}
</style>
