<template>
  <div class="employee-list">
    <!-- Search -->
    <div class="search-box">
      <i class="bi bi-search"></i>
      <input
        type="text"
        class="form-control"
        placeholder="Tìm kiếm nhân viên..."
        v-model="searchQuery"
      />
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div v-for="i in 3" :key="i" class="skeleton-item">
        <div class="skeleton-avatar"></div>
        <div class="skeleton-content">
          <div class="skeleton-line skeleton-line--title"></div>
          <div class="skeleton-line skeleton-line--subtitle"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredList.length === 0" class="empty-state">
      <i class="bi bi-inbox"></i>
      <p>{{ searchQuery ? 'Không tìm thấy nhân viên phù hợp' : 'Chưa có dữ liệu chấm công' }}</p>
    </div>

    <!-- Data Views -->
    <div v-else>
      <!-- Mobile: Card View -->
      <div class="d-block d-md-none">
        <div
          v-for="(item, index) in filteredList"
          :key="item.id"
          class="attendance-card"
          :style="{ animationDelay: `${index * 30}ms` }"
          @click="$emit('view', item)"
        >
          <div class="card-header">
            <div class="employee-info-compact">
              <div class="employee-avatar-compact">
                {{ getInitials(item.employee_name) }}
              </div>
              <div class="employee-details">
                <div class="employee-name-compact">{{ item.employee_name }}</div>
                <div class="employee-meta-compact">
                  <span>{{ item.employee_code }}</span>
                  <span class="separator">•</span>
                  <span>{{ item.department }}</span>
                </div>
              </div>
            </div>
            <span :class="['status-badge-compact', getStatusClass(item.status)]">
              {{ getStatusText(item.status) }}
            </span>
          </div>
          <div class="card-body">
            <div class="time-grid">
              <div class="time-item">
                <span class="time-label">Vào</span>
                <span class="time-value">{{ item.check_in || '-' }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">Ra</span>
                <span class="time-value">{{ item.check_out || '-' }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">Giờ làm</span>
                <span class="time-value">{{ item.work_hours_formatted || '-' }}</span>
              </div>
              <div class="time-item">
                <span class="time-label">Lương</span>
                <span class="time-value salary">{{ formatSalary(item.salary) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Desktop: Table View -->
      <div class="attendance-table-container d-none d-md-block">
        <table class="attendance-table">
          <thead>
            <tr>
              <th>Nhân viên</th>
              <th>Vào</th>
              <th>Ra</th>
              <th>Giờ làm</th>
              <th>Lương</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(item, index) in filteredList"
              :key="item.id"
              class="table-row"
              :style="{ animationDelay: `${index * 30}ms` }"
              @click="$emit('view', item)"
            >
              <td>
                <div class="employee-info">
                  <div class="employee-avatar">
                    {{ getInitials(item.employee_name) }}
                  </div>
                  <span class="employee-name">{{ item.employee_name }}</span>
                </div>
              </td>
              <td class="time-cell">{{ item.check_in || '-' }}</td>
              <td class="time-cell">{{ item.check_out || '-' }}</td>
              <td class="time-cell work-hours">{{ item.work_hours_formatted || '-' }}</td>
              <td class="salary-cell">{{ formatSalary(item.salary) }}</td>
              <td>
                <span :class="['status-badge', getStatusClass(item.status)]">
                  {{ getStatusText(item.status) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Attendance, AttendanceStatus } from '@/types/attendance';

interface Props {
  attendances: Attendance[];
  loading?: boolean;
}

const props = defineProps<Props>();
defineEmits<{
  'view': [attendance: Attendance];
}>();

const searchQuery = ref('');

const filteredList = computed(() => {
  if (!searchQuery.value) return props.attendances;

  const query = searchQuery.value.toLowerCase();
  return props.attendances.filter(item =>
    item.employee_name.toLowerCase().includes(query) ||
    item.employee_code.toLowerCase().includes(query) ||
    item.department.toLowerCase().includes(query)
  );
});

function getInitials(name: string): string {
  const parts = name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}

function getStatusClass(status: AttendanceStatus): string {
  switch (status) {
    case 'present':
      return 'status-success';
    case 'late':
      return 'status-warning';
    case 'absent':
      return 'status-danger';
    case 'half-day':
    case 'leave':
      return 'status-info';
    default:
      return '';
  }
}

function getStatusText(status: AttendanceStatus): string {
  switch (status) {
    case 'present':
      return 'Có mặt';
    case 'late':
      return 'Đi muộn';
    case 'absent':
      return 'Vắng';
    case 'half-day':
      return 'Nửa ngày';
    case 'leave':
      return 'Nghỉ phép';
    default:
      return status;
  }
}

function formatSalary(salary?: number): string {
  if (!salary) return '-';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0
  }).format(salary);
}
</script>

<style scoped lang="scss">
.employee-list {
  background: #fff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow: hidden;
}

.search-box {
  position: relative;
  padding: 16px;
  border-bottom: 1px solid #e5e7eb;

  i {
    position: absolute;
    left: 28px;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    font-size: 14px;
  }

  .form-control {
    padding-left: 36px;
    border-radius: 8px;
    border: 1px solid #e5e7eb;
    font-size: 13px;
    height: 36px;

    &:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
    }
  }
}

// Loading Skeletons
.loading-container {
  padding: 16px;
}

.skeleton-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  animation: pulse 1.5s ease-in-out infinite;

  &:not(:last-child) {
    border-bottom: 1px solid #f3f4f6;
  }
}

.skeleton-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-line {
  height: 12px;
  border-radius: 4px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;

  &--title {
    width: 60%;
  }

  &--subtitle {
    width: 40%;
  }
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

// Empty State
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: #9ca3af;

  i {
    font-size: 56px;
    margin-bottom: 16px;
    color: #d1d5db;
  }

  p {
    margin: 0;
    font-size: 15px;
    color: #6b7280;
  }
}

// Mobile Card View
.attendance-card {
  border-bottom: 1px solid #f3f4f6;
  cursor: pointer;
  transition: background 0.15s ease;
  animation: slide-up 0.3s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #f9fafb;
  }
}

.card-header {
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.employee-info-compact {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.employee-avatar-compact {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.employee-details {
  flex: 1;
  min-width: 0;
}

.employee-name-compact {
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  margin-bottom: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.employee-meta-compact {
  font-size: 12px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;

  .separator {
    color: #d1d5db;
  }
}

.status-badge-compact {
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 6px;
  white-space: nowrap;
}

.card-body {
  padding: 0 16px 16px;
}

.time-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.time-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.time-label {
  font-size: 11px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.time-value {
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;

  &.salary {
    color: #059669;
    font-size: 12px;
  }
}

// Desktop Table View
.attendance-table-container {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.attendance-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;

  thead {
    background: #f9fafb;
    border-bottom: 1px solid #e5e7eb;

    th {
      padding: 12px 16px;
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
  }

  tbody {
    tr.table-row {
      border-bottom: 1px solid #f3f4f6;
      cursor: pointer;
      transition: background 0.15s ease;
      animation: fade-in 0.3s ease;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background: #f9fafb;
      }

      td {
        padding: 12px 16px;
        font-size: 13px;
        color: #374151;
      }
    }
  }
}

.employee-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.employee-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.employee-name {
  font-weight: 500;
  color: #111827;
}

.time-cell {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  font-weight: 500;

  &.work-hours {
    font-weight: 600;
  }
}

.salary-cell {
  font-weight: 600;
  color: #059669;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
}

.status-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 12px;
  border-radius: 6px;

  &.status-success {
    background: #d1fae5;
    color: #059669;
  }

  &.status-warning {
    background: #fef3c7;
    color: #d97706;
  }

  &.status-danger {
    background: #fee2e2;
    color: #dc2626;
  }

  &.status-info {
    background: #dbeafe;
    color: #2563eb;
  }
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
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
</style>
