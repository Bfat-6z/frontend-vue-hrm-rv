<template>
  <div class="employee-table">
    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Table -->
    <div v-else class="table-container">
      <table class="table table-hover mb-0">
        <thead>
          <tr>
            <th class="th-employee">Nhân viên</th>
            <th class="th-department">Phòng ban</th>
            <th class="th-position">Chức vụ</th>
            <th class="th-status">Trạng thái</th>
            <th class="th-date">Ngày vào làm</th>
            <th class="th-actions" v-if="isAdmin">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="employee in employees" :key="employee.id">
            <!-- Employee Info -->
            <td class="td-employee">
              <div class="employee-cell">
                <div class="employee-avatar">
                  <img v-if="employee.avatar" :src="employee.avatar" :alt="employee.last_name" />
                  <span v-else>{{ getInitials(employee.first_name, employee.last_name) }}</span>
                </div>
                <div class="employee-info">
                  <span class="employee-name">{{ employee.last_name }} {{ employee.first_name }}</span>
                  <span class="employee-code">{{ employee.employee_code }}</span>
                  <span class="employee-email">{{ employee.email }}</span>
                </div>
              </div>
            </td>

            <!-- Department -->
            <td class="td-department">
              <span class="department-badge">{{ employee.department }}</span>
            </td>

            <!-- Position -->
            <td class="td-position">
              <span class="position-text">{{ employee.position }}</span>
            </td>

            <!-- Status -->
            <td class="td-status">
              <span :class="['status-badge', `status-${employee.status}`]">
                {{ getStatusLabel(employee.status) }}
              </span>
            </td>

            <!-- Hire Date -->
            <td class="td-date">
              <span class="date-text">{{ formatDate(employee.hire_date) }}</span>
            </td>

            <!-- Actions -->
            <td class="td-actions" v-if="isAdmin">
              <div class="action-buttons">
                <button class="action-btn" @click="$emit('view', employee)" title="Xem chi tiết">
                  <i class="bi bi-eye"></i>
                </button>
                <button class="action-btn" @click="$emit('edit', employee)" title="Chỉnh sửa">
                  <i class="bi bi-pencil-square"></i>
                </button>
                <button class="action-btn delete" @click="$emit('delete', employee)" title="Xóa">
                  <i class="bi bi-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Empty State -->
    <div v-if="!loading && employees.length === 0" class="empty-state">
      <i class="bi bi-people"></i>
      <h4>Không tìm thấy nhân viên</h4>
      <p>Thử thay đổi bộ lọc hoặc thêm nhân viên mới</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Employee } from '@/types/employee';

interface Props {
  employees: Employee[];
  loading?: boolean;
  isAdmin?: boolean;
}

defineProps<Props>();

defineEmits<{
  view: [employee: Employee];
  edit: [employee: Employee];
  delete: [employee: Employee];
}>();

function getInitials(firstName: string, lastName: string): string {
  return `${lastName.charAt(0)}${firstName.charAt(0)}`.toUpperCase();
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: 'Đang làm việc',
    'on-leave': 'Nghỉ phép',
    inactive: 'Ngừng hoạt động',
    terminated: 'Đã nghỉ việc'
  };
  return labels[status] || status;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('vi-VN');
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.employee-table {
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

.table {
  width: 100%;
  margin: 0;

  thead {
    background: $gray-50;
    border-bottom: 2px solid $gray-200;

    th {
      padding: 14px 16px;
      font-size: 12px;
      font-weight: 600;
      color: $gray-600;
      text-transform: uppercase;
      white-space: nowrap;
      border-bottom: none;
    }
  }

  tbody {
    tr {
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

.th-employee { min-width: 250px; }
.th-department { min-width: 150px; }
.th-position { min-width: 150px; }
.th-status { min-width: 120px; }
.th-date { min-width: 120px; }
.th-actions { min-width: 140px; text-align: center; }

.td-employee {
  .employee-cell {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .employee-avatar {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    overflow: hidden;
    background: linear-gradient(135deg, $primary 0%, darken($primary, 10%) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 14px;
    font-weight: 600;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .employee-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .employee-name {
    font-size: 14px;
    font-weight: 600;
    color: $gray-900;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .employee-code {
    font-size: 12px;
    color: $gray-500;
  }

  .employee-email {
    font-size: 12px;
    color: $gray-400;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.department-badge {
  display: inline-flex;
  padding: 4px 10px;
  background: $gray-100;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 500;
  color: $gray-700;
}

.position-text {
  font-size: 14px;
  color: $gray-700;
}

.status-badge {
  display: inline-flex;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;

  &.status-active {
    background: rgba($success, 0.12);
    color: $success;
  }

  &.status-on-leave {
    background: rgba($warning, 0.12);
    color: darken($warning, 10%);
  }

  &.status-inactive {
    background: rgba($gray-400, 0.2);
    color: $gray-600;
  }

  &.status-terminated {
    background: rgba($danger, 0.12);
    color: $danger;
  }
}

.date-text {
  font-size: 14px;
  color: $gray-600;
}

.action-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: $gray-500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;

  i {
    font-size: 16px;
  }

  &:hover {
    background: $gray-100;
    color: $gray-700;
  }

  &.delete:hover {
    background: rgba($danger, 0.1);
    color: $danger;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;

  i {
    font-size: 48px;
    color: $gray-300;
    margin-bottom: 16px;
  }

  h4 {
    font-size: 16px;
    font-weight: 600;
    color: $gray-700;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 14px;
    color: $gray-500;
    margin: 0;
  }
}
</style>
