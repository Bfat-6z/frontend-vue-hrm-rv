<template>
  <div class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-clock-history me-2"></i>
            Chi tiết chấm công
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body" v-if="attendance">
          <!-- Employee Info -->
          <div class="employee-info">
            <div class="employee-avatar">
              {{ getInitials(attendance.employee_name) }}
            </div>
            <div class="employee-details">
              <h6 class="employee-name">{{ attendance.employee_name }}</h6>
              <p class="employee-meta">
                {{ attendance.employee_code }} · {{ attendance.department }}
              </p>
            </div>
            <span :class="['badge ms-auto', getStatusBadgeClass(attendance.status)]">
              {{ getStatusText(attendance.status) }}
            </span>
          </div>

          <!-- Timeline -->
          <div class="attendance-timeline">
            <div class="timeline-item">
              <div class="timeline-icon timeline-icon--in">
                <i class="bi bi-box-arrow-in-down"></i>
              </div>
              <div class="timeline-content">
                <div class="timeline-label">Giờ vào</div>
                <div class="timeline-value">{{ attendance.check_in || 'Chưa check-in' }}</div>
              </div>
              <div v-if="attendance.status === 'late'" class="timeline-badge">
                <i class="bi bi-clock-history"></i>
                {{ attendance.late_minutes }}p muộn
              </div>
            </div>

            <div class="timeline-connector"></div>

            <div class="timeline-item">
              <div class="timeline-icon timeline-icon--out">
                <i class="bi bi-box-arrow-up"></i>
              </div>
              <div class="timeline-content">
                <div class="timeline-label">Giờ ra</div>
                <div class="timeline-value">{{ attendance.check_out || 'Chưa check-out' }}</div>
              </div>
            </div>
          </div>

          <!-- Stats Grid -->
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-icon">
                <i class="bi bi-calendar3"></i>
              </div>
              <div class="stat-content">
                <div class="stat-label">Ngày làm việc</div>
                <div class="stat-value">{{ formatDate(attendance.date) }}</div>
              </div>
            </div>

            <div class="stat-item">
              <div class="stat-icon">
                <i class="bi bi-clock"></i>
              </div>
              <div class="stat-content">
                <div class="stat-label">Tổng giờ làm</div>
                <div class="stat-value">
                  {{ attendance.working_hours ? formatHours(attendance.working_hours) : '-' }}
                </div>
              </div>
            </div>
          </div>

          <!-- Notes -->
          <div v-if="attendance.notes" class="notes-section">
            <div class="notes-label">
              <i class="bi bi-sticky me-2"></i>
              Ghi chú
            </div>
            <div class="notes-content">{{ attendance.notes }}</div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-light" @click="closeModal">Đóng</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, watch, onMounted, onBeforeUnmount } from 'vue';
import type { Attendance, AttendanceStatus } from '@/types/attendance';
import Modal from 'bootstrap/js/dist/modal';

const props = defineProps<{
  modelValue: boolean;
  attendance: Attendance | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const modalId = 'attendanceDetailModal';
let modalInstance: Modal | null = null;

// Store handler reference for cleanup
const handleHiddenModal = (): void => {
  emit('update:modelValue', false);
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}p`;
}

function getStatusBadgeClass(status: AttendanceStatus): string {
  switch (status) {
    case 'present':
      return 'bg-success-subtle text-success-emphasis';
    case 'late':
      return 'bg-warning-subtle text-warning-emphasis';
    case 'absent':
      return 'bg-danger-subtle text-danger-emphasis';
    case 'half-day':
    case 'leave':
      return 'bg-info-subtle text-info-emphasis';
    default:
      return 'bg-secondary-subtle text-secondary-emphasis';
  }
}

function getStatusText(status: AttendanceStatus): string {
  switch (status) {
    case 'present':
      return 'Có mặt';
    case 'late':
      return 'Đi muộn';
    case 'absent':
      return 'Vắng mặt';
    case 'half-day':
      return 'Nửa ngày';
    case 'leave':
      return 'Nghỉ phép';
    default:
      return status;
  }
}

function closeModal() {
  emit('update:modelValue', false);
}

async function openModal() {
  await nextTick();
  const modalEl = document.getElementById(modalId);
  if (modalEl) {
    modalInstance = new Modal(modalEl);
    modalInstance.show();
  }
}

// Watch for modelValue changes
watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      openModal();
    } else {
      if (modalInstance) {
        modalInstance.hide();
      }
    }
  }
);

// Setup event listener on mount
onMounted(() => {
  const modalEl = document.getElementById(modalId);
  if (modalEl) {
    modalEl.addEventListener('hidden.bs.modal', handleHiddenModal);
  }
});

// Cleanup - remove event listener and dispose modal
onBeforeUnmount(() => {
  const modalEl = document.getElementById(modalId);
  if (modalEl) {
    modalEl.removeEventListener('hidden.bs.modal', handleHiddenModal);
  }
  
  if (modalInstance) {
    modalInstance.dispose();
    modalInstance = null;
  }
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.modal {
  --bs-modal-header-border-color: #{$border-color};
  --bs-modal-footer-border-color: #{$border-color};
}

.modal-header {
  background: $gray-50;
}

.modal-title {
  font-weight: $font-weight-semibold;
  display: flex;
  align-items: center;
}

.btn-close {
  &:focus {
    box-shadow: none;
  }
}

.modal-body {
  padding: $spacing-6;
}

.employee-info {
  display: flex;
  align-items: center;
  gap: $spacing-4;
  padding-bottom: $spacing-5;
  border-bottom: 1px solid $border-color;
  margin-bottom: $spacing-5;

  .employee-avatar {
    width: 56px;
    height: 56px;
    border-radius: $border-radius-lg;
    background: $primary;
    color: $white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    flex-shrink: 0;
  }

  .employee-details {
    flex: 1;
    min-width: 0;

    .employee-name {
      font-size: $font-size-lg;
      font-weight: $font-weight-semibold;
      color: $gray-900;
      margin-bottom: $spacing-1;
    }

    .employee-meta {
      font-size: $font-size-sm;
      color: $gray-500;
      margin: 0;
    }
  }
}

.attendance-timeline {
  padding: $spacing-4 0;
}

.timeline-item {
  display: flex;
  align-items: center;
  gap: $spacing-4;
  padding: $spacing-3 0;
}

.timeline-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &--in {
    background: rgba($success, 0.1);
    color: $success;
  }

  &--out {
    background: rgba($info, 0.1);
    color: $info;
  }
}

.timeline-content {
  flex: 1;

  .timeline-label {
    font-size: $font-size-sm;
    color: $gray-500;
    margin-bottom: $spacing-1;
  }

  .timeline-value {
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    color: $gray-900;
  }
}

.timeline-badge {
  background: rgba($warning, 0.1);
  color: $warning;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;
  padding: $spacing-1 $spacing-2;
  border-radius: $border-radius;
  display: flex;
  align-items: center;
  gap: $spacing-1;
}

.timeline-connector {
  width: 2px;
  height: 24px;
  background: $border-color;
  margin-left: 19px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-4;
  padding: $spacing-5 0;
  border-top: 1px solid $border-color;
  border-bottom: 1px solid $border-color;
  margin-bottom: $spacing-5;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: $spacing-3;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: $border-radius;
  background: $gray-100;
  color: $gray-600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-content {
  flex: 1;

  .stat-label {
    font-size: $font-size-xs;
    color: $gray-500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .stat-value {
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    color: $gray-900;
  }
}

.notes-section {
  .notes-label {
    font-size: $font-size-sm;
    font-weight: $font-weight-medium;
    color: $gray-600;
    margin-bottom: $spacing-2;
    display: flex;
    align-items: center;
  }

  .notes-content {
    background: $gray-50;
    border-radius: $border-radius;
    padding: $spacing-4;
    font-size: $font-size-sm;
    color: $gray-700;
    line-height: 1.6;
  }
}

.modal-footer {
  background: $gray-50;
  border-top: 1px solid $border-color;

  .btn {
    padding: $spacing-2 $spacing-5;
    font-weight: $font-weight-medium;
    border-radius: $border-radius;
  }

  .btn-light {
    background: $white;
    border-color: $border-color;

    &:hover {
      background: $gray-50;
    }
  }
}
</style>
