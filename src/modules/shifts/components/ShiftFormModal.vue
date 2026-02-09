<template>
  <div 
    ref="modalRef" 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="shiftFormModalLabel" 
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="shiftFormModalLabel">
            {{ isEdit ? 'Chỉnh sửa ca làm việc' : 'Tạo ca làm việc mới' }}
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <!-- Shift Name -->
            <div class="mb-3">
              <label class="form-label">
                Tên ca làm việc <span class="text-danger">*</span>
              </label>
              <input
                v-model="formData.name"
                type="text"
                class="form-control"
                placeholder="Ví dụ: Ca sáng, Ca hành chính..."
                required
                minlength="3"
                maxlength="50"
              />
            </div>

            <!-- Time Range -->
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">
                  Giờ bắt đầu <span class="text-danger">*</span>
                </label>
                <input
                  v-model="formData.start_time"
                  type="time"
                  class="form-control"
                  required
                />
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">
                  Giờ kết thúc <span class="text-danger">*</span>
                </label>
                <input
                  v-model="formData.end_time"
                  type="time"
                  class="form-control"
                  required
                />
              </div>
            </div>

            <!-- Break Duration -->
            <div class="mb-3">
              <label class="form-label">
                Thời gian nghỉ giữa ca (phút)
              </label>
              <input
                v-model.number="formData.break_duration"
                type="number"
                class="form-control"
                min="0"
                max="120"
                placeholder="Ví dụ: 30, 60..."
              />
              <small class="form-text text-muted">Để trống nếu không có nghỉ giải lao</small>
            </div>

            <!-- Days of Week -->
            <div class="mb-3">
              <label class="form-label">
                Ngày làm việc <span class="text-danger">*</span>
              </label>
              <div class="days-selector">
                <div
                  v-for="day in daysOptions"
                  :key="day.value"
                  class="day-checkbox"
                >
                  <input
                    :id="`day-${day.value}`"
                    v-model="formData.days_of_week"
                    type="checkbox"
                    :value="day.value"
                    class="form-check-input"
                  />
                  <label :for="`day-${day.value}`" class="form-check-label">
                    {{ day.label }}
                  </label>
                </div>
              </div>
              <small v-if="formData.days_of_week.length === 0" class="text-danger">
                Vui lòng chọn ít nhất 1 ngày
              </small>
            </div>

            <!-- Notes -->
            <div class="mb-3">
              <label class="form-label">Ghi chú</label>
              <textarea
                v-model="formData.notes"
                class="form-control"
                rows="3"
                placeholder="Ghi chú thêm về ca làm việc..."
              ></textarea>
            </div>

            <!-- Validation Info -->
            <div v-if="validationError" class="alert alert-danger py-2 mb-0">
              <small>
                <i class="bi bi-exclamation-circle me-2"></i>
                {{ validationError }}
              </small>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="closeModal" :disabled="submitting">
            Hủy
          </button>
          <button 
            type="button" 
            class="btn btn-primary" 
            @click="handleSubmit" 
            :disabled="!isFormValid || submitting"
          >
            <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
            {{ submitting ? 'Đang lưu...' : (isEdit ? 'Cập nhật' : 'Tạo ca') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import type { Shift, CreateShiftData, UpdateShiftData } from '@/types/shift';

interface Props {
  isEdit?: boolean;
  shift?: Shift | null;
}

const props = withDefaults(defineProps<Props>(), {
  isEdit: false,
  shift: null
});

const emit = defineEmits<{
  submit: [data: CreateShiftData | UpdateShiftData];
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const formData = reactive({
  name: '',
  start_time: '08:00',
  end_time: '17:00',
  break_duration: 60,
  days_of_week: [] as number[],
  notes: ''
});

const submitting = ref(false);
const validationError = ref('');

const daysOptions = [
  { value: 1, label: 'T2' },
  { value: 2, label: 'T3' },
  { value: 3, label: 'T4' },
  { value: 4, label: 'T5' },
  { value: 5, label: 'T6' },
  { value: 6, label: 'T7' },
  { value: 0, label: 'CN' }
];

const isFormValid = computed(() => {
  return formData.name.trim().length >= 3 &&
         formData.start_time &&
         formData.end_time &&
         formData.days_of_week.length > 0 &&
         !validationError.value;
});

// Validate time range
watch([() => formData.start_time, () => formData.end_time], () => {
  if (formData.start_time && formData.end_time) {
    const start = new Date(`2000-01-01T${formData.start_time}`);
    const end = new Date(`2000-01-01T${formData.end_time}`);
    
    if (end <= start) {
      validationError.value = 'Giờ kết thúc phải sau giờ bắt đầu';
    } else {
      validationError.value = '';
    }
  }
});

// Populate form when editing
watch(() => props.shift, async (newShift) => {
  if (newShift && props.isEdit) {
    await nextTick();
    populateForm();
  }
}, { immediate: true });

function populateForm() {
  if (props.shift) {
    formData.name = props.shift.name;
    formData.start_time = props.shift.start_time;
    formData.end_time = props.shift.end_time;
    formData.break_duration = props.shift.break_duration;
    formData.days_of_week = [...props.shift.days_of_week];
    formData.notes = props.shift.notes || '';
  }
}

async function handleSubmit() {
  if (!isFormValid.value) return;

  submitting.value = true;

  const data: CreateShiftData | UpdateShiftData = props.isEdit && props.shift
    ? {
        id: props.shift.id,
        name: formData.name.trim(),
        start_time: formData.start_time,
        end_time: formData.end_time,
        break_duration: formData.break_duration,
        days_of_week: [...formData.days_of_week],
        notes: formData.notes.trim() || undefined
      }
    : {
        name: formData.name.trim(),
        start_time: formData.start_time,
        end_time: formData.end_time,
        break_duration: formData.break_duration,
        days_of_week: [...formData.days_of_week],
        notes: formData.notes.trim() || undefined
      };

  emit('submit', data);

  await new Promise(resolve => setTimeout(resolve, 500));
  
  submitting.value = false;
  resetForm();
  closeModal();
}

function resetForm() {
  formData.name = '';
  formData.start_time = '08:00';
  formData.end_time = '17:00';
  formData.break_duration = 60;
  formData.days_of_week = [];
  formData.notes = '';
  validationError.value = '';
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
  if (!props.isEdit) {
    resetForm();
  }
  emit('close');
}

// Cleanup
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
  }
}

.modal-body {
  padding: 24px;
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

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 6px;
}

.form-control,
.form-select {
  font-size: 14px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  padding: 8px 12px;

  &:focus {
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }
}

.days-selector {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
}

.day-checkbox {
  .form-check-input {
    display: none;

    &:checked + .form-check-label {
      background: #3b82f6;
      color: #fff;
      border-color: #3b82f6;
    }
  }

  .form-check-label {
    width: 100%;
    padding: 8px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    text-align: center;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.15s ease;
    user-select: none;

    &:hover {
      background: #f9fafb;
      border-color: #d1d5db;
    }
  }
}

.alert-danger {
  background: #fee2e2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  border-radius: 8px;
}

.form-text {
  font-size: 12px;
}
</style>
