/**
 * @file AttendanceView.vue
 * @description Attendance management view with standardized layout
 */

<template>
  <div class="attendance-view">
    <!-- Page Header -->
    <PageHeader
      title="Chấm công & Nghỉ phép"
      subtitle="Theo dõi chấm công và quản lý yêu cầu nghỉ phép"
      icon="bi-clock"
    >
      <template #actions>
        <button class="btn btn-outline-primary" @click="handleExport">
          <i class="bi bi-download"></i>
          Xuất báo cáo
        </button>
      </template>
    </PageHeader>

    <!-- Summary Cards -->
    <AttendanceSummaryCards :stats="stats" />

    <!-- Tab Navigation -->
    <PageTabs
      v-model:activeTab="activeTab"
      :tabs="tabs"
      :pending-count="pendingCorrectionsCount"
      @tab-change="handleTabChange"
    />

    <!-- Content Area -->
    <div class="tab-content-area">
      <Transition :name="transitionName" mode="out-in">
        <!-- Tab 1: Today (Vào/Ra) -->
        <div v-if="activeTab === 'today'" key="today" class="tab-panel">
          <div class="content-layout">
            <!-- Left Sidebar -->
            <div class="left-sidebar">
              <AttendanceCheckInWidget />
              <AttendanceCalendar />
            </div>

            <!-- Main Content -->
            <div class="main-content">
              <AttendanceEmployeeList
                :attendances="filteredAttendances"
                :loading="loading"
                @view="openDetailModal"
              />
            </div>
          </div>
        </div>

        <!-- Tab 2: History -->
        <div v-else-if="activeTab === 'history'" key="history" class="tab-panel">
          <div class="card">
            <div class="card-header">
              <h6 class="mb-0">Lịch sử chấm công</h6>
            </div>
            <div class="card-body">
              <AttendanceEmployeeList
                :attendances="filteredAttendances"
                :loading="loading"
                @view="openDetailModal"
              />
            </div>
          </div>
        </div>

        <!-- Tab 3: Shifts (Quản lý ca làm) -->
        <div v-else-if="activeTab === 'shifts'" key="shifts" class="tab-panel">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h6 class="mb-0">Quản lý ca làm việc</h6>
              <button class="btn btn-primary btn-sm" @click="openCreateShiftModal">
                <i class="bi bi-plus-lg"></i>
                Tạo ca mới
              </button>
            </div>
            <div class="card-body">
              <ShiftList
                :shifts="shifts"
                :loading="shiftsLoading"
                @create="openCreateShiftModal"
                @edit="openEditShiftModal"
                @assign="handleAssignShift"
                @delete="handleDeleteShift"
              />
            </div>
          </div>
        </div>

        <!-- Tab 4: Corrections (Yêu cầu điều chỉnh) -->
        <div v-else-if="activeTab === 'corrections'" key="corrections" class="tab-panel">
          <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
              <h6 class="mb-0">Yêu cầu điều chỉnh chấm công</h6>
              <button class="btn btn-primary btn-sm" @click="openCorrectionForm">
                <i class="bi bi-plus-lg"></i>
                Tạo yêu cầu
              </button>
            </div>
            <div class="card-body">
              <CorrectionList
                :corrections="corrections"
                :loading="correctionsLoading"
                :is-admin="isAdmin"
                @approve="handleApproveCorrection"
                @view="handleViewCorrection"
              />
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Attendance Detail Modal -->
    <AttendanceDetailModal
      v-model:modelValue="isDetailModalOpen"
      :attendance="selectedAttendance"
    />

    <!-- Shift Form Modal -->
    <ShiftFormModal
      ref="shiftFormModalRef"
      :is-edit="isEditingShift"
      :shift="selectedShift"
      @submit="handleShiftSubmit"
    />

    <!-- Correction Request Form Modal -->
    <CorrectionRequestFormModal
      ref="correctionFormModalRef"
      @submit="handleCorrectionSubmit"
    />

    <!-- Correction Detail Modal -->
    <div 
      v-if="selectedCorrection"
      class="modal fade show"
      style="display: block; background: rgba(0,0,0,0.5);"
      @click.self="selectedCorrection = null"
    >
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Chi tiết yêu cầu điều chỉnh</h5>
            <button type="button" class="btn-close" @click="selectedCorrection = null"></button>
          </div>
          <div class="modal-body">
            <div class="detail-item">
              <label>Nhân viên:</label>
              <span>{{ selectedCorrection.employee_name }}</span>
            </div>
            <div class="detail-item">
              <label>Ngày chấm công:</label>
              <span>{{ selectedCorrection.date }}</span>
            </div>
            <div class="detail-item">
              <label>Loại yêu cầu:</label>
              <span>{{ getCorrectionTypeLabel(selectedCorrection) }}</span>
            </div>
            <div class="detail-item">
              <label>Lý do:</label>
              <span>{{ selectedCorrection.reason }}</span>
            </div>
            <div class="detail-item">
              <label>Trạng thái:</label>
              <span :class="['badge', getStatusBadgeClass(selectedCorrection.status)]">
                {{ getStatusLabel(selectedCorrection.status) }}
              </span>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="selectedCorrection = null">Đóng</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Shift Assignment Modal -->
    <ShiftAssignmentModal
      ref="shiftAssignmentModalRef"
      :shift="selectedShiftForAssignment"
      @save="handleSaveShiftAssignment"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAttendance } from '@/composables/useAttendance';
import { useShifts } from '@/composables/useShifts';
import { useCorrections } from '@/composables/useCorrections';
import { useAuth } from '@/composables/useAuth';
import type { Attendance } from '@/types/attendance';
import type { Shift, CreateShiftData, UpdateShiftData } from '@/types/shift';
import type { CorrectionRequest, CreateCorrectionData } from '@/types/correction';

// Shared components
import PageHeader from '@/modules/shared/components/PageHeader.vue';
import PageTabs, { type TabItem } from '@/modules/shared/components/PageTabs.vue';

// Module components
import AttendanceSummaryCards from '@/modules/attendance/components/AttendanceSummaryCards.vue';
import AttendanceCheckInWidget from '@/modules/attendance/components/AttendanceCheckInWidget.vue';
import AttendanceCalendar from '@/modules/attendance/components/AttendanceCalendar.vue';
import AttendanceEmployeeList from '@/modules/attendance/components/AttendanceEmployeeList.vue';
import AttendanceDetailModal from '@/modules/attendance/components/AttendanceDetailModal.vue';
import ShiftList from '@/modules/shifts/components/ShiftList.vue';
import ShiftFormModal from '@/modules/shifts/components/ShiftFormModal.vue';
import CorrectionList from '@/modules/corrections/components/CorrectionList.vue';
import CorrectionRequestFormModal from '@/modules/corrections/components/CorrectionRequestFormModal.vue';
import ShiftAssignmentModal from '@/modules/shifts/components/ShiftAssignmentModal.vue';

const {
  filteredAttendances,
  loading,
  stats,
  fetchAttendances
} = useAttendance();

const {
  shifts,
  loading: shiftsLoading,
  fetchShifts,
  createShift,
  updateShift,
  deleteShift
} = useShifts();

const {
  corrections,
  loading: correctionsLoading,
  fetchCorrections,
  createCorrection,
  approveCorrection
} = useCorrections();

const { isAdmin } = useAuth();
const route = useRoute();

// Tab state
const activeTab = ref<'today' | 'history' | 'shifts' | 'corrections'>('today');
const transitionName = ref('slide-left');

// Tab configuration
const tabs = computed<TabItem[]>(() => [
  { id: 'today', label: 'Vào/Ra', icon: 'bi-box-arrow-in-right' },
  { id: 'history', label: 'Lịch sử chấm công', icon: 'bi-clock-history' },
  { id: 'shifts', label: 'Quản lý ca làm', icon: 'bi-calendar3' },
  { id: 'corrections', label: 'Yêu cầu điều chỉnh', icon: 'bi-pencil-square', badge: pendingCorrectionsCount.value }
]);

const pendingCorrectionsCount = computed(() => {
  return corrections.value.filter(r => r.status === 'pending').length;
});

// Watch route changes to update active tab
watch(() => route.meta.activeTab, (newTab) => {
  if (newTab && typeof newTab === 'string') {
    const tabOrder = ['today', 'history', 'shifts', 'corrections'];
    const currentIndex = tabOrder.indexOf(activeTab.value);
    const newIndex = tabOrder.indexOf(newTab);
    transitionName.value = newIndex > currentIndex ? 'slide-left' : 'slide-right';
    activeTab.value = newTab as 'today' | 'history' | 'shifts' | 'corrections';
  }
}, { immediate: true });

// Modal state
const isDetailModalOpen = ref(false);
const selectedAttendance = ref<Attendance | null>(null);
const shiftFormModalRef = ref<InstanceType<typeof ShiftFormModal> | null>(null);
const isEditingShift = ref(false);
const selectedShift = ref<Shift | null>(null);
const correctionFormModalRef = ref<InstanceType<typeof CorrectionRequestFormModal> | null>(null);
const shiftAssignmentModalRef = ref<InstanceType<typeof ShiftAssignmentModal> | null>(null);
const selectedShiftForAssignment = ref<Shift | null>(null);
const selectedCorrection = ref<CorrectionRequest | null>(null);

// Methods
function handleTabChange(tabId: string) {
  const tabOrder = ['today', 'history', 'shifts', 'corrections'];
  const currentIndex = tabOrder.indexOf(activeTab.value);
  const newIndex = tabOrder.indexOf(tabId);
  transitionName.value = newIndex > currentIndex ? 'slide-left' : 'slide-right';
  activeTab.value = tabId as 'today' | 'history' | 'shifts' | 'corrections';
}

function handleExport() {
  exportAttendanceReport();
}

function exportAttendanceReport() {
  const headers = ['Mã NV', 'Họ tên', 'Ngày', 'Giờ vào', 'Giờ ra', 'Trạng thái', 'Ghi chú'];
  const rows = filteredAttendances.value.map((att: Attendance) => [
    att.employee_code || '',
    att.employee_name || '',
    att.date || '',
    att.check_in || '',
    att.check_out || '',
    getAttendanceStatusLabel(att.status || ''),
    att.notes || ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `cham_cong_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getAttendanceStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    present: 'Có mặt',
    absent: 'Vắng mặt',
    late: 'Muộn',
    early_leave: 'Về sớm',
    on_leave: 'Nghỉ phép'
  };
  return labels[status] || status;
}

// Attendance detail modal
function openDetailModal(attendance: Attendance) {
  selectedAttendance.value = attendance;
  isDetailModalOpen.value = true;
}

// Shift handlers
function openCreateShiftModal() {
  isEditingShift.value = false;
  selectedShift.value = null;
  shiftFormModalRef.value?.openModal();
}

function openEditShiftModal(shift: Shift) {
  isEditingShift.value = true;
  selectedShift.value = shift;
  shiftFormModalRef.value?.openModal();
}

async function handleShiftSubmit(data: CreateShiftData | UpdateShiftData) {
  const success = isEditingShift.value && 'id' in data
    ? await updateShift(data)
    : await createShift(data as CreateShiftData);

  if (success) {
    await fetchShifts();
  }
}

async function handleDeleteShift(shift: Shift) {
  if (confirm(`Bạn có chắc muốn xóa ca "${shift.name}"?`)) {
    const success = await deleteShift(shift.id);
    if (success) {
      await fetchShifts();
    }
  }
}

function handleAssignShift(shift: Shift) {
  selectedShiftForAssignment.value = shift;
  shiftAssignmentModalRef.value?.openModal();
}

async function handleSaveShiftAssignment(_employeeIds: string[]) {
  // Here you would typically call an API to save the assignment
  await fetchShifts();
}

// Correction handlers
function openCorrectionForm() {
  correctionFormModalRef.value?.openModal();
}

async function handleCorrectionSubmit(data: CreateCorrectionData) {
  const success = await createCorrection(data);
  if (success) {
    await fetchCorrections();
  }
}

function handleViewCorrection(request: CorrectionRequest) {
  selectedCorrection.value = request;
}

function getCorrectionTypeLabel(request: CorrectionRequest): string {
  // Infer type from the fields that have changed
  const hasCheckInChange = request.corrected_check_in !== request.original_check_in;
  const hasCheckOutChange = request.corrected_check_out !== request.original_check_out;

  if (hasCheckInChange && hasCheckOutChange) {
    return 'Điều chỉnh vào/ra';
  } else if (hasCheckInChange) {
    return 'Điều chỉnh giờ vào';
  } else if (hasCheckOutChange) {
    return 'Điều chỉnh giờ ra';
  } else {
    return 'Điều chỉnh khác';
  }
}

function getStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    pending: 'bg-warning',
    approved: 'bg-success',
    rejected: 'bg-danger'
  };
  return classes[status] || 'bg-secondary';
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'Chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Từ chối'
  };
  return labels[status] || status;
}

async function handleApproveCorrection(request: CorrectionRequest) {
  const success = await approveCorrection({
    id: request.id,
    decision: 'approve'
  });
  if (success) {
    await fetchCorrections();
  }
}

// Fetch data on mount
onMounted(() => {
  fetchAttendances();
  fetchShifts();
  fetchCorrections();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.attendance-view {
  animation: fade-in 0.3s ease;
}

.tab-content-area {
  min-height: 400px;
}

.tab-panel {
  width: 100%;
}

.content-layout {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 24px;
  align-items: start;

  @include media-breakpoint-down(xl) {
    grid-template-columns: 320px 1fr;
    gap: 20px;
  }

  @include media-breakpoint-down(lg) {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

.left-sidebar {
  position: sticky;
  top: 20px;

  @include media-breakpoint-down(lg) {
    display: none;
  }
}

.main-content {
  min-height: 400px;
}

// Card styles
.card {
  @include card-base;
  padding: 0;
  overflow: hidden;

  .card-header {
    background: $gray-50;
    border-bottom: 1px solid $border-color;
    padding: $spacing-4 $spacing-5;
    display: flex;
    justify-content: space-between;
    align-items: center;

    h6 {
      font-size: $font-size-sm;
      font-weight: 600;
      color: $gray-900;
      margin: 0;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 6px;

      i {
        font-size: 14px;
      }
    }
  }

  .card-body {
    padding: $spacing-5;
  }
}

// Button styles
.btn {
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;

  i {
    font-size: 16px;
  }
}

.btn-outline-primary {
  background: $white;
  border: 1px solid $border-color;
  color: $gray-700;

  &:hover {
    background: $gray-50;
    border-color: $gray-300;
  }
}

.btn-primary {
  background: $primary;
  border: 1px solid $primary;
  color: $white;

  &:hover {
    background: darken($primary, 5%);
    border-color: darken($primary, 5%);
  }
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

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// Correction detail modal styles
.modal-content {
  border-radius: 12px;
  border: none;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-header {
  border-bottom: 1px solid #e5e7eb;
  padding: 20px 24px;

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
  }

  .btn-close {
    background: transparent;
    border: none;
    font-size: 20px;
    color: #6b7280;
    cursor: pointer;

    &:hover {
      color: #111827;
    }
  }
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  border-top: 1px solid #e5e7eb;
  padding: 16px 24px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }

  label {
    font-weight: 500;
    color: #6b7280;
    font-size: 14px;
  }

  span {
    color: #111827;
    font-size: 14px;
    text-align: right;
  }
}

.badge {
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 6px;
  font-weight: 500;
}

.bg-warning {
  background: #fef3c7 !important;
  color: #92400e;
}

.bg-success {
  background: #d1fae5 !important;
  color: #065f46;
}

.bg-danger {
  background: #fee2e2 !important;
  color: #991b1b;
}
</style>
