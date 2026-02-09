<template>
  <div 
    ref="modalRef" 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="shiftAssignmentModalLabel" 
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <div>
            <h5 class="modal-title" id="shiftAssignmentModalLabel">
              Phân công nhân viên - {{ shift?.name }}
            </h5>
            <p class="modal-subtitle">
              <i class="bi bi-clock"></i>
              {{ shift?.start_time }} - {{ shift?.end_time }}
            </p>
          </div>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>
        <div class="modal-body">
          <!-- Search Bar -->
          <div class="search-section">
            <div class="search-input-wrapper">
              <i class="bi bi-search"></i>
              <input
                v-model="searchQuery"
                type="text"
                class="form-control search-input"
                placeholder="Tìm kiếm nhân viên theo tên, mã..."
              />
            </div>
            <div class="filter-buttons">
              <button
                v-for="status in statusFilters"
                :key="status.value"
                class="filter-btn"
                :class="{ active: selectedStatus === status.value }"
                @click="selectedStatus = status.value"
              >
                {{ status.label }}
              </button>
            </div>
          </div>

          <!-- Current Assignments -->
          <div v-if="assignedEmployees.length > 0" class="assigned-section">
            <h6 class="section-title">
              <i class="bi bi-check-circle-fill text-success"></i>
              Đã phân công ({{ assignedEmployees.length }})
            </h6>
            <div class="employee-chips">
              <div
                v-for="emp in assignedEmployees"
                :key="emp.id"
                class="employee-chip"
              >
                <img :src="emp.avatar || getDefaultAvatar(emp)" :alt="emp.last_name" class="chip-avatar" />
                <span class="chip-name">{{ emp.last_name }} {{ emp.first_name }}</span>
                <button class="chip-remove" @click="removeEmployee(emp.id)">
                  <i class="bi bi-x"></i>
                </button>
              </div>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="text-center py-4">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>

          <!-- Available Employees List -->
          <div v-else class="employees-list">
            <h6 class="section-title">
              <i class="bi bi-people"></i>
              Nhân viên khả dụng ({{ filteredAvailableEmployees.length }})
            </h6>
            
            <div v-if="filteredAvailableEmployees.length === 0" class="empty-state">
              <i class="bi bi-inbox"></i>
              <p>{{ searchQuery ? 'Không tìm thấy nhân viên phù hợp' : 'Tất cả nhân viên đã được phân công' }}</p>
            </div>

            <div v-else class="employee-list-items">
              <div
                v-for="employee in filteredAvailableEmployees"
                :key="employee.id"
                class="employee-item"
                @click="addEmployee(employee.id)"
              >
                <div class="employee-info">
                  <img 
                    :src="employee.avatar || getDefaultAvatar(employee)" 
                    :alt="employee.last_name" 
                    class="employee-avatar" 
                  />
                  <div class="employee-details">
                    <div class="employee-name">{{ employee.last_name }} {{ employee.first_name }}</div>
                    <div class="employee-meta">
                      <span class="employee-code">{{ employee.employee_code }}</span>
                      <span class="separator">•</span>
                      <span class="employee-position">{{ employee.position }}</span>
                    </div>
                    <div class="employee-department">{{ employee.department }}</div>
                  </div>
                </div>
                <button class="btn-add">
                  <i class="bi bi-plus-circle"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="closeModal" :disabled="submitting">
            Hủy
          </button>
          <button 
            type="button" 
            class="btn btn-primary" 
            @click="handleSave" 
            :disabled="submitting"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ submitting ? 'Đang lưu...' : 'Lưu phân công' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import type { Shift } from '@/types/shift';
import type { Employee } from '@/types/employee';
import { useEmployees } from '@/composables/useEmployees';

interface Props {
  shift?: Shift | null;
  currentAssignedEmployeeIds?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  shift: null,
  currentAssignedEmployeeIds: () => []
});

const emit = defineEmits<{
  save: [employeeIds: string[]];
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const { employees, loading, fetchEmployees } = useEmployees();

const searchQuery = ref('');
const selectedStatus = ref<'all' | 'active'>('active');
const assignedEmployeeIds = ref<string[]>([]);
const submitting = ref(false);

const statusFilters: Array<{ value: 'all' | 'active'; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Đang làm việc' }
];

// Computed: Assigned employees
const assignedEmployees = computed(() => {
  return employees.value.filter(emp => assignedEmployeeIds.value.includes(emp.id));
});

// Computed: Available employees (not assigned yet)
const availableEmployees = computed(() => {
  return employees.value.filter(emp => !assignedEmployeeIds.value.includes(emp.id));
});

// Computed: Filtered available employees
const filteredAvailableEmployees = computed(() => {
  let filtered = availableEmployees.value;

  // Filter by status
  if (selectedStatus.value === 'active') {
    filtered = filtered.filter(emp => emp.status === 'active');
  }

  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(emp => 
      emp.first_name.toLowerCase().includes(query) ||
      emp.last_name.toLowerCase().includes(query) ||
      emp.employee_code.toLowerCase().includes(query) ||
      emp.position.toLowerCase().includes(query) ||
      emp.department.toLowerCase().includes(query)
    );
  }

  return filtered;
});

// Watch for shift changes to reset assigned employees
watch(() => props.shift, () => {
  if (props.shift) {
    assignedEmployeeIds.value = [...props.currentAssignedEmployeeIds];
  }
}, { immediate: true });

function getDefaultAvatar(employee: Employee): string {
  return `https://ui-avatars.com/api/?name=${employee.last_name}+${employee.first_name}&background=4f46e5&color=fff`;
}

function addEmployee(employeeId: string) {
  if (!assignedEmployeeIds.value.includes(employeeId)) {
    assignedEmployeeIds.value.push(employeeId);
  }
}

function removeEmployee(employeeId: string) {
  assignedEmployeeIds.value = assignedEmployeeIds.value.filter(id => id !== employeeId);
}

async function handleSave() {
  submitting.value = true;

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  emit('save', assignedEmployeeIds.value);
  
  submitting.value = false;
  closeModal();
}

function openModal() {
  if (modalRef.value) {
    if (!modalInstance) {
      modalInstance = new Modal(modalRef.value);
    }
    modalInstance.show();
  }
}

function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
  searchQuery.value = '';
  selectedStatus.value = 'active';
  emit('close');
}

onMounted(() => {
  fetchEmployees();
});

// Cleanup modal instance on unmount
onBeforeUnmount(() => {
  if (modalInstance) {
    modalInstance.dispose();
    modalInstance = null;
  }
});

defineExpose({
  openModal,
  closeModal
});
</script>

<style scoped lang="scss">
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
    margin-bottom: 4px;
  }

  .modal-subtitle {
    font-size: 13px;
    color: #6b7280;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 6px;

    i {
      font-size: 12px;
    }
  }
}

.modal-body {
  padding: 24px;
  max-height: 600px;
  overflow-y: auto;
}

.modal-footer {
  border-top: 1px solid #e5e7eb;
  padding: 16px 24px;

  .btn {
    font-size: 14px;
    padding: 8px 20px;
    border-radius: 8px;
    font-weight: 500;
  }
}

// Search Section
.search-section {
  margin-bottom: 20px;
}

.search-input-wrapper {
  position: relative;
  margin-bottom: 12px;

  i {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #9ca3af;
    font-size: 16px;
  }

  .search-input {
    padding-left: 40px;
    font-size: 14px;
    border-radius: 8px;
    border: 1px solid #e5e7eb;

    &:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
  }
}

.filter-buttons {
  display: flex;
  gap: 8px;
}

.filter-btn {
  padding: 6px 16px;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #f9fafb;
    border-color: #d1d5db;
  }

  &.active {
    background: #3b82f6;
    color: #fff;
    border-color: #3b82f6;
  }
}

// Assigned Section
.assigned-section {
  margin-bottom: 24px;
  padding: 16px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 8px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;

  i {
    font-size: 16px;
  }
}

.employee-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.employee-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 6px;
  background: #fff;
  border: 1px solid #d1fae5;
  border-radius: 20px;
  font-size: 13px;

  .chip-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    object-fit: cover;
  }

  .chip-name {
    color: #111827;
    font-weight: 500;
  }

  .chip-remove {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    padding: 0;
    border: none;
    background: transparent;
    color: #6b7280;
    border-radius: 50%;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: #fee2e2;
      color: #dc2626;
    }

    i {
      font-size: 16px;
    }
  }
}

// Employees List
.employees-list {
  .section-title {
    color: #6b7280;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 8px;
    margin-bottom: 12px;
  }
}

.employee-list-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.employee-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #f9fafb;
    border-color: #3b82f6;

    .btn-add {
      opacity: 1;
    }
  }
}

.employee-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.employee-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

.employee-details {
  flex: 1;
}

.employee-name {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 2px;
}

.employee-meta {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 2px;

  .separator {
    margin: 0 6px;
  }
}

.employee-department {
  font-size: 12px;
  color: #9ca3af;
}

.btn-add {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  background: transparent;
  color: #3b82f6;
  border-radius: 50%;
  opacity: 0.5;
  transition: all 0.15s ease;

  &:hover {
    background: #eff6ff;
    opacity: 1;
  }

  i {
    font-size: 20px;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;

  i {
    font-size: 48px;
    color: #d1d5db;
    margin-bottom: 12px;
  }

  p {
    color: #6b7280;
    margin: 0;
    font-size: 14px;
  }
}
</style>
