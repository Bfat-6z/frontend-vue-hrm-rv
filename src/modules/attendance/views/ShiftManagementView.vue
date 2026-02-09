<template>
  <div class="shift-management-view">
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Quản lý ca làm việc</h1>
        <p class="page-subtitle">Tạo và quản lý các ca làm việc</p>
      </div>
      <div class="page-header__right">
        <button class="btn btn-primary" @click="openCreateModal">
          <i class="bi bi-plus-lg"></i>
          Tạo ca mới
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <ShiftList
          :shifts="shifts"
          :loading="loading"
          @create="openCreateModal"
          @edit="openEditModal"
          @assign="handleAssign"
          @delete="handleDelete"
        />
      </div>
    </div>

    <ShiftFormModal
      ref="formModalRef"
      :is-edit="isEditing"
      :shift="selectedShift"
      @submit="handleSubmit"
    />

    <ShiftAssignmentModal
      ref="assignmentModalRef"
      :shift="selectedShift"
      :current-assigned-employee-ids="currentAssignedEmployeeIds"
      @save="handleSaveAssignment"
    />

    <ConfirmDialog
      ref="confirmDialogRef"
      :title="confirmDialog.title"
      :message="confirmDialog.message"
      :details="confirmDialog.details"
      :type="confirmDialog.type"
      :confirmText="confirmDialog.confirmText"
      @confirm="confirmDialog.onConfirm"
      @cancel="confirmDialog.onCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useShifts } from '@/composables/useShifts';
import { useConfirm } from '@/composables/useConfirm';
import type { Shift, CreateShiftData, UpdateShiftData } from '@/types/shift';
import ShiftList from '@/modules/shifts/components/ShiftList.vue';
import ShiftFormModal from '@/modules/shifts/components/ShiftFormModal.vue';
import ShiftAssignmentModal from '@/modules/shifts/components/ShiftAssignmentModal.vue';
import ConfirmDialog from '@/modules/shared/components/ConfirmDialog.vue';

const {
  shifts,
  loading,
  fetchShifts,
  createShift,
  updateShift,
  deleteShift,
  getShiftAssignedEmployees,
  assignEmployeesToShift
} = useShifts();

const { confirmDialogRef, confirmDialog, showDeleteConfirm } = useConfirm();

const formModalRef = ref<InstanceType<typeof ShiftFormModal> | null>(null);
const assignmentModalRef = ref<InstanceType<typeof ShiftAssignmentModal> | null>(null);
const isEditing = ref(false);
const selectedShift = ref<Shift | null>(null);
const currentAssignedEmployeeIds = ref<string[]>([]);

function openCreateModal() {
  isEditing.value = false;
  selectedShift.value = null;
  formModalRef.value?.openModal();
}

function openEditModal(shift: Shift) {
  isEditing.value = true;
  selectedShift.value = shift;
  formModalRef.value?.openModal();
}

async function handleSubmit(data: CreateShiftData | UpdateShiftData) {
  const success = isEditing.value && 'id' in data
    ? await updateShift(data)
    : await createShift(data as CreateShiftData);

  if (success) {
    await fetchShifts();
  }
}

function handleDelete(shift: Shift) {
  const employeeCount = shift.employee_count || 0;
  let details = 'Hành động này không thể hoàn tác.';
  
  if (employeeCount > 0) {
    details = `Ca này đang có ${employeeCount} nhân viên được phân công. Tất cả phân công sẽ bị hủy và không thể hoàn tác.`;
  }
  
  showDeleteConfirm(
    shift.name,
    async () => {
      const success = await deleteShift(shift.id);
      if (success) {
        await fetchShifts();
      }
    },
    details
  );
}

async function handleAssign(shift: Shift) {
  selectedShift.value = shift;
  
  // Fetch current assigned employees
  currentAssignedEmployeeIds.value = await getShiftAssignedEmployees(shift.id);
  
  // Open assignment modal
  assignmentModalRef.value?.openModal();
}

async function handleSaveAssignment(employeeIds: string[]) {
  if (!selectedShift.value) return;

  const success = await assignEmployeesToShift(selectedShift.value.id, employeeIds);
  
  if (success) {
    // Update local selected shift to reflect new count
    if (selectedShift.value) {
      selectedShift.value.employee_count = employeeIds.length;
    }
  }
}

onMounted(() => {
  fetchShifts();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.shift-management-view {
  animation: fade-in 0.3s ease;
}
</style>
