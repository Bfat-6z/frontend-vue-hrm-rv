<template>
  <div class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <h5 class="modal-title">
            <i :class="['bi', isEdit ? 'bi-pencil-square' : 'bi-person-plus', 'me-2']"></i>
            {{ isEdit ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên mới' }}
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <form @submit.prevent="handleSubmit" class="employee-form">
            <div class="row g-4">
              <!-- Employee Code -->
              <div class="col-md-6">
                <label class="form-label">Mã nhân viên <span class="required">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.employee_code }"
                  v-model="formData.employee_code"
                  placeholder="EMP001"
                />
                <div v-if="errors.employee_code" class="invalid-feedback">{{ errors.employee_code }}</div>
              </div>

              <!-- Status -->
              <div class="col-md-6">
                <label class="form-label">Trạng thái <span class="required">*</span></label>
                <select
                  class="form-select"
                  :class="{ 'is-invalid': errors.status }"
                  v-model="formData.status"
                >
                  <option value="active">Đang làm việc</option>
                  <option value="on-leave">Nghỉ phép</option>
                  <option value="inactive">Ngừng hoạt động</option>
                  <option value="terminated">Đã nghỉ việc</option>
                </select>
                <div v-if="errors.status" class="invalid-feedback">{{ errors.status }}</div>
              </div>

              <!-- First Name -->
              <div class="col-md-6">
                <label class="form-label">Họ <span class="required">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.first_name }"
                  v-model="formData.first_name"
                  placeholder="Nguyễn"
                />
                <div v-if="errors.first_name" class="invalid-feedback">{{ errors.first_name }}</div>
              </div>

              <!-- Last Name -->
              <div class="col-md-6">
                <label class="form-label">Tên <span class="required">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.last_name }"
                  v-model="formData.last_name"
                  placeholder="A"
                />
                <div v-if="errors.last_name" class="invalid-feedback">{{ errors.last_name }}</div>
              </div>

              <!-- Email -->
              <div class="col-md-6">
                <label class="form-label">Email <span class="required">*</span></label>
                <input
                  type="email"
                  class="form-control"
                  :class="{ 'is-invalid': errors.email }"
                  v-model="formData.email"
                  placeholder="email@example.com"
                />
                <div v-if="errors.email" class="invalid-feedback">{{ errors.email }}</div>
              </div>

              <!-- Phone -->
              <div class="col-md-6">
                <label class="form-label">Số điện thoại</label>
                <input
                  type="tel"
                  class="form-control"
                  v-model="formData.phone"
                  placeholder="0901234567"
                />
              </div>

              <!-- Department -->
              <div class="col-md-6">
                <label class="form-label">Phòng ban <span class="required">*</span></label>
                <select
                  class="form-select"
                  :class="{ 'is-invalid': errors.department }"
                  v-model="formData.department"
                >
                  <option value="">Chọn phòng ban</option>
                  <option v-for="dept in departments" :key="dept" :value="dept">
                    {{ dept }}
                  </option>
                </select>
                <div v-if="errors.department" class="invalid-feedback">{{ errors.department }}</div>
              </div>

              <!-- Position -->
              <div class="col-md-6">
                <label class="form-label">Chức vụ <span class="required">*</span></label>
                <input
                  type="text"
                  class="form-control"
                  :class="{ 'is-invalid': errors.position }"
                  v-model="formData.position"
                  placeholder="Developer, Manager..."
                />
                <div v-if="errors.position" class="invalid-feedback">{{ errors.position }}</div>
              </div>

              <!-- Hire Date -->
              <div class="col-md-6">
                <label class="form-label">Ngày vào làm <span class="required">*</span></label>
                <input
                  type="date"
                  class="form-control"
                  :class="{ 'is-invalid': errors.hire_date }"
                  v-model="formData.hire_date"
                />
                <div v-if="errors.hire_date" class="invalid-feedback">{{ errors.hire_date }}</div>
              </div>

              <!-- Salary -->
              <div class="col-md-6">
                <label class="form-label">Lương cơ bản (VNĐ)</label>
                <input
                  type="number"
                  class="form-control"
                  v-model.number="formData.salary"
                  placeholder="15000000"
                  min="0"
                />
              </div>

              <!-- Address -->
              <div class="col-12">
                <label class="form-label">Địa chỉ</label>
                <textarea
                  class="form-control"
                  v-model="formData.address"
                  rows="2"
                  placeholder="123 Đường ABC, Quận 1, TP.HCM"
                ></textarea>
              </div>

              <!-- Emergency Contact -->
              <div class="col-md-6">
                <label class="form-label">Liên hệ khẩn cấp</label>
                <input
                  type="text"
                  class="form-control"
                  v-model="formData.emergency_contact"
                  placeholder="Nguyễn Thị B"
                />
              </div>

              <!-- Emergency Phone -->
              <div class="col-md-6">
                <label class="form-label">SĐT liên hệ khẩn cấp</label>
                <input
                  type="tel"
                  class="form-control"
                  v-model="formData.emergency_phone"
                  placeholder="0912345678"
                />
              </div>

              <!-- Notes -->
              <div class="col-12">
                <label class="form-label">Ghi chú</label>
                <textarea
                  class="form-control"
                  v-model="formData.notes"
                  rows="3"
                  placeholder="Thông tin thêm về nhân viên..."
                ></textarea>
              </div>
            </div>
          </form>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-light" @click="closeModal">Hủy</button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="submitting"
            @click="handleSubmit"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ isEdit ? 'Lưu thay đổi' : 'Thêm mới' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, nextTick, watch, onBeforeUnmount } from 'vue';
import type { Employee, CreateEmployeeData, UpdateEmployeeData, EmployeeStatus } from '@/types/employee';
import Modal from 'bootstrap/js/dist/modal';

interface Props {
  employee?: Employee | null;
  isEdit?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  employee: null,
  isEdit: false
});

const emit = defineEmits<{
  'submit': [data: CreateEmployeeData | UpdateEmployeeData];
  'close': [];
}>();

const modalId = 'employeeFormModal';

// Form data
const formData = reactive<CreateEmployeeData>({
  employee_code: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  department: '',
  position: '',
  status: 'active',
  hire_date: '',
  salary: 0,
  address: '',
  emergency_contact: '',
  emergency_phone: '',
  notes: ''
});

const errors = reactive<Record<string, string>>({});
const submitting = ref(false);

// Departments
const departments = [
  'Công nghệ thông tin',
  'Nhân sự',
  'Tài chính',
  'Marketing',
  'Customer Support',
  'Kinh doanh',
  'Hành chính'
];

// Bootstrap Modal instance
let modalInstance: Modal | null = null;

// Populate form with employee data
function populateForm() {
  if (props.isEdit && props.employee) {
    Object.assign(formData, {
      employee_code: props.employee.employee_code,
      first_name: props.employee.first_name,
      last_name: props.employee.last_name,
      email: props.employee.email,
      phone: props.employee.phone,
      department: props.employee.department,
      position: props.employee.position,
      status: props.employee.status,
      hire_date: props.employee.hire_date,
      salary: props.employee.salary,
      address: props.employee.address || '',
      emergency_contact: props.employee.emergency_contact || '',
      emergency_phone: props.employee.emergency_phone || '',
      notes: props.employee.notes || ''
    });
  } else {
    resetForm();
  }
}

// Reset form to initial state
function resetForm() {
  Object.assign(formData, {
    employee_code: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    status: 'active' as EmployeeStatus,
    hire_date: '',
    salary: 0,
    address: '',
    emergency_contact: '',
    emergency_phone: '',
    notes: ''
  });
  Object.keys(errors).forEach(key => delete errors[key]);
}

// Validation
function validate(): boolean {
  let isValid = true;
  Object.keys(errors).forEach(key => delete errors[key]);

  if (!formData.employee_code.trim()) {
    errors.employee_code = 'Mã nhân viên là bắt buộc';
    isValid = false;
  }

  if (!formData.first_name.trim()) {
    errors.first_name = 'Họ là bắt buộc';
    isValid = false;
  }

  if (!formData.last_name.trim()) {
    errors.last_name = 'Tên là bắt buộc';
    isValid = false;
  }

  if (!formData.email.trim()) {
    errors.email = 'Email là bắt buộc';
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = 'Email không hợp lệ';
    isValid = false;
  }

  if (!formData.department) {
    errors.department = 'Phòng ban là bắt buộc';
    isValid = false;
  }

  if (!formData.position.trim()) {
    errors.position = 'Chức vụ là bắt buộc';
    isValid = false;
  }

  if (!formData.hire_date) {
    errors.hire_date = 'Ngày vào làm là bắt buộc';
    isValid = false;
  }

  return isValid;
}

// Submit handler
async function handleSubmit() {
  if (!validate()) return;

  submitting.value = true;

  try {
    if (props.isEdit && props.employee) {
      emit('submit', { ...formData, id: props.employee.id } as UpdateEmployeeData);
    } else {
      emit('submit', { ...formData } as CreateEmployeeData);
    }
  } finally {
    submitting.value = false;
  }
}

// Close modal
function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
  emit('close');
}

// Open modal
async function openModal() {
  // Wait for props to update
  await nextTick();
  
  // Populate form after props are updated
  populateForm();
  
  // Show modal after form is populated
  await nextTick();
  
  const modalEl = document.getElementById(modalId);
  if (modalEl) {
    modalInstance = new Modal(modalEl);
    modalInstance.show();
  }
}

// Expose methods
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

.employee-form {
  .form-label {
    font-weight: $font-weight-medium;
    color: $gray-700;
    margin-bottom: $spacing-2;
    font-size: $font-size-sm;
  }

  .required {
    color: $danger;
  }

  .form-control,
  .form-select {
    border-radius: $border-radius;
    border: 1px solid $border-color;
    padding: $spacing-3 $spacing-4;
    font-size: $font-size-sm;

    &:focus {
      border-color: $primary;
      box-shadow: 0 0 0 3px rgba($primary, 0.1);
    }

    &::placeholder {
      color: $gray-400;
    }
  }

  textarea.form-control {
    resize: vertical;
    min-height: 80px;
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

  .btn-primary {
    background: $primary;
    border-color: $primary;

    &:hover:not(:disabled) {
      background: $primary-hover;
      border-color: $primary-hover;
    }

    &:disabled {
      opacity: 0.7;
    }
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
