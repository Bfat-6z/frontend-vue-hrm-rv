/**
 * @file EmployeesView.vue
 * @description Employees management view with standardized layout
 */

<template>
  <div class="employees-view">
    <!-- Page Header -->
    <PageHeader
      title="Quản lý nhân viên"
      subtitle="Thông tin và quản lý nhân viên trong công ty"
      icon="bi-people"
    >
      <template #actions>
        <button class="btn btn-outline-primary" @click="handleExport">
          <i class="bi bi-download"></i>
          Xuất Excel
        </button>
        <button class="btn btn-primary" @click="openCreateModal">
          <i class="bi bi-plus-lg"></i>
          Thêm nhân viên
        </button>
      </template>
    </PageHeader>

    <!-- Stat Cards -->
    <EmployeeStatCards :stats="computedStats" />

    <!-- Tab Navigation -->
    <PageTabs
      v-model:activeTab="activeTab"
      :tabs="tabs"
      @tab-change="handleTabChange"
    />

    <!-- Tab Content -->
    <div class="tab-content-area">
      <!-- Tab 1: Directory -->
      <Transition name="fade" mode="out-in">
        <div v-if="activeTab === 'directory'" key="directory">
          <!-- Filters -->
          <EmployeeFilters
            v-model="filters"
            :is-admin="isAdmin"
            @add="openCreateModal"
          />

          <!-- Table -->
          <EmployeeTable
            :employees="filteredEmployees"
            :loading="loading"
            :is-admin="isAdmin"
            @view="openViewModal"
            @edit="openEditModal"
            @delete="openDeleteModal"
          />
        </div>

        <!-- Tab 2: Onboarding -->
        <div v-else-if="activeTab === 'onboarding'" key="onboarding" class="tab-pane">
          <div class="card">
            <div class="card-body text-center py-5">
              <i class="bi bi-person-plus-fill display-4 text-muted mb-3"></i>
              <p class="text-muted">Quy trình nhập môn nhân viên mới sẽ hiển thị ở đây</p>
            </div>
          </div>
        </div>

        <!-- Tab 3: Documents -->
        <div v-else-if="activeTab === 'documents'" key="documents" class="tab-pane">
          <div class="card">
            <div class="card-body text-center py-5">
              <i class="bi bi-file-earmark-person display-4 text-muted mb-3"></i>
              <p class="text-muted">Quản lý hồ sơ nhân viên sẽ hiển thị ở đây</p>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Create/Edit Modal -->
    <EmployeeFormModal
      ref="formModalRef"
      :is-edit="isEditing"
      :employee="selectedEmployee"
      @submit="handleFormSubmit"
      @close="closeFormModal"
    />

    <!-- View Modal -->
    <EmployeeViewModal
      ref="viewModalRef"
      :employee="selectedEmployee"
      @close="selectedEmployee = null"
    />

    <!-- Delete Modal -->
    <EmployeeDeleteModal
      ref="deleteModalRef"
      :employee="selectedEmployee"
      :deleting="deleting"
      @confirm="handleDeleteConfirm"
      @close="selectedEmployee = null"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useEmployees } from '@/composables/useEmployees';
import { useAuth } from '@/composables/useAuth';
import type { Employee, CreateEmployeeData, UpdateEmployeeData, EmployeeFilters as EmployeeFiltersType } from '@/types/employee';

// Shared components
import PageHeader from '@/modules/shared/components/PageHeader.vue';
import PageTabs, { type TabItem } from '@/modules/shared/components/PageTabs.vue';

// Module components
import EmployeeStatCards from '@/modules/employees/components/EmployeeStatCards.vue';
import EmployeeFilters from '@/modules/employees/components/EmployeeFilters.vue';
import EmployeeTable from '@/modules/employees/components/EmployeeTable.vue';
import EmployeeFormModal from '@/modules/employees/components/EmployeeFormModal.vue';
import EmployeeViewModal from '@/modules/employees/components/EmployeeViewModal.vue';
import EmployeeDeleteModal from '@/modules/employees/components/EmployeeDeleteModal.vue';

// Composables
const { employees, loading, stats, fetchEmployees, createEmployee, updateEmployee, deleteEmployee } = useEmployees();
const { isAdmin } = useAuth();

const computedStats = computed(() => [
  { label: 'Total Employees', value: stats.value.total, icon: 'bi-people', iconColor: '#4f46e5', bgColor: 'rgba(79, 70, 229, 0.1)' },
  { label: 'Active', value: stats.value.active, icon: 'bi-check-circle', iconColor: '#10b981', bgColor: 'rgba(16, 185, 129, 0.1)' },
  { label: 'On Leave', value: stats.value.onLeave, icon: 'bi-calendar-x', iconColor: '#f59e0b', bgColor: 'rgba(245, 158, 11, 0.1)' },
  { label: 'Terminated', value: stats.value.terminated, icon: 'bi-x-circle', iconColor: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.1)' },
]);

const route = useRoute();

// Tab state
const activeTab = ref('directory');

// Tab configuration
const tabs = computed<TabItem[]>(() => [
  { id: 'directory', label: 'Danh sách nhân viên', icon: 'bi-person-lines-fill' },
  { id: 'onboarding', label: 'Nhập môn', icon: 'bi-person-plus-fill' },
  { id: 'documents', label: 'Hồ sơ', icon: 'bi-file-earmark-person' },
]);

// Watch route changes to update active tab
watch(() => route.meta.activeTab, (newTab) => {
  if (newTab && typeof newTab === 'string') {
    activeTab.value = newTab;
  }
}, { immediate: true });

// Filters state
const filters = reactive<EmployeeFiltersType>({
  search: '',
  status: 'all',
  department: ''
});

// Modal state
const formModalRef = ref<InstanceType<typeof EmployeeFormModal> | null>(null);
const viewModalRef = ref<InstanceType<typeof EmployeeViewModal> | null>(null);
const deleteModalRef = ref<InstanceType<typeof EmployeeDeleteModal> | null>(null);

const selectedEmployee = ref<Employee | null>(null);
const isEditing = ref(false);
const deleting = ref(false);

// Filtered employees
const filteredEmployees = computed(() => {
  return employees.value.filter((employee: Employee) => {
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesName = `${employee.last_name} ${employee.first_name}`.toLowerCase().includes(searchLower);
      const matchesEmail = employee.email.toLowerCase().includes(searchLower);
      const matchesCode = employee.employee_code.toLowerCase().includes(searchLower);
      const matchesDepartment = employee.department.toLowerCase().includes(searchLower);

      if (!matchesName && !matchesEmail && !matchesCode && !matchesDepartment) {
        return false;
      }
    }

    // Status filter
    if (filters.status !== 'all' && employee.status !== filters.status) {
      return false;
    }

    // Department filter
    if (filters.department && employee.department !== filters.department) {
      return false;
    }

    return true;
  });
});

// Methods
function handleTabChange(tabId: string) {
  activeTab.value = tabId;
}

function handleExport() {
  exportEmployeesToExcel();
}

function exportEmployeesToExcel() {
  // Generate CSV content
  const headers = ['Mã NV', 'Họ', 'Tên', 'Email', 'Số điện thoại', 'Phòng ban', 'Chức vụ', 'Ngày vào làm', 'Trạng thái'];
  const rows = filteredEmployees.value.map((emp: Employee) => [
    emp.employee_code,
    emp.last_name,
    emp.first_name,
    emp.email,
    emp.phone || '',
    emp.department,
    emp.position || '',
    emp.hire_date || '',
    getStatusLabel(emp.status)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `danh_sach_nhan_vien_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    active: 'Đang làm việc',
    on_leave: 'Đang nghỉ',
    terminated: 'Đã nghỉ việc'
  };
  return labels[status] || status;
}

// Modal handlers
function openCreateModal() {
  isEditing.value = false;
  selectedEmployee.value = null;
  formModalRef.value?.openModal();
}

function openEditModal(employee: Employee) {
  isEditing.value = true;
  selectedEmployee.value = employee;
  formModalRef.value?.openModal();
}

function openViewModal(employee: Employee) {
  selectedEmployee.value = employee;
  viewModalRef.value?.openModal();
}

function openDeleteModal(employee: Employee) {
  selectedEmployee.value = employee;
  deleteModalRef.value?.openModal();
}

function closeFormModal() {
  isEditing.value = false;
  selectedEmployee.value = null;
}

// Form submit handler
async function handleFormSubmit(data: CreateEmployeeData | UpdateEmployeeData) {
  let success: boolean;

  if (isEditing.value && 'id' in data) {
    success = await updateEmployee(data as UpdateEmployeeData);
  } else {
    success = await createEmployee(data as CreateEmployeeData);
  }

  if (success) {
    await fetchEmployees();
  }
}

// Delete handler
async function handleDeleteConfirm(id: string) {
  deleting.value = true;
  const success = await deleteEmployee(id);
  deleting.value = false;

  if (success) {
    selectedEmployee.value = null;
    deleteModalRef.value?.closeModal();
    await fetchEmployees();
  }
}

// Initial fetch
onMounted(() => {
  fetchEmployees();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.employees-view {
  animation: fade-in 0.3s ease;
}

.tab-content-area {
  .tab-pane {
    animation: fade-in 0.3s ease;
  }
}

// Card styles
.card {
  @include card-base;
  padding: 0;
  overflow: hidden;
}

.text-center {
  text-align: center;
}

.display-4 {
  font-size: 3rem;
  line-height: 1;
}

.text-muted {
  color: $gray-500;
}

.mb-3 {
  margin-bottom: $spacing-3;
}

.py-5 {
  padding-top: $spacing-5;
  padding-bottom: $spacing-5;
}

// Fade transition
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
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
