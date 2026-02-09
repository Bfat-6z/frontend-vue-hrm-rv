/**
 * @file LeaveView.vue
 * @description Main Leave module view with tab-based navigation
 * Tab 1: Tổng quan (Overview)
 * Tab 2: Lịch (Calendar)
 * Tab 3: Lịch sử (History)
 * Tab 4: Phê duyệt (Approval)
 */

<template>
  <div class="leave-view">
    <!-- Page Header -->
    <div class="leave-view__header">
      <div class="leave-view__header-left">
        <h1 class="leave-view__title">Quản lý nghỉ phép</h1>
        <p class="leave-view__subtitle">Gửi yêu cầu và theo dõi tình trạng nghỉ phép của bạn</p>
      </div>
    </div>

    <!-- Tab Navigation -->
    <LeaveTabs
      v-model:activeTab="activeTab"
      :tabs="tabs"
      :is-admin="isAdmin"
      :pending-count="pendingCount"
      @tab-change="handleTabChange"
    />

    <!-- Tab Content -->
    <div class="leave-view__content">
      <Transition :name="transitionName" mode="out-in">
        <!-- Tab 1: Tổng quan (Overview) -->
        <div v-if="activeTab === 'overview'" key="overview" class="leave-view__tab-panel">
          <LeaveOverviewTab
            :balance-cards="balanceCards"
            :requests="requests"
            @create-request="switchToSubmitTab"
            @view-all="switchToHistoryTab"
          />
        </div>

        <!-- Tab 2: Lịch (Calendar) -->
        <div v-else-if="activeTab === 'calendar'" key="calendar" class="leave-view__tab-panel">
          <LeaveCalendar :requests="requests" />
        </div>

        <!-- Tab 3: Lịch sử (History) -->
        <div v-else-if="activeTab === 'history'" key="history" class="leave-view__tab-panel">
          <LeaveHistoryTable
            :requests="requests"
            :loading="loading"
          />
        </div>

        <!-- Tab 4: Phê duyệt (Approval) -->
        <div v-else-if="activeTab === 'approval'" key="approval" class="leave-view__tab-panel">
          <div v-if="isAdmin">
            <LeaveApprovalList
              :requests="requests"
              :loading="loading"
              @approve="handleApprove"
              @reject="handleReject"
            />
          </div>
          <div v-else class="leave-view__access-restricted">
            <EmptyState
              icon="bi-shield-lock"
              title="Access Restricted"
              subtitle="Only administrators can access the approvals feature"
            />
          </div>
        </div>
      </Transition>
    </div>

    <!-- Create Leave Request Modal -->
    <div
      v-if="showSubmitModal"
      class="leave-view__modal-overlay"
      @click.self="closeSubmitModal"
    >
      <div class="leave-view__modal">
        <div class="leave-view__modal-header">
          <h3>
            <i class="bi bi-calendar-plus"></i>
            Gửi yêu cầu nghỉ phép
          </h3>
          <button class="leave-view__modal-close" @click="closeSubmitModal">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="leave-view__modal-body">
          <div class="leave-view__form-row">
            <div class="leave-view__form-group">
              <label class="leave-view__label">
                Loại nghỉ phép <span class="text-danger">*</span>
              </label>
              <select
                v-model="formData.leave_type"
                class="leave-view__select"
                :class="{ 'is-invalid': errors.leave_type }"
                required
              >
                <option value="">-- Chọn loại nghỉ --</option>
                <option value="annual">Nghỉ phép năm</option>
                <option value="sick">Nghỉ ốm</option>
                <option value="personal">Nghỉ cá nhân</option>
                <option value="wfh">Làm việc từ xa</option>
                <option value="unpaid">Nghỉ không lương</option>
                <option value="other">Khác</option>
              </select>
              <span v-if="errors.leave_type" class="leave-view__error">{{ errors.leave_type }}</span>
            </div>

            <div class="leave-view__form-group">
              <label class="leave-view__label">
                Số ngày nghỉ <span class="text-danger">*</span>
              </label>
              <input
                v-model.number="formData.days_count"
                type="number"
                class="leave-view__input"
                min="1"
                max="30"
                required
              />
            </div>
          </div>

          <div class="leave-view__form-row">
            <div class="leave-view__form-group">
              <label class="leave-view__label">
                Ngày bắt đầu <span class="text-danger">*</span>
              </label>
              <input
                v-model="formData.start_date"
                type="date"
                class="leave-view__input"
                :min="today"
                required
              />
            </div>

            <div class="leave-view__form-group">
              <label class="leave-view__label">
                Ngày kết thúc <span class="text-danger">*</span>
              </label>
              <input
                v-model="formData.end_date"
                type="date"
                class="leave-view__input"
                :min="formData.start_date || today"
                required
              />
            </div>
          </div>

          <div class="leave-view__form-group">
            <label class="leave-view__label">
              Lý do nghỉ phép <span class="text-danger">*</span>
            </label>
            <textarea
              v-model="formData.reason"
              class="leave-view__textarea"
              rows="4"
              placeholder="Vui lòng nêu rõ lý do nghỉ phép..."
              required
            ></textarea>
            <span v-if="errors.reason" class="leave-view__error">{{ errors.reason }}</span>
          </div>

          <!-- Leave Balance Preview -->
          <div class="leave-view__balance-preview">
            <h4>
              <i class="bi bi-info-circle"></i>
              Kiểm tra số ngày phép
            </h4>
            <div class="leave-view__balance-cards">
              <div
                v-for="balance in balancePreview"
                :key="balance.type"
                class="leave-view__balance-card"
                :class="{
                  'leave-view__balance-card--warning': balance.available < formData.days_count,
                  'leave-view__balance-card--ok': balance.available >= formData.days_count
                }"
              >
                <span class="leave-view__balance-type">{{ balance.label }}</span>
                <span class="leave-view__balance-value">{{ balance.available }} ngày</span>
              </div>
            </div>
          </div>

          <div class="leave-view__modal-footer">
            <button type="button" class="leave-view__btn leave-view__btn--secondary" @click="closeSubmitModal">
              Hủy
            </button>
            <button
              type="submit"
              class="leave-view__btn leave-view__btn--primary"
              :disabled="submitting || !isFormValid"
            >
              <span v-if="submitting" class="leave-view__spinner"></span>
              <i v-else class="bi bi-send"></i>
              {{ submitting ? 'Đang gửi...' : 'Gửi yêu cầu' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue';
import { useLeaveRequests } from '@/composables/useLeaveRequests';
import { useAuth } from '@/composables/useAuth';
import type { CreateLeaveRequestData, LeaveBalance } from '@/types/leave';

// Components
import LeaveTabs from '../components/LeaveTabs.vue';
import LeaveOverviewTab from '../components/LeaveOverviewTab.vue';
import LeaveCalendar from '../components/LeaveCalendar.vue';
import LeaveHistoryTable from '../components/LeaveHistoryTable.vue';
import LeaveApprovalList from '../components/LeaveApprovalList.vue';
import EmptyState from '@/modules/shared/components/EmptyState.vue';

const {
  requests,
  loading,
  fetchRequests,
  createRequest,
  approveRequest,
  rejectRequest
} = useLeaveRequests();

const { isAdmin } = useAuth();

// Tab state
const activeTab = ref('overview');
const transitionName = ref('slide-left');
const showSubmitModal = ref(false);
const submitting = ref(false);

// Form data
const today = new Date().toISOString().split('T')[0];

const formData = reactive({
  leave_type: '' as string,
  start_date: '',
  end_date: '',
  days_count: 1,
  reason: ''
});

const errors = reactive({
  leave_type: '',
  reason: ''
});

// Balance cards configuration
const balanceCards = ref<LeaveBalance[]>([
  {
    type: 'annual',
    label: 'Nghỉ phép năm',
    icon: 'bi-calendar3',
    iconBg: 'rgba(59, 130, 246, 0.1)',
    iconColor: '#3b82f6',
    colorTheme: 'primary',
    total: 15,
    used: 4,
    available: 11
  },
  {
    type: 'sick',
    label: 'Nghỉ ốm',
    icon: 'bi-heart-pulse',
    iconBg: 'rgba(239, 68, 68, 0.1)',
    iconColor: '#ef4444',
    colorTheme: 'danger',
    total: 10,
    used: 2,
    available: 8
  },
  {
    type: 'personal',
    label: 'Nghỉ cá nhân',
    icon: 'bi-person',
    iconBg: 'rgba(16, 185, 129, 0.1)',
    iconColor: '#10b981',
    colorTheme: 'success',
    total: 3,
    used: 1,
    available: 2
  },
  {
    type: 'wfh',
    label: 'Làm việc từ xa',
    icon: 'bi-house',
    iconBg: 'rgba(245, 158, 11, 0.1)',
    iconColor: '#f59e0b',
    colorTheme: 'warning',
    total: 12,
    used: 3,
    available: 9
  }
]);

// Tab configuration
const tabs = computed(() => [
  { id: 'overview', label: 'Tổng quan', icon: 'bi-speedometer2' },
  { id: 'calendar', label: 'Lịch', icon: 'bi-calendar3' },
  { id: 'history', label: 'Lịch sử', icon: 'bi-clock-history' },
  { id: 'approval', label: 'Phê duyệt', icon: 'bi-clipboard-check', adminOnly: true }
]);

// Computed
const pendingCount = computed(() => {
  return requests.value.filter(r => r.status === 'pending').length;
});

const pendingRequests = computed(() => {
  return requests.value.filter(r => r.status === 'pending');
});

const balancePreview = computed(() => {
  return balanceCards.value.filter(b => b.type === formData.leave_type);
});

const isFormValid = computed(() => {
  return formData.leave_type &&
    formData.start_date &&
    formData.end_date &&
    formData.days_count > 0 &&
    formData.reason.trim().length >= 10;
});

// Handle tab change with animation direction
function handleTabChange(tabId: string) {
  const tabOrder = ['overview', 'calendar', 'history', 'approval'];
  const currentIndex = tabOrder.indexOf(activeTab.value);
  const newIndex = tabOrder.indexOf(tabId);

  transitionName.value = newIndex > currentIndex ? 'slide-left' : 'slide-right';
  activeTab.value = tabId;
}

function switchToSubmitTab() {
  showSubmitModal.value = true;
}

function switchToHistoryTab() {
  handleTabChange('history');
}

function closeSubmitModal() {
  showSubmitModal.value = false;
  resetForm();
}

function resetForm() {
  formData.leave_type = '';
  formData.start_date = '';
  formData.end_date = '';
  formData.days_count = 1;
  formData.reason = '';
  errors.leave_type = '';
  errors.reason = '';
}

function validateForm(): boolean {
  let isValid = true;
  errors.leave_type = '';
  errors.reason = '';

  if (!formData.leave_type) {
    errors.leave_type = 'Vui lòng chọn loại nghỉ phép';
    isValid = false;
  }

  if (!formData.reason.trim()) {
    errors.reason = 'Vui lòng nhập lý do nghỉ phép';
    isValid = false;
  } else if (formData.reason.trim().length < 10) {
    errors.reason = 'Lý do phải có ít nhất 10 ký tự';
    isValid = false;
  }

  return isValid;
}

async function handleSubmit() {
  if (!validateForm()) return;

  submitting.value = true;

  const data: CreateLeaveRequestData = {
    employee_id: 'current-user-id',
    leave_type: formData.leave_type as any,
    start_date: formData.start_date,
    end_date: formData.end_date,
    days_count: formData.days_count,
    reason: formData.reason.trim()
  };

  const success = await createRequest(data);

  if (success) {
    closeSubmitModal();
  }

  submitting.value = false;
}

async function handleApprove(id: string) {
  const success = await approveRequest(id);
  if (success) {
    await fetchRequests();
  }
}

async function handleReject(id: string, reason: string) {
  const success = await rejectRequest(id, reason);
  if (success) {
    await fetchRequests();
  }
}

onMounted(() => {
  fetchRequests();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-view {
  animation: fade-in 0.3s ease;
}

.leave-view__header {
  margin-bottom: $spacing-6;
}

.leave-view__title {
  font-size: 28px;
  font-weight: 700;
  color: $gray-900;
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.leave-view__subtitle {
  font-size: 15px;
  color: $gray-600;
  margin: 0;
  line-height: 1.5;
}

.leave-view__content {
  position: relative;
  min-height: 400px;
}

.leave-view__tab-panel {
  width: 100%;
}

.leave-view__access-restricted {
  padding: $spacing-12 $spacing-6;
}

// Modal styles
.leave-view__modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba($black, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: $z-modal;
  animation: fade-in 0.2s ease;
  padding: $spacing-4;
}

.leave-view__modal {
  background: $white;
  border-radius: $border-radius-lg;
  width: 100%;
  max-width: 640px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: $shadow-xl;
  animation: slide-up 0.3s ease;
}

.leave-view__modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: $spacing-4 $spacing-5;
  border-bottom: 1px solid $border-color;

  h3 {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $gray-900;
    margin: 0;

    i {
      color: $primary;
    }
  }
}

.leave-view__modal-close {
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

.leave-view__modal-body {
  padding: $spacing-5;
}

.leave-view__form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-4;
  margin-bottom: $spacing-4;

  @include media-breakpoint-down(sm) {
    grid-template-columns: 1fr;
  }
}

.leave-view__form-group {
  margin-bottom: $spacing-4;
}

.leave-view__label {
  display: block;
  font-size: $font-size-sm;
  font-weight: 500;
  color: $gray-700;
  margin-bottom: $spacing-2;
}

.leave-view__input,
.leave-view__select,
.leave-view__textarea {
  width: 100%;
  padding: $spacing-3 $spacing-4;
  border: 1px solid $border-color;
  border-radius: $border-radius;
  font-size: $font-size-sm;
  transition: all $transition-fast;

  &:focus {
    outline: none;
    border-color: $primary;
    box-shadow: 0 0 0 3px rgba($primary, 0.1);
  }

  &.is-invalid {
    border-color: $danger;
  }
}

.leave-view__textarea {
  resize: vertical;
  min-height: 100px;
}

.leave-view__error {
  display: block;
  font-size: $font-size-xs;
  color: $danger;
  margin-top: $spacing-1;
}

.leave-view__balance-preview {
  background: $gray-50;
  border-radius: $border-radius;
  padding: $spacing-4;
  margin-bottom: $spacing-5;

  h4 {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-sm;
    font-weight: 600;
    color: $gray-700;
    margin: 0 0 $spacing-3 0;

    i {
      color: $info;
    }
  }
}

.leave-view__balance-cards {
  display: flex;
  gap: $spacing-3;
  flex-wrap: wrap;
}

.leave-view__balance-card {
  display: flex;
  flex-direction: column;
  padding: $spacing-3 $spacing-4;
  border-radius: $border-radius;
  background: $white;
  border: 1px solid $border-color;
  min-width: 140px;

  &--ok {
    border-color: $success;
    background: rgba($success, 0.05);
  }

  &--warning {
    border-color: $warning;
    background: rgba($warning, 0.05);
  }
}

.leave-view__balance-type {
  font-size: $font-size-xs;
  color: $gray-500;
}

.leave-view__balance-value {
  font-size: $font-size-lg;
  font-weight: 600;
  color: $gray-900;
}

.leave-view__modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: $spacing-3;
  padding: $spacing-4 $spacing-5;
  border-top: 1px solid $border-color;
  background: $gray-50;
}

.leave-view__btn {
  display: flex;
  align-items: center;
  gap: $spacing-2;
  padding: $spacing-3 $spacing-5;
  border-radius: $border-radius;
  font-size: $font-size-sm;
  font-weight: 500;
  cursor: pointer;
  transition: all $transition-fast;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  &--primary {
    background: $primary;
    border: 1px solid $primary;
    color: white;

    &:hover:not(:disabled) {
      background: darken($primary, 5%);
      border-color: darken($primary, 5%);
    }
  }

  &--secondary {
    background: $white;
    border: 1px solid $border-color;
    color: $gray-700;

    &:hover:not(:disabled) {
      background: $gray-50;
    }
  }

  i {
    font-size: 16px;
  }
}

.leave-view__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid currentColor;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

// Tab transitions
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s ease;
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.slide-right-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

@keyframes spin {
  to {
    transform: rotate(360deg);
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
