<template>
  <div class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-person-vcard me-2"></i>
            Thông tin nhân viên
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body" v-if="employee">
          <div class="employee-profile">
            <!-- Avatar Section -->
            <div class="profile-header">
              <div class="profile-avatar">
                <img
                  v-if="employee.avatar"
                  :src="employee.avatar"
                  :alt="`${employee.first_name} ${employee.last_name}`"
                />
                <span v-else class="avatar-initials">
                  {{ getInitials(employee.first_name, employee.last_name) }}
                </span>
              </div>
              <div class="profile-info">
                <h3 class="profile-name">{{ employee.last_name }} {{ employee.first_name }}</h3>
                <p class="profile-position">{{ employee.position }}</p>
                <span :class="['status-badge', `status-${employee.status}`]">
                  {{ getStatusLabel(employee.status) }}
                </span>
              </div>
            </div>

            <!-- Info Grid -->
            <div class="profile-section">
              <h6 class="section-title">Thông tin cơ bản</h6>
              <div class="info-grid">
                <div class="info-item">
                  <span class="info-label">Mã nhân viên</span>
                  <span class="info-value">{{ employee.employee_code }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Email</span>
                  <span class="info-value">{{ employee.email }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Số điện thoại</span>
                  <span class="info-value">{{ employee.phone || 'Chưa cập nhật' }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Phòng ban</span>
                  <span class="info-value">{{ employee.department }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Ngày vào làm</span>
                  <span class="info-value">{{ formatDate(employee.hire_date) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">Lương cơ bản</span>
                  <span class="info-value">{{ formatCurrency(employee.salary) }}</span>
                </div>
              </div>
            </div>

            <!-- Address Section -->
            <div class="profile-section" v-if="employee.address">
              <h6 class="section-title">Địa chỉ</h6>
              <p class="section-text">{{ employee.address }}</p>
            </div>

            <!-- Emergency Contact Section -->
            <div class="profile-section" v-if="employee.emergency_contact || employee.emergency_phone">
              <h6 class="section-title">Liên hệ khẩn cấp</h6>
              <div class="info-grid">
                <div class="info-item" v-if="employee.emergency_contact">
                  <span class="info-label">Người liên hệ</span>
                  <span class="info-value">{{ employee.emergency_contact }}</span>
                </div>
                <div class="info-item" v-if="employee.emergency_phone">
                  <span class="info-label">Số điện thoại</span>
                  <span class="info-value">{{ employee.emergency_phone }}</span>
                </div>
              </div>
            </div>

            <!-- Notes Section -->
            <div class="profile-section" v-if="employee.notes">
              <h6 class="section-title">Ghi chú</h6>
              <p class="section-text">{{ employee.notes }}</p>
            </div>

            <!-- Timestamps -->
            <div class="profile-footer">
              <span class="timestamp">
                <i class="bi bi-calendar3 me-1"></i>
                Tạo: {{ formatDateTime(employee.created_at) }}
              </span>
              <span class="timestamp" v-if="employee.updated_at !== employee.created_at">
                <i class="bi bi-pencil-square me-1"></i>
                Cập nhật: {{ formatDateTime(employee.updated_at) }}
              </span>
            </div>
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
import { nextTick, onBeforeUnmount } from 'vue';
import type { Employee } from '@/types/employee';
import Modal from 'bootstrap/js/dist/modal';

interface Props {
  employee: Employee | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  'close': [];
}>();

const modalId = 'employeeViewModal';
let modalInstance: Modal | null = null;

// Helper functions
function getInitials(firstName: string, lastName: string): string {
  return `${lastName.charAt(0)}${firstName.charAt(0)}`.toUpperCase();
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    'active': 'Đang làm việc',
    'on-leave': 'Nghỉ phép',
    'inactive': 'Ngừng hoạt động',
    'terminated': 'Đã nghỉ việc'
  };
  return labels[status] || status;
}

function formatDate(dateString: string): string {
  if (!dateString) return 'Chưa cập nhật';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
}

function formatDateTime(dateString: string): string {
  if (!dateString) return 'Chưa cập nhật';
  const date = new Date(dateString);
  return date.toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatCurrency(amount: number): string {
  if (!amount) return 'Chưa cập nhật';
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(amount);
}

// Close modal
function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
  emit('close');
}

// Open modal
function openModal() {
  nextTick(() => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalInstance = new Modal(modalEl);
      modalInstance.show();
    }
  });
}

// Cleanup
onBeforeUnmount(() => {
  if (modalInstance) {
    modalInstance.dispose();
    modalInstance = null;
  }
});

defineExpose({ openModal, closeModal });
</script>

<style scoped lang="scss">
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
  padding: 0;
}

.employee-profile {
  padding: $spacing-5;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: $spacing-5;
  padding-bottom: $spacing-5;
  border-bottom: 1px solid $border-color;
  margin-bottom: $spacing-5;
}

.profile-avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: $gray-200;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: $shadow-md;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .avatar-initials {
    font-size: $font-size-2xl;
    font-weight: $font-weight-bold;
    color: $white;
    background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: $font-size-xl;
  font-weight: $font-weight-bold;
  color: $gray-900;
  margin-bottom: $spacing-1;
}

.profile-position {
  color: $gray-600;
  margin-bottom: $spacing-3;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: $spacing-1 $spacing-3;
  border-radius: 50px;
  font-size: $font-size-xs;
  font-weight: $font-weight-medium;

  &.status-active {
    background: rgba($success, 0.1);
    color: $success;
  }

  &.status-on-leave {
    background: rgba($warning, 0.1);
    color: $warning-dark;
  }

  &.status-inactive {
    background: rgba($gray-400, 0.2);
    color: $gray-600;
  }

  &.status-terminated {
    background: rgba($danger, 0.1);
    color: $danger;
  }
}

.profile-section {
  margin-bottom: $spacing-5;

  &:last-of-type {
    margin-bottom: $spacing-4;
  }
}

.section-title {
  font-size: $font-size-sm;
  font-weight: $font-weight-semibold;
  color: $gray-500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: $spacing-3;
}

.section-text {
  color: $gray-700;
  margin: 0;
  line-height: $line-height-relaxed;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: $spacing-4;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: $spacing-1;
}

.info-label {
  font-size: $font-size-xs;
  color: $gray-500;
  font-weight: $font-weight-medium;
}

.info-value {
  color: $gray-900;
  font-weight: $font-weight-medium;
}

.profile-footer {
  display: flex;
  gap: $spacing-5;
  padding-top: $spacing-4;
  border-top: 1px solid $border-color;
}

.timestamp {
  font-size: $font-size-xs;
  color: $gray-400;
  display: flex;
  align-items: center;

  i {
    font-size: $font-size-sm;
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
