<template>
  <div class="shift-list">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-4">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="shifts.length === 0" class="empty-state">
      <i class="bi bi-calendar3"></i>
      <p>Chưa có ca làm việc nào</p>
      <button class="btn btn-primary btn-sm" @click="$emit('create')">
        <i class="bi bi-plus-lg me-2"></i>
        Tạo ca đầu tiên
      </button>
    </div>

    <!-- Shift Grid -->
    <div v-else class="shift-grid">
      <div
        v-for="shift in shifts"
        :key="shift.id"
        class="shift-card"
      >
        <div class="shift-header">
          <div class="shift-info">
            <h6 class="shift-name">{{ shift.name }}</h6>
            <div class="shift-time">
              <i class="bi bi-clock"></i>
              {{ shift.start_time }} - {{ shift.end_time }}
              <span v-if="shift.break_duration > 0" class="break-info">
                (Nghỉ: {{ shift.break_duration }}p)
              </span>
            </div>
          </div>
        </div>

        <div class="shift-body">
          <div class="shift-days">
            <span
              v-for="day in 7"
              :key="day"
              class="day-badge"
              :class="{ active: shift.days_of_week.includes(day === 7 ? 0 : day) }"
            >
              {{ getDayLabel(day === 7 ? 0 : day) }}
            </span>
          </div>

          <div class="shift-footer">
            <div class="employee-count">
              <i class="bi bi-people"></i>
              {{ shift.employee_count || 0 }} nhân viên
            </div>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="shift-actions">
          <button class="btn-action btn-assign" @click="$emit('assign', shift)" title="Phân công nhân viên">
            <i class="bi bi-person-plus"></i>
            <span>Phân công</span>
          </button>
          <button class="btn-action btn-edit" @click="$emit('edit', shift)" title="Chỉnh sửa ca">
            <i class="bi bi-pencil"></i>
            <span>Sửa</span>
          </button>
          <button class="btn-action btn-delete" @click="$emit('delete', shift)" title="Xóa ca">
            <i class="bi bi-trash"></i>
            <span>Xóa</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Shift } from '@/types/shift';

interface Props {
  shifts: Shift[];
  loading?: boolean;
}

withDefaults(defineProps<Props>(), {
  loading: false
});

defineEmits<{
  create: [];
  edit: [shift: Shift];
  assign: [shift: Shift];
  delete: [shift: Shift];
}>();

function getDayLabel(day: number): string {
  const labels = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return labels[day];
}
</script>

<style scoped lang="scss">
.shift-list {
  min-height: 200px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;

  i {
    font-size: 56px;
    color: #d1d5db;
    margin-bottom: 16px;
  }

  p {
    color: #6b7280;
    margin-bottom: 16px;
  }
}

.shift-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.shift-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  transition: all 0.15s ease;

  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
}

.shift-header {
  padding: 16px 16px 0 16px;
}

.shift-info {
  flex: 1;
}

.shift-name {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 6px;
}

.shift-time {
  font-size: 13px;
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;

  i {
    font-size: 14px;
  }

  .break-info {
    font-size: 12px;
    color: #9ca3af;
  }
}

.shift-body {
  padding: 16px;

  .shift-days {
    display: flex;
    gap: 4px;
    margin-bottom: 12px;
  }

  .day-badge {
    flex: 1;
    padding: 4px;
    text-align: center;
    font-size: 11px;
    font-weight: 500;
    border-radius: 6px;
    background: #f3f4f6;
    color: #9ca3af;
    transition: all 0.15s ease;

    &.active {
      background: #dbeafe;
      color: #1e40af;
    }
  }

  .shift-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 12px;
    border-top: 1px solid #f3f4f6;
  }

  .employee-count {
    font-size: 12px;
    color: #6b7280;
    display: flex;
    align-items: center;
    gap: 6px;

    i {
      font-size: 14px;
    }
  }
}

.shift-actions {
  display: flex;
  gap: 0;
  border-top: 1px solid #e5e7eb;
  background: #f9fafb;
}

.btn-action {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 12px;
  border: none;
  background: transparent;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:not(:last-child)::after {
    content: '';
    position: absolute;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 1px;
    height: 24px;
    background: #e5e7eb;
  }

  i {
    font-size: 16px;
  }

  span {
    font-size: 13px;
  }

  &:hover {
    background: #f3f4f6;
  }

  &.btn-assign {
    color: #3b82f6;

    &:hover {
      background: #eff6ff;
      color: #2563eb;
    }
  }

  &.btn-edit {
    color: #6b7280;

    &:hover {
      background: #f3f4f6;
      color: #111827;
    }
  }

  &.btn-delete {
    color: #ef4444;

    &:hover {
      background: #fef2f2;
      color: #dc2626;
    }
  }
}
</style>
