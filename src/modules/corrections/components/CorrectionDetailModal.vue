<template>
  <div 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="correctionDetailLabel" 
    aria-hidden="true" 
    ref="modalElement"
  >
    <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
      <div class="modal-content corr-modal-content">
        <!-- Status Banner -->
        <div v-if="request" class="corr-banner" :class="getBannerClass(request.status)">
          <div class="corr-banner__icon">
            <i :class="getStatusIcon(request.status)"></i>
          </div>
          <div class="corr-banner__text">
            <span class="corr-banner__label">{{ getStatusLabel(request.status) }}</span>
            <span class="corr-banner__sub">
              {{ request.status === 'pending' ? 'Đang chờ xử lý' : `Xử lý lúc ${formatDateTime(request.approved_at || request.updated_at)}` }}
            </span>
          </div>
        </div>

        <!-- Modal Header -->
        <div class="modal-header">
          <div class="d-flex align-items-center gap-3">
            <h5 class="modal-title mb-0" id="correctionDetailLabel">
              Chi tiết yêu cầu điều chỉnh
            </h5>
            <span v-if="request" class="badge bg-light text-secondary font-monospace">
              #{{ request.id.slice(-6).toUpperCase() }}
            </span>
          </div>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        
        <!-- Modal Body -->
        <div class="modal-body" v-if="request">
          <!-- Employee Info -->
          <div class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-person-badge text-primary"></i>
              <span>Thông tin nhân viên</span>
            </div>
            <div class="corr-section__content">
              <div class="d-flex align-items-center gap-3">
                <div class="corr-avatar">
                  {{ getInitials(request.employee_name) }}
                </div>
                <div>
                  <div class="fw-semibold fs-5">{{ request.employee_name }}</div>
                  <div class="text-muted small">
                    <i class="bi bi-hash"></i>{{ request.employee_code }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Date Info -->
          <div class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-calendar-event text-primary"></i>
              <span>Ngày cần điều chỉnh</span>
            </div>
            <div class="corr-section__content">
              <div class="d-flex align-items-center gap-3">
                <div class="corr-date-icon">
                  <i class="bi bi-calendar3"></i>
                </div>
                <div>
                  <div class="fw-semibold fs-5">{{ formatDateFull(request.date) }}</div>
                  <div class="text-muted small text-capitalize">{{ formatWeekday(request.date) }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Time Comparison -->
          <div class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-clock-history text-primary"></i>
              <span>So sánh thời gian</span>
            </div>
            <div class="corr-section__content">
              <div class="row g-3">
                <!-- Original Time -->
                <div class="col-md-5">
                  <div class="corr-time-box corr-time-box--original">
                    <div class="corr-time-box__head">
                      <i class="bi bi-clock"></i> Thời gian gốc
                    </div>
                    <div class="corr-time-box__body">
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="text-muted small"><i class="bi bi-box-arrow-in-right me-1"></i>Giờ vào</span>
                        <span class="fw-bold font-monospace fs-5">{{ request.original_check_in || 'Chưa chấm' }}</span>
                      </div>
                      <div class="d-flex justify-content-between align-items-center">
                        <span class="text-muted small"><i class="bi bi-box-arrow-right me-1"></i>Giờ ra</span>
                        <span class="fw-bold font-monospace fs-5">{{ request.original_check_out || 'Chưa chấm' }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Arrow -->
                <div class="col-md-2 d-flex align-items-center justify-content-center">
                  <i class="bi bi-arrow-right-circle-fill text-primary fs-3"></i>
                </div>

                <!-- Corrected Time -->
                <div class="col-md-5">
                  <div class="corr-time-box corr-time-box--corrected">
                    <div class="corr-time-box__head">
                      <i class="bi bi-clock-fill"></i> Thời gian điều chỉnh
                    </div>
                    <div class="corr-time-box__body">
                      <div class="d-flex justify-content-between align-items-center mb-2">
                        <span class="text-muted small"><i class="bi bi-box-arrow-in-right me-1"></i>Giờ vào</span>
                        <span class="fw-bold font-monospace fs-5 text-primary">{{ request.corrected_check_in }}</span>
                      </div>
                      <div class="d-flex justify-content-between align-items-center">
                        <span class="text-muted small"><i class="bi bi-box-arrow-right me-1"></i>Giờ ra</span>
                        <span class="fw-bold font-monospace fs-5 text-primary">{{ request.corrected_check_out }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Reason -->
          <div class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-chat-left-text text-primary"></i>
              <span>Lý do điều chỉnh</span>
            </div>
            <div class="corr-section__content">
              <div class="corr-reason">
                <i class="bi bi-quote corr-reason__quote"></i>
                <p class="mb-0 ps-4">{{ request.reason }}</p>
              </div>
            </div>
          </div>

          <!-- Attachment (if exists) -->
          <div v-if="request.attachment_url" class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-paperclip text-primary"></i>
              <span>Tệp đính kèm</span>
            </div>
            <div class="corr-section__content">
              <a :href="request.attachment_url" target="_blank" class="corr-attachment">
                <i class="bi bi-file-earmark-arrow-down fs-5"></i>
                <span>Xem tệp đính kèm</span>
                <i class="bi bi-box-arrow-up-right small"></i>
              </a>
            </div>
          </div>

          <!-- Admin Notes (if approved/rejected) -->
          <div v-if="request.status !== 'pending' && request.admin_notes" class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-chat-square-text text-primary"></i>
              <span>Ghi chú từ quản lý</span>
            </div>
            <div class="corr-section__content">
              <div class="d-flex align-items-center gap-3 mb-3">
                <div class="corr-admin-avatar">
                  <i class="bi bi-person-check"></i>
                </div>
                <div>
                  <div class="fw-semibold small">{{ request.approved_by || 'Admin' }}</div>
                  <div class="text-muted" style="font-size: 12px;">{{ formatDateTime(request.approved_at || request.updated_at) }}</div>
                </div>
              </div>
              <div class="bg-light rounded p-3">
                <p class="mb-0 small">{{ request.admin_notes }}</p>
              </div>
            </div>
          </div>

          <!-- Timeline -->
          <div class="corr-section">
            <div class="corr-section__title">
              <i class="bi bi-clock-history text-primary"></i>
              <span>Lịch sử xử lý</span>
            </div>
            <div class="corr-section__content">
              <div class="corr-timeline">
                <div class="corr-timeline__item">
                  <div class="corr-timeline__dot corr-timeline__dot--created"></div>
                  <div class="corr-timeline__info">
                    <div class="fw-medium small">Tạo yêu cầu</div>
                    <div class="text-muted" style="font-size: 12px;">{{ formatDateTime(request.created_at) }}</div>
                  </div>
                </div>
                <div v-if="request.status !== 'pending'" class="corr-timeline__item">
                  <div 
                    class="corr-timeline__dot" 
                    :class="request.status === 'approved' ? 'corr-timeline__dot--approved' : 'corr-timeline__dot--rejected'"
                  ></div>
                  <div class="corr-timeline__info">
                    <div class="fw-medium small">
                      {{ request.status === 'approved' ? 'Đã phê duyệt' : 'Đã từ chối' }}
                    </div>
                    <div class="text-muted" style="font-size: 12px;">{{ formatDateTime(request.approved_at || request.updated_at) }}</div>
                    <div v-if="request.approved_by" class="text-muted fst-italic" style="font-size: 12px;">bởi {{ request.approved_by }}</div>
                  </div>
                </div>
                <div v-else class="corr-timeline__item corr-timeline__item--pending">
                  <div class="corr-timeline__dot corr-timeline__dot--pending"></div>
                  <div class="corr-timeline__info">
                    <div class="fw-medium small">Đang chờ xử lý</div>
                    <div class="text-muted" style="font-size: 12px;">Chưa có quyết định</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">
            <i class="bi bi-x-lg me-1"></i>Đóng
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick }from 'vue';
import { Modal }from 'bootstrap';
import type { CorrectionRequest, CorrectionStatus } from '@/types/correction';

const modalElement = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const request = ref<CorrectionRequest | null>(null);

function handleModalHidden(): void {
  request.value = null;
}

function initModal(): void {
  if (!modalInstance && modalElement.value) {
    modalInstance = new Modal(modalElement.value, {
      backdrop: 'static',
      keyboard: false
    });
    modalElement.value.addEventListener('hidden.bs.modal', handleModalHidden);
  }
}

function resetModal(): void {
  request.value = null;
}

async function openModal(correctionRequest: CorrectionRequest): Promise<void> {
  request.value = correctionRequest;
  
  if (!modalInstance && modalElement.value) {
    initModal();
  }
  
  await nextTick();
  
  if (modalInstance) {
    modalInstance.show();
  }
}

function closeModal(): void {
  if (modalInstance) {
    modalInstance.hide();
  }
}

onMounted(() => {
  initModal();
});

function getInitials(name: string): string {
  if (!name) return '';
  return name.split(' ').map(n => n[0]).slice(-2).join('').toUpperCase();
}

function formatDateFull(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatWeekday(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('vi-VN', { weekday: 'long' });
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function getBannerClass(status: CorrectionStatus): string {
  return { pending: 'corr-banner--pending', approved: 'corr-banner--approved', rejected: 'corr-banner--rejected' }[status];
}

function getStatusIcon(status: CorrectionStatus): string {
  return { pending: 'bi bi-hourglass-split', approved: 'bi bi-check-circle-fill', rejected: 'bi bi-x-circle-fill' }[status];
}

function getStatusLabel(status: CorrectionStatus): string {
  return { pending: 'Đang chờ duyệt', approved: 'Đã được phê duyệt', rejected: 'Đã bị từ chối' }[status];
}

onBeforeUnmount(() => {
  if (modalElement.value) {
    modalElement.value.removeEventListener('hidden.bs.modal', handleModalHidden);
  }
  if (modalInstance) {
    modalInstance.dispose();
    modalInstance = null;
  }
});

defineExpose({ openModal, closeModal, resetModal });
</script>

<style scoped lang="scss">
@import '@/assets/styles/variables';

// ============================================
// All custom classes use "corr-" prefix to avoid Bootstrap conflicts
// ============================================

.corr-modal-content {
  border: none !important;
  border-radius: 16px !important;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25) !important;
}

// Status Banner
.corr-banner {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  border-radius: 16px 16px 0 0;

  &__icon {
    width: 44px;
    height: 44px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.3);
    i { font-size: 22px; }
  }

  &__text {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__label {
    font-size: 16px;
    font-weight: 600;
  }

  &__sub {
    font-size: 13px;
    opacity: 0.9;
  }

  &--pending {
    background: linear-gradient(135deg, $warning 0%, darken($warning, 10%) 100%);
    color: darken($warning, 40%);
  }

  &--approved {
    background: linear-gradient(135deg, $success 0%, darken($success, 10%) 100%);
    color: white;
  }

  &--rejected {
    background: linear-gradient(135deg, $danger 0%, darken($danger, 10%) 100%);
    color: white;
  }
}

// Section Cards
.corr-section {
  background: white;
  border: 1px solid $gray-200;
  border-radius: 12px;
  margin-bottom: 16px;

  &__title {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 14px 18px;
    background: $gray-50;
    border-bottom: 1px solid $gray-100;
    font-size: 13px;
    font-weight: 600;
    color: $gray-700;
    text-transform: uppercase;
    letter-spacing: 0.3px;
    border-radius: 12px 12px 0 0;

    i { font-size: 16px; }
  }

  &__content {
    padding: 18px;
  }
}

// Avatar
.corr-avatar {
  width: 56px;
  height: 56px;
  min-width: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, $primary 0%, darken($primary, 15%) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
}

// Date Icon
.corr-date-icon {
  width: 48px;
  height: 48px;
  min-width: 48px;
  background: rgba($primary, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  i { font-size: 22px; color: $primary; }
}

// Time Boxes
.corr-time-box {
  border-radius: 12px;
  overflow: hidden;

  &__head {
    padding: 12px 16px;
    font-size: 13px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
    i { font-size: 16px; }
  }

  &__body {
    padding: 16px;
  }

  &--original {
    background: $gray-50;
    border: 1px solid $gray-200;
    .corr-time-box__head {
      background: $gray-100;
      color: $gray-600;
    }
  }

  &--corrected {
    background: rgba($primary, 0.03);
    border: 2px solid $primary;
    .corr-time-box__head {
      background: rgba($primary, 0.1);
      color: $primary;
    }
  }
}

// Reason
.corr-reason {
  position: relative;
  padding: 16px 20px;
  background: $gray-50;
  border-radius: 8px;
  border-left: 4px solid $primary;

  &__quote {
    position: absolute;
    top: 12px;
    left: 16px;
    font-size: 24px;
    color: $gray-300;
    opacity: 0.5;
  }

  p {
    font-size: 15px;
    line-height: 1.7;
    color: $gray-700;
  }
}

// Attachment
.corr-attachment {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  background: rgba($primary, 0.05);
  border: 1px solid rgba($primary, 0.2);
  border-radius: 8px;
  color: $primary;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.15s ease;

  &:hover {
    background: rgba($primary, 0.1);
    border-color: $primary;
    color: $primary;
  }
}

// Admin Avatar
.corr-admin-avatar {
  width: 40px;
  height: 40px;
  min-width: 40px;
  background: $gray-100;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  i { font-size: 20px; color: $gray-500; }
}

// Timeline
.corr-timeline {
  position: relative;
  padding-left: 24px;

  &::before {
    content: '';
    position: absolute;
    left: 7px;
    top: 8px;
    bottom: 8px;
    width: 2px;
    background: $gray-200;
  }

  &__item {
    position: relative;
    padding: 8px 0 8px 20px;

    &--pending { opacity: 0.7; }
  }

  &__dot {
    position: absolute;
    left: -24px;
    top: 12px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 3px solid $gray-300;
    background: white;

    &--created {
      border-color: $gray-400;
      background: $gray-400;
    }

    &--approved {
      border-color: $success;
      background: $success;
    }

    &--rejected {
      border-color: $danger;
      background: $danger;
    }

    &--pending {
      border-color: $warning;
      background: white;
      animation: corr-pulse 1.5s infinite;
    }
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
}

@keyframes corr-pulse {
 0%, 100% { box-shadow: 0 0 0 0 rgba($warning, 0.4); }
  50% { box-shadow: 0 0 0 6px rgba($warning, 0); }
}

// Responsive
@media (max-width: 768px) {
  .corr-time-box {
    margin-bottom: 8px;
  }
}
</style>
