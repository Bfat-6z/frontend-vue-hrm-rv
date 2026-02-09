<template>
  <div 
    ref="modalRef" 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="correctionFormLabel" 
    aria-hidden="true"
  >
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <div class="header-content">
            <div class="header-icon">
              <i class="bi bi-clock-history"></i>
            </div>
            <div class="header-text">
              <h5 class="modal-title" id="correctionFormLabel">Yêu cầu điều chỉnh chấm công</h5>
              <p class="modal-subtitle">Điền thông tin để gửi yêu cầu điều chỉnh</p>
            </div>
          </div>
          <button type="button" class="btn-close-custom" @click="closeModal" :disabled="submitting">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <form @submit.prevent="handleSubmit" class="correction-form">
            <!-- Section: Ngày cần điều chỉnh -->
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon">
                  <i class="bi bi-calendar3"></i>
                </div>
                <div class="section-title">Ngày cần điều chỉnh</div>
              </div>
              <div class="section-content">
                <div class="form-group">
                  <label class="form-label">
                    Chọn ngày
                    <span class="required-mark">*</span>
                  </label>
                  <input
                    v-model="formData.date"
                    type="date"
                    class="form-control form-control-lg"
                    :class="{ 'is-invalid': errors.date }"
                    :max="today"
                    required
                    @change="validateDate"
                  />
                  <div v-if="errors.date" class="invalid-feedback">
                    {{ errors.date }}
                  </div>
                  <div class="form-hint">
                    <i class="bi bi-info-circle"></i>
                    Chỉ có thể điều chỉnh các ngày trong quá khứ
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: Thông tin hiện tại -->
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon section-icon--info">
                  <i class="bi bi-info-lg"></i>
                </div>
                <div class="section-title">Thông tin chấm công hiện tại</div>
              </div>
              <div class="section-content">
                <div class="current-info-card">
                  <div class="info-grid">
                    <div class="info-item">
                      <div class="info-label">
                        <i class="bi bi-box-arrow-in-right"></i>
                        Giờ vào
                      </div>
                      <div class="info-value">{{ formData.original_check_in || 'Chưa chấm' }}</div>
                    </div>
                    <div class="info-item">
                      <div class="info-label">
                        <i class="bi bi-box-arrow-right"></i>
                        Giờ ra
                      </div>
                      <div class="info-value">{{ formData.original_check_out || 'Chưa chấm' }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: Thời gian điều chỉnh -->
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon section-icon--primary">
                  <i class="bi bi-clock"></i>
                </div>
                <div class="section-title">Thời gian điều chỉnh mới</div>
              </div>
              <div class="section-content">
                <div class="row g-3">
                  <div class="col-md-6">
                    <div class="form-group">
                      <label class="form-label">
                        Giờ vào (điều chỉnh)
                        <span class="required-mark">*</span>
                      </label>
                      <div class="time-input-wrapper">
                        <i class="bi bi-box-arrow-in-right input-icon"></i>
                        <input
                          v-model="formData.corrected_check_in"
                          type="time"
                          class="form-control form-control-lg time-input"
                          :class="{ 'is-invalid': errors.corrected_check_in }"
                          required
                          @change="validateTime"
                        />
                      </div>
                      <div v-if="errors.corrected_check_in" class="invalid-feedback d-block">
                        {{ errors.corrected_check_in }}
                      </div>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-group">
                      <label class="form-label">
                        Giờ ra (điều chỉnh)
                        <span class="required-mark">*</span>
                      </label>
                      <div class="time-input-wrapper">
                        <i class="bi bi-box-arrow-right input-icon"></i>
                        <input
                          v-model="formData.corrected_check_out"
                          type="time"
                          class="form-control form-control-lg time-input"
                          :class="{ 'is-invalid': errors.corrected_check_out }"
                          required
                          @change="validateTime"
                        />
                      </div>
                      <div v-if="errors.corrected_check_out" class="invalid-feedback d-block">
                        {{ errors.corrected_check_out }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: Lý do điều chỉnh -->
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon section-icon--warning">
                  <i class="bi bi-chat-left-text"></i>
                </div>
                <div class="section-title">Lý do điều chỉnh</div>
              </div>
              <div class="section-content">
                <div class="form-group">
                  <label class="form-label">
                    Mô tả lý do
                    <span class="required-mark">*</span>
                  </label>
                  <textarea
                    v-model="formData.reason"
                    class="form-control"
                    :class="{ 'is-invalid': errors.reason }"
                    rows="4"
                    placeholder="Vui lòng nêu rõ lý do cần điều chỉnh thời gian chấm công..."
                    required
                    minlength="10"
                    @input="validateReason"
                  ></textarea>
                  <div class="form-footer">
                    <div v-if="errors.reason" class="invalid-feedback d-block">
                      {{ errors.reason }}
                    </div>
                    <div class="char-counter" :class="{ 'text-danger': formData.reason.length < 10 }">
                      {{ formData.reason.length }}/10 ký tự tối thiểu
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section: Đính kèm -->
            <div class="form-section">
              <div class="section-header">
                <div class="section-icon section-icon--muted">
                  <i class="bi bi-paperclip"></i>
                </div>
                <div class="section-title">
                  Tệp đính kèm
                  <span class="optional-badge">Không bắt buộc</span>
                </div>
              </div>
              <div class="section-content">
                <div class="file-upload-area" :class="{ 'has-file': selectedFile }">
                  <input
                    type="file"
                    class="file-input"
                    id="fileUpload"
                    accept="image/*,.pdf"
                    @change="handleFileUpload"
                  />
                  <label for="fileUpload" class="file-upload-label">
                    <template v-if="!selectedFile">
                      <div class="upload-icon">
                        <i class="bi bi-cloud-arrow-up"></i>
                      </div>
                      <div class="upload-text">
                        <span class="upload-title">Kéo thả tệp hoặc nhấn để chọn</span>
                        <span class="upload-hint">Hình ảnh hoặc PDF (tối đa 5MB)</span>
                      </div>
                    </template>
                    <template v-else>
                      <div class="file-preview">
                        <i class="bi bi-file-earmark-check"></i>
                        <span class="file-name">{{ selectedFile.name }}</span>
                        <button type="button" class="file-remove" @click.prevent="removeFile">
                          <i class="bi bi-x"></i>
                        </button>
                      </div>
                    </template>
                  </label>
                </div>
              </div>
            </div>
          </form>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button 
            type="button" 
            class="btn btn-cancel" 
            @click="closeModal" 
            :disabled="submitting"
          >
            <i class="bi bi-x-lg"></i>
            <span>Hủy bỏ</span>
          </button>
          <button 
            type="button" 
            class="btn btn-submit" 
            @click="handleSubmit" 
            :disabled="!isFormValid || submitting"
          >
            <span v-if="submitting" class="btn-spinner"></span>
            <template v-else>
              <i class="bi bi-send"></i>
              <span>Gửi yêu cầu</span>
            </template>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import type { CreateCorrectionData } from '@/types/correction';

const emit = defineEmits<{
  submit: [data: CreateCorrectionData];
  close: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const today = new Date().toISOString().split('T')[0];
const selectedFile = ref<File | null>(null);

const formData = reactive({
  date: today,
  original_check_in: '08:45',
  original_check_out: '17:30',
  corrected_check_in: '08:00',
  corrected_check_out: '17:30',
  reason: '',
  attachment_url: ''
});

const errors = reactive({
  date: '',
  corrected_check_in: '',
  corrected_check_out: '',
  reason: ''
});

const submitting = ref(false);

const isFormValid = computed(() => {
  return formData.date &&
         formData.corrected_check_in &&
         formData.corrected_check_out &&
         formData.reason.trim().length >= 10 &&
         !errors.date &&
         !errors.corrected_check_in &&
         !errors.corrected_check_out &&
         !errors.reason;
});

// Validation functions
function validateDate(): void {
  if (!formData.date) {
    errors.date = 'Vui lòng chọn ngày cần điều chỉnh';
  } else if (formData.date > today) {
    errors.date = 'Không thể chọn ngày trong tương lai';
  } else {
    errors.date = '';
  }
}

function validateTime(): void {
  if (formData.corrected_check_in && formData.corrected_check_out) {
    if (formData.corrected_check_in >= formData.corrected_check_out) {
      errors.corrected_check_out = 'Giờ ra phải sau giờ vào';
    } else {
      errors.corrected_check_in = '';
      errors.corrected_check_out = '';
    }
  }
}

function validateReason(): void {
  if (formData.reason.trim().length < 10) {
    errors.reason = 'Lý do phải có ít nhất 10 ký tự';
  } else {
    errors.reason = '';
  }
}

function handleFileUpload(event: Event): void {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      alert('Tệp quá lớn. Vui lòng chọn tệp nhỏ hơn 5MB.');
      return;
    }
    selectedFile.value = file;
    formData.attachment_url = URL.createObjectURL(file);
  }
}

function removeFile(): void {
  selectedFile.value = null;
  formData.attachment_url = '';
  const fileInput = document.getElementById('fileUpload') as HTMLInputElement;
  if (fileInput) fileInput.value = '';
}

async function handleSubmit(): Promise<void> {
  if (!isFormValid.value) return;

  submitting.value = true;

  const data: CreateCorrectionData = {
    employee_id: 'current-user-id',
    date: formData.date,
    original_check_in: formData.original_check_in || undefined,
    original_check_out: formData.original_check_out || undefined,
    corrected_check_in: formData.corrected_check_in,
    corrected_check_out: formData.corrected_check_out,
    reason: formData.reason.trim(),
    attachment_url: formData.attachment_url || undefined
  };

  emit('submit', data);

  await new Promise(resolve => setTimeout(resolve, 500));
  
  submitting.value = false;
  resetForm();
  closeModal();
}

function resetForm(): void {
  formData.date = today;
  formData.corrected_check_in = '08:00';
  formData.corrected_check_out = '17:30';
  formData.reason = '';
  formData.attachment_url = '';
  selectedFile.value = null;
  
  errors.date = '';
  errors.corrected_check_in = '';
  errors.corrected_check_out = '';
  errors.reason = '';
}

function openModal(): void {
  if (modalRef.value) {
    if (!modalInstance) {
      modalInstance = new Modal(modalRef.value);
    }
    modalInstance.show();
  }
}

function closeModal(): void {
  if (modalInstance) {
    modalInstance.hide();
  }
  resetForm();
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
@import '@/assets/styles/variables';

// ============================================
// Modal Structure
// ============================================
.modal-content {
  border: none;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
}

.modal-header {
  background: linear-gradient(135deg, $primary 0%, darken($primary, 15%) 100%);
  color: white;
  padding: 24px 28px;
  border: none;
  position: relative;

  .header-content {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  .header-icon {
    width: 48px;
    height: 48px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;

    i {
      font-size: 24px;
    }
  }

  .header-text {
    .modal-title {
      font-size: 20px;
      font-weight: 600;
      margin: 0 0 4px 0;
    }

    .modal-subtitle {
      font-size: 14px;
      opacity: 0.9;
      margin: 0;
    }
  }

  .btn-close-custom {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 36px;
    height: 36px;
    background: rgba(255, 255, 255, 0.15);
    border: none;
    border-radius: 8px;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: rgba(255, 255, 255, 0.25);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    i {
      font-size: 18px;
    }
  }
}

.modal-body {
  padding: 0;
  max-height: calc(100vh - 250px);
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: $gray-100;
  }

  &::-webkit-scrollbar-thumb {
    background: $gray-300;
    border-radius: 3px;
  }
}

.modal-footer {
  background: $gray-50;
  border-top: 1px solid $gray-200;
  padding: 16px 24px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

// ============================================
// Form Sections
// ============================================
.form-section {
  border-bottom: 1px solid $gray-100;

  &:last-child {
    border-bottom: none;
  }
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  background: $gray-50;
}

.section-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: $gray-200;
  display: flex;
  align-items: center;
  justify-content: center;
  color: $gray-600;

  i {
    font-size: 16px;
  }

  &--info {
    background: rgba($info, 0.15);
    color: $info;
  }

  &--primary {
    background: rgba($primary, 0.15);
    color: $primary;
  }

  &--warning {
    background: rgba($warning, 0.15);
    color: darken($warning, 10%);
  }

  &--muted {
    background: $gray-200;
    color: $gray-500;
  }
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: $gray-800;
  display: flex;
  align-items: center;
  gap: 8px;
}

.optional-badge {
  font-size: 11px;
  font-weight: 500;
  color: $gray-500;
  background: $gray-200;
  padding: 2px 8px;
  border-radius: 4px;
}

.section-content {
  padding: 20px 24px;
}

// ============================================
// Form Elements
// ============================================
.form-group {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: $gray-700;
  margin-bottom: 8px;
}

.required-mark {
  color: $danger;
  margin-left: 2px;
}

.form-control {
  border: 1px solid $gray-300;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 14px;
  transition: all 0.15s ease;

  &:focus {
    border-color: $primary;
    box-shadow: 0 0 0 3px rgba($primary, 0.1);
  }

  &.is-invalid {
    border-color: $danger;

    &:focus {
      box-shadow: 0 0 0 3px rgba($danger, 0.1);
    }
  }

  &.form-control-lg {
    padding: 12px 16px;
    font-size: 15px;
  }
}

textarea.form-control {
  resize: none;
  line-height: 1.6;
}

.form-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: $gray-500;
  margin-top: 8px;

  i {
    font-size: 14px;
  }
}

.form-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.char-counter {
  font-size: 12px;
  color: $gray-500;

  &.text-danger {
    color: $danger;
  }
}

.invalid-feedback {
  font-size: 12px;
  color: $danger;
  margin-top: 6px;
}

// Time Input
.time-input-wrapper {
  position: relative;

  .input-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: $gray-400;
    font-size: 16px;
    pointer-events: none;
  }

  .time-input {
    padding-left: 44px;
    font-family: 'SF Mono', 'Menlo', monospace;
  }
}

// Current Info Card
.current-info-card {
  background: linear-gradient(135deg, $gray-50 0%, $gray-100 100%);
  border: 1px solid $gray-200;
  border-radius: 12px;
  padding: 16px 20px;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 576px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.info-item {
  .info-label {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    color: $gray-500;
    margin-bottom: 4px;

    i {
      font-size: 14px;
    }
  }

  .info-value {
    font-size: 18px;
    font-weight: 600;
    color: $gray-800;
    font-family: 'SF Mono', 'Menlo', monospace;
  }
}

// File Upload
.file-upload-area {
  position: relative;
  border: 2px dashed $gray-300;
  border-radius: 12px;
  background: $gray-50;
  transition: all 0.2s ease;

  &:hover {
    border-color: $primary;
    background: rgba($primary, 0.02);
  }

  &.has-file {
    border-style: solid;
    border-color: $success;
    background: rgba($success, 0.05);
  }
}

.file-input {
  position: absolute;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.file-upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 32px 20px;
  cursor: pointer;
  text-align: center;
}

.upload-icon {
  width: 56px;
  height: 56px;
  background: $gray-200;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;

  i {
    font-size: 28px;
    color: $gray-500;
  }
}

.upload-text {
  display: flex;
  flex-direction: column;
  gap: 4px;

  .upload-title {
    font-size: 14px;
    font-weight: 500;
    color: $gray-700;
  }

  .upload-hint {
    font-size: 12px;
    color: $gray-500;
  }
}

.file-preview {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px;

  i.bi-file-earmark-check {
    font-size: 32px;
    color: $success;
  }

  .file-name {
    font-size: 14px;
    font-weight: 500;
    color: $gray-800;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .file-remove {
    width: 28px;
    height: 28px;
    background: $gray-200;
    border: none;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.15s ease;

    &:hover {
      background: $danger;
      color: white;
    }

    i {
      font-size: 16px;
    }
  }
}

// ============================================
// Buttons
// ============================================
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 500;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;

  i {
    font-size: 16px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.btn-cancel {
  background: white;
  color: $gray-700;
  border: 1px solid $gray-300;

  &:hover:not(:disabled) {
    background: $gray-50;
    border-color: $gray-400;
  }
}

.btn-submit {
  background: linear-gradient(135deg, $primary 0%, darken($primary, 10%) 100%);
  color: white;
  min-width: 140px;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba($primary, 0.4);
  }
}

.btn-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// ============================================
// Responsive
// ============================================
@media (max-width: 576px) {
  .modal-header {
    padding: 20px;

    .header-icon {
      width: 40px;
      height: 40px;

      i {
        font-size: 20px;
      }
    }

    .header-text {
      .modal-title {
        font-size: 18px;
      }

      .modal-subtitle {
        font-size: 13px;
      }
    }
  }

  .section-header {
    padding: 14px 16px;
  }

  .section-content {
    padding: 16px;
  }

  .modal-footer {
    flex-direction: column;
    gap: 8px;

    .btn {
      width: 100%;
    }
  }
}
</style>
