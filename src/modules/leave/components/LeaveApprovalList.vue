<template>
  <div class="leave-approval">
    <!-- Header -->
    <div class="leave-approval__header">
      <div class="leave-approval__header-left">
        <h3 class="leave-approval__title">
          <i class="bi bi-clipboard-check"></i>
          Phê duyệt yêu cầu
        </h3>
        <p class="leave-approval__subtitle">Xem và xử lý các yêu cầu nghỉ phép chờ duyệt</p>
      </div>
      <div class="leave-approval__header-right">
        <div class="leave-approval__stats">
          <span class="leave-approval__stats-item leave-approval__stats-item--pending">
            <i class="bi bi-clock"></i>
            {{ pendingCount }} chờ duyệt
          </span>
        </div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="leave-approval__skeleton">
      <div v-for="n in 3" :key="n" class="leave-approval__skeleton-card">
        <div class="leave-approval__skeleton-row">
          <div class="leave-approval__skeleton-cell leave-approval__skeleton-cell--avatar"></div>
          <div class="leave-approval__skeleton-cell leave-approval__skeleton-cell--large"></div>
          <div class="leave-approval__skeleton-cell leave-approval__skeleton-cell--badge"></div>
        </div>
        <div class="leave-approval__skeleton-row">
          <div class="leave-approval__skeleton-cell leave-approval__skeleton-cell--full"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else-if="pendingRequests.length === 0" class="leave-approval__empty">
      <EmptyState
        icon="bi-check-circle"
        title="Không có yêu cầu chờ duyệt"
        subtitle="Tất cả yêu cầu nghỉ phép đã được xử lý"
      />
    </div>

    <!-- Approval List -->
    <div v-else class="leave-approval__list">
      <TransitionGroup name="list">
        <div
          v-for="request in pendingRequests"
          :key="request.id"
          class="leave-approval__card"
        >
          <!-- Card Header -->
          <div class="leave-approval__card-header">
            <div class="leave-approval__employee">
              <div class="leave-approval__avatar">
                {{ getInitials(request.employee_name) }}
              </div>
              <div class="leave-approval__employee-info">
                <span class="leave-approval__employee-name">{{ request.employee_name }}</span>
                <span class="leave-approval__employee-code">{{ request.employee_code }} · {{ request.department }}</span>
              </div>
            </div>
            <div class="leave-approval__card-badge">
              <span :class="['leave-approval__type-badge', `type-${request.leave_type}`]">
                {{ getLeaveTypeLabel(request.leave_type) }}
              </span>
            </div>
          </div>

          <!-- Card Body -->
          <div class="leave-approval__card-body">
            <div class="leave-approval__card-details">
              <div class="leave-approval__detail">
                <i class="bi bi-calendar-event"></i>
                <div class="leave-approval__detail-content">
                  <span class="leave-approval__detail-label">Ngày bắt đầu</span>
                  <span class="leave-approval__detail-value">{{ formatDate(request.start_date) }}</span>
                </div>
              </div>
              <div class="leave-approval__detail">
                <i class="bi bi-calendar-x"></i>
                <div class="leave-approval__detail-content">
                  <span class="leave-approval__detail-label">Ngày kết thúc</span>
                  <span class="leave-approval__detail-value">{{ formatDate(request.end_date) }}</span>
                </div>
              </div>
              <div class="leave-approval__detail">
                <i class="bi bi-calendar-range"></i>
                <div class="leave-approval__detail-content">
                  <span class="leave-approval__detail-label">Số ngày</span>
                  <span class="leave-approval__detail-value">{{ request.days_count }} ngày</span>
                </div>
              </div>
            </div>
            <div v-if="request.reason" class="leave-approval__reason">
              <div class="leave-approval__reason-header">
                <i class="bi bi-chat-text"></i>
                Lý do
              </div>
              <p class="leave-approval__reason-text">{{ request.reason }}</p>
            </div>
          </div>

          <!-- Card Footer -->
          <div class="leave-approval__card-footer">
            <div class="leave-approval__card-date">
              <i class="bi bi-clock-history"></i>
              Gửi ngày {{ formatDate(request.created_at) }}
            </div>
            <div class="leave-approval__actions">
              <button
                class="leave-approval__btn leave-approval__btn--reject"
                :disabled="processingId === request.id"
                @click="openRejectModal(request)"
              >
                <i class="bi bi-x-lg"></i>
                Từ chối
              </button>
              <button
                class="leave-approval__btn leave-approval__btn--approve"
                :disabled="processingId === request.id"
                @click="handleApprove(request.id)"
              >
                <span v-if="processingId === request.id" class="leave-approval__spinner"></span>
                <i v-else class="bi bi-check-lg"></i>
                Phê duyệt
              </button>
            </div>
          </div>

          <!-- Processing Overlay -->
          <div v-if="processingId === request.id" class="leave-approval__processing">
            <div class="leave-approval__processing-content">
              <span class="leave-approval__spinner leave-approval__spinner--large"></span>
              <span>Đang xử lý...</span>
            </div>
          </div>
        </div>
      </TransitionGroup>
    </div>

    <!-- Reject Confirmation Modal -->
    <div
      v-if="isRejectModalVisible"
      class="leave-approval__modal-overlay"
      @click.self="closeRejectModal"
    >
      <div class="leave-approval__modal">
        <div class="leave-approval__modal-header">
          <h4>
            <i class="bi bi-x-circle text-danger"></i>
            Từ chối yêu cầu
          </h4>
          <button class="leave-approval__modal-close" @click="closeRejectModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <div class="leave-approval__modal-body">
          <p class="leave-approval__modal-text">
            Bạn có chắc chắn muốn từ chối yêu cầu nghỉ phép của
            <strong>{{ selectedRequest?.employee_name }}</strong>?
          </p>
          <div class="leave-approval__form-group">
            <label class="leave-approval__form-label">
              Lý do từ chối <span class="text-danger">*</span>
            </label>
            <textarea
              v-model="rejectReason"
              class="leave-approval__form-textarea"
              rows="3"
              placeholder="Nhập lý do từ chối..."
            ></textarea>
          </div>
        </div>
        <div class="leave-approval__modal-footer">
          <button class="leave-approval__btn leave-approval__btn--secondary" @click="closeRejectModal">
            Hủy
          </button>
          <button
            class="leave-approval__btn leave-approval__btn--reject"
            :disabled="!rejectReason.trim() || processing"
            @click="handleReject"
          >
            <span v-if="processing" class="leave-approval__spinner"></span>
            <i v-else class="bi bi-x-circle"></i>
            Từ chối
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import EmptyState from '@/modules/shared/components/EmptyState.vue';
import type { LeaveRequest } from '@/types/leave';

interface Props {
  requests: LeaveRequest[];
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
});

const emit = defineEmits<{
  approve: [id: string];
  reject: [id: string, reason: string];
}>();

const processingId = ref<string | null>(null);
const processing = ref(false);
const isRejectModalVisible = ref(false);
const selectedRequest = ref<LeaveRequest | null>(null);
const rejectReason = ref('');

const pendingRequests = computed(() => {
  return props.requests.filter(r => r.status === 'pending');
});

const pendingCount = computed(() => pendingRequests.value.length);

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

async function handleApprove(id: string) {
  processingId.value = id;
  emit('approve', id);
  // Simulate API call delay for UX
  await new Promise(resolve => setTimeout(resolve, 500));
  processingId.value = null;
}

function openRejectModal(request: LeaveRequest) {
  selectedRequest.value = request;
  rejectReason.value = '';
  isRejectModalVisible.value = true;
}

function closeRejectModal() {
  isRejectModalVisible.value = false;
  selectedRequest.value = null;
  rejectReason.value = '';
}

async function handleReject() {
  if (!selectedRequest.value || !rejectReason.value.trim()) return;

  processing.value = true;
  emit('reject', selectedRequest.value.id, rejectReason.value.trim());

  // Simulate API call delay for UX
  await new Promise(resolve => setTimeout(resolve, 500));
  processing.value = false;
  closeRejectModal();
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-approval {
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

    @include media-breakpoint-down(sm) {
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

  &__stats {
    display: flex;
    gap: $spacing-3;
  }

  &__stats-item {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    padding: $spacing-2 $spacing-3;
    border-radius: $border-radius;
    font-size: $font-size-sm;
    font-weight: 500;

    i {
      font-size: 16px;
    }

    &--pending {
      background: rgba($warning, 0.1);
      color: darken($warning, 10%);
    }
  }

  &__list {
    padding: $spacing-4;
  }

  &__card {
    background: $white;
    border: 1px solid $border-color;
    border-radius: $border-radius-lg;
    margin-bottom: $spacing-4;
    transition: all $transition-fast;
    position: relative;
    overflow: hidden;

    &:last-child {
      margin-bottom: 0;
    }

    &:hover {
      border-color: $primary;
      box-shadow: $shadow-md;
    }
  }

  &__card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-4;
    border-bottom: 1px solid $border-color;
    background: $gray-50;
  }

  &__employee {
    display: flex;
    align-items: center;
    gap: $spacing-3;
  }

  &__avatar {
    width: 48px;
    height: 48px;
    border-radius: $border-radius;
    background: linear-gradient(135deg, $primary 0%, $primary-dark 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: $font-size-base;
    font-weight: 600;
    flex-shrink: 0;
  }

  &__employee-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__employee-name {
    font-size: $font-size-base;
    font-weight: 600;
    color: $gray-900;
  }

  &__employee-code {
    font-size: $font-size-xs;
    color: $gray-500;
  }

  &__type-badge {
    display: inline-flex;
    padding: 6px 12px;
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

  &__card-body {
    padding: $spacing-4;
  }

  &__card-details {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: $spacing-4;
    margin-bottom: $spacing-4;

    @include media-breakpoint-down(sm) {
      grid-template-columns: 1fr;
    }
  }

  &__detail {
    display: flex;
    align-items: flex-start;
    gap: $spacing-3;

    i {
      font-size: 18px;
      color: $gray-400;
      margin-top: 2px;
    }
  }

  &__detail-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__detail-label {
    font-size: $font-size-xs;
    color: $gray-500;
  }

  &__detail-value {
    font-size: $font-size-sm;
    font-weight: 500;
    color: $gray-800;
  }

  &__reason {
    background: $gray-50;
    border-radius: $border-radius;
    padding: $spacing-3;

    &-header {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      font-size: $font-size-xs;
      font-weight: 600;
      color: $gray-600;
      margin-bottom: $spacing-2;

      i {
        font-size: 14px;
      }
    }

    &-text {
      font-size: $font-size-sm;
      color: $gray-700;
      margin: 0;
      line-height: 1.6;
    }
  }

  &__card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $spacing-4;
    border-top: 1px solid $border-color;
    background: $gray-50;
  }

  &__card-date {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-xs;
    color: $gray-500;

    i {
      font-size: 14px;
    }
  }

  &__actions {
    display: flex;
    gap: $spacing-3;
  }

  &__btn {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    padding: $spacing-2 $spacing-4;
    border: none;
    border-radius: $border-radius;
    font-size: $font-size-sm;
    font-weight: 500;
    cursor: pointer;
    transition: all $transition-fast;

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    &--approve {
      background: $success;
      color: white;

      &:hover:not(:disabled) {
        background: darken($success, 5%);
        transform: translateY(-1px);
      }
    }

    &--reject {
      background: $white;
      border: 1px solid $danger;
      color: $danger;

      &:hover:not(:disabled) {
        background: rgba($danger, 0.05);
        transform: translateY(-1px);
      }
    }

    &--secondary {
      background: $gray-100;
      color: $gray-700;
      border: 1px solid $border-color;

      &:hover {
        background: $gray-200;
      }
    }
  }

  &__spinner {
    width: 14px;
    height: 14px;
    border: 2px solid currentColor;
    border-top-color: transparent;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;

    &--large {
      width: 20px;
      height: 20px;
    }
  }

  &__processing {
    position: absolute;
    inset: 0;
    background: rgba($white, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;

    &-content {
      display: flex;
      align-items: center;
      gap: $spacing-3;
      font-size: $font-size-sm;
      font-weight: 500;
      color: $gray-700;
    }
  }

  // Empty State
  &__empty {
    padding: $spacing-12 $spacing-6;
  }

  // Skeleton
  &__skeleton {
    padding: $spacing-5;
  }

  &__skeleton-card {
    background: $white;
    border: 1px solid $border-color;
    border-radius: $border-radius-lg;
    margin-bottom: $spacing-4;
    padding: $spacing-4;
  }

  &__skeleton-row {
    display: flex;
    gap: $spacing-3;
    margin-bottom: $spacing-4;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__skeleton-cell {
    background: linear-gradient(90deg, $gray-100 0%, $gray-200 50%, $gray-100 100%);
    background-size: 200% 100%;
    animation: shimmer 1.5s infinite;
    border-radius: 4px;

    &--avatar { width: 48px; height: 48px; flex-shrink: 0; border-radius: $border-radius; }
    &--large { flex: 1; height: 20px; width: 150px; }
    &--badge { width: 100px; height: 28px; }
    &--full { flex: 1; height: 60px; }
  }

  // Modal
  &__modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba($black, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: $z-modal;
    animation: fade-in 0.2s ease;
  }

  &__modal {
    background: $white;
    border-radius: $border-radius-lg;
    width: 100%;
    max-width: 480px;
    box-shadow: $shadow-xl;
    animation: slide-up 0.3s ease;

    &-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: $spacing-4 $spacing-5;
      border-bottom: 1px solid $border-color;

      h4 {
        display: flex;
        align-items: center;
        gap: $spacing-2;
        font-size: $font-size-lg;
        font-weight: 600;
        color: $gray-900;
        margin: 0;
      }
    }

    &-close {
      background: none;
      border: none;
      font-size: 20px;
      color: $gray-500;
      cursor: pointer;
      padding: $spacing-1;
      line-height: 1;
      transition: color $transition-fast;

      &:hover {
        color: $gray-700;
      }
    }

    &-body {
      padding: $spacing-5;
    }

    &-text {
      font-size: $font-size-sm;
      color: $gray-700;
      margin: 0 0 $spacing-4 0;
    }

    &-footer {
      display: flex;
      justify-content: flex-end;
      gap: $spacing-3;
      padding: $spacing-4 $spacing-5;
      border-top: 1px solid $border-color;
      background: $gray-50;
    }
  }

  &__form {
    &-group {
      margin-bottom: $spacing-4;
    }

    &-label {
      display: block;
      font-size: $font-size-sm;
      font-weight: 500;
      color: $gray-700;
      margin-bottom: $spacing-2;
    }

    &-textarea {
      width: 100%;
      padding: $spacing-3;
      border: 1px solid $border-color;
      border-radius: $border-radius;
      font-size: $font-size-sm;
      resize: vertical;
      min-height: 80px;
      transition: all $transition-fast;

      &:focus {
        outline: none;
        border-color: $primary;
        box-shadow: 0 0 0 3px rgba($primary, 0.1);
      }
    }
  }
}

// List transition
.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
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
