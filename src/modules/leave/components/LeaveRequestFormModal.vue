<template>
  <div
    ref="modalRef"
    class="modal fade"
    tabindex="-1"
    aria-labelledby="leaveRequestFormLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="leaveRequestFormLabel">
            <i class="bi bi-calendar-plus me-2"></i>
            Tạo yêu cầu nghỉ phép
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="row g-3">
              <!-- Leave Type -->
              <div class="col-md-6">
                <label class="form-label">
                  Loại nghỉ phép <span class="text-danger">*</span>
                </label>
                <select
                  v-model="formData.type"
                  class="form-select"
                  :class="{ 'is-invalid': errors.type }"
                  required
                >
                  <option value="">Chọn loại nghỉ phép</option>
                  <option value="annual">Nghỉ phép năm</option>
                  <option value="sick">Nghỉ ốm</option>
                  <option value="personal">Nghỉ cá nhân</option>
                  <option value="wfh">Làm việc từ xa</option>
                  <option value="unpaid">Nghỉ không lương</option>
                  <option value="other">Khác</option>
                </select>
                <div v-if="errors.type" class="invalid-feedback">{{ errors.type }}</div>
              </div>

              <!-- Number of Days -->
              <div class="col-md-6">
                <label class="form-label">
                  Số ngày nghỉ <span class="text-danger">*</span>
                </label>
                <input
                  v-model.number="formData.days"
                  type="number"
                  class="form-control"
                  min="1"
                  max="30"
                  required
                />
              </div>

              <!-- Start Date -->
              <div class="col-md-6">
                <label class="form-label">
                  Ngày bắt đầu <span class="text-danger">*</span>
                </label>
                <input
                  v-model="formData.start_date"
                  type="date"
                  class="form-control"
                  :class="{ 'is-invalid': errors.start_date }"
                  :min="today"
                  required
                />
                <div v-if="errors.start_date" class="invalid-feedback">{{ errors.start_date }}</div>
              </div>

              <!-- End Date -->
              <div class="col-md-6">
                <label class="form-label">
                  Ngày kết thúc <span class="text-danger">*</span>
                </label>
                <input
                  v-model="formData.end_date"
                  type="date"
                  class="form-control"
                  :class="{ 'is-invalid': errors.end_date }"
                  :min="formData.start_date || today"
                  required
                />
                <div v-if="errors.end_date" class="invalid-feedback">{{ errors.end_date }}</div>
              </div>

              <!-- Reason -->
              <div class="col-12">
                <label class="form-label">
                  Lý do nghỉ phép <span class="text-danger">*</span>
                </label>
                <textarea
                  v-model="formData.reason"
                  class="form-control"
                  rows="3"
                  placeholder="Vui lòng nêu rõ lý do nghỉ phép..."
                  :class="{ 'is-invalid': errors.reason }"
                  required
                ></textarea>
                <div v-if="errors.reason" class="invalid-feedback">{{ errors.reason }}</div>
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="closeModal">
            Hủy
          </button>
          <button
            type="button"
            class="btn btn-primary"
            :disabled="submitting"
            @click="handleSubmit"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ submitting ? 'Đang gửi...' : 'Gửi yêu cầu' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import type { CreateLeaveRequestData, LeaveType } from '@/types/leave';

interface Props {
  employeeId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  employeeId: 'current-user-id'
});

const emit = defineEmits<{
  submit: [data: CreateLeaveRequestData];
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const today = new Date().toISOString().split('T')[0];
const submitting = ref(false);

const formData = reactive({
  type: '',
  start_date: '',
  end_date: '',
  days: 1,
  reason: ''
});

const errors = reactive({
  type: '',
  start_date: '',
  end_date: '',
  reason: ''
});

function validate(): boolean {
  let isValid = true;
  Object.keys(errors).forEach(key => errors[key as keyof typeof errors] = '');

  if (!formData.type) {
    errors.type = 'Vui lòng chọn loại nghỉ phép';
    isValid = false;
  }

  if (!formData.start_date) {
    errors.start_date = 'Vui lòng chọn ngày bắt đầu';
    isValid = false;
  }

  if (!formData.end_date) {
    errors.end_date = 'Vui lòng chọn ngày kết thúc';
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
  if (!validate()) return;

  submitting.value = true;

  const data: CreateLeaveRequestData = {
    employee_id: props.employeeId,
    leave_type: formData.type as LeaveType,
    start_date: formData.start_date,
    end_date: formData.end_date,
    days_count: formData.days,
    reason: formData.reason.trim()
  };

  emit('submit', data);

  await new Promise(resolve => setTimeout(resolve, 500));

  submitting.value = false;
  resetForm();
  closeModal();
}

function resetForm() {
  formData.type = '';
  formData.start_date = '';
  formData.end_date = '';
  formData.days = 1;
  formData.reason = '';
  Object.keys(errors).forEach(key => errors[key as keyof typeof errors] = '');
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
  emit('close');
}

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
@import '@/assets/styles/mixins';

.modal-content {
  border-radius: 12px;
  border: none;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-header {
  border-bottom: 1px solid $border-color;
  padding: 20px 24px;

  .modal-title {
    font-size: 18px;
    font-weight: 600;
    color: $gray-900;
    display: flex;
    align-items: center;
  }
}

.modal-body {
  padding: 24px;
}

.modal-footer {
  border-top: 1px solid $border-color;
  padding: 16px 24px;

  .btn {
    font-size: 14px;
    padding: 8px 20px;
    border-radius: 8px;
    font-weight: 500;
  }
}

.form-label {
  font-weight: 500;
  color: $gray-700;
  margin-bottom: 8px;
}

.form-control,
.form-select {
  border-radius: 8px;
  border: 1px solid $border-color;
  padding: 10px 14px;
  font-size: 14px;

  &:focus {
    border-color: $primary;
    box-shadow: 0 0 0 3px rgba($primary, 0.1);
  }
}

textarea.form-control {
  resize: none;
  line-height: 1.6;
}
</style>
