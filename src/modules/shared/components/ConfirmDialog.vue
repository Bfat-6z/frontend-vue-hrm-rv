<template>
  <div 
    ref="modalRef" 
    class="modal fade" 
    tabindex="-1" 
    aria-labelledby="confirmDialogLabel" 
    aria-hidden="true"
    data-bs-backdrop="static"
  >
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header" :class="headerClass">
          <div class="modal-header-content">
            <i :class="['bi', iconClass, 'modal-icon']"></i>
            <h5 class="modal-title" id="confirmDialogLabel">{{ title }}</h5>
          </div>
          <button type="button" class="btn-close" @click="handleCancel" :disabled="loading"></button>
        </div>
        <div class="modal-body">
          <p v-if="message" class="confirm-message">{{ message }}</p>
          <div v-if="details" class="confirm-details">
            <i class="bi bi-info-circle"></i>
            <span>{{ details }}</span>
          </div>
        </div>
        <div class="modal-footer">
          <button 
            type="button" 
            class="btn btn-secondary" 
            @click="handleCancel"
            :disabled="loading"
          >
            {{ cancelText }}
          </button>
          <button 
            type="button" 
            :class="['btn', confirmButtonClass]"
            @click="handleConfirm"
            :disabled="loading"
          >
            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
            {{ loading ? loadingText : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onBeforeUnmount } from 'vue';
import Modal from 'bootstrap/js/dist/modal';
import type { ConfirmDialogType } from '@/types/shared';

interface Props {
  title?: string;
  message?: string;
  details?: string;
  confirmText?: string;
  cancelText?: string;
  loadingText?: string;
  type?: ConfirmDialogType;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Xác nhận',
  message: 'Bạn có chắc chắn muốn thực hiện hành động này?',
  details: '',
  confirmText: 'Xác nhận',
  cancelText: 'Hủy',
  loadingText: 'Đang xử lý...',
  type: 'warning'
});

const emit = defineEmits<{
  confirm: [];
  cancel: [];
}>();

const modalRef = ref<HTMLElement | null>(null);
let modalInstance: Modal | null = null;

const loading = ref(false);

const headerClass = computed(() => {
  switch (props.type) {
    case 'danger':
      return 'header-danger';
    case 'warning':
      return 'header-warning';
    case 'info':
      return 'header-info';
    case 'success':
      return 'header-success';
    default:
      return 'header-warning';
  }
});

const iconClass = computed(() => {
  switch (props.type) {
    case 'danger':
      return 'bi-exclamation-triangle-fill text-danger';
    case 'warning':
      return 'bi-exclamation-circle-fill text-warning';
    case 'info':
      return 'bi-info-circle-fill text-info';
    case 'success':
      return 'bi-check-circle-fill text-success';
    default:
      return 'bi-exclamation-circle-fill text-warning';
  }
});

const confirmButtonClass = computed(() => {
  switch (props.type) {
    case 'danger':
      return 'btn-danger';
    case 'warning':
      return 'btn-warning';
    case 'info':
      return 'btn-info';
    case 'success':
      return 'btn-success';
    default:
      return 'btn-warning';
  }
});

function openModal() {
  if (modalRef.value) {
    if (!modalInstance) {
      modalInstance = new Modal(modalRef.value);
    }
    loading.value = false;
    modalInstance.show();
  }
}

function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
}

function handleConfirm() {
  emit('confirm');
}

function handleCancel() {
  if (!loading.value) {
    emit('cancel');
    closeModal();
  }
}

function setLoading(state: boolean) {
  loading.value = state;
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
  closeModal,
  setLoading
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
  border-radius: 12px 12px 0 0;

  &.header-danger {
    background: #fef2f2;
    border-bottom-color: #fecaca;
  }

  &.header-warning {
    background: #fefce8;
    border-bottom-color: #fef08a;
  }

  &.header-info {
    background: #eff6ff;
    border-bottom-color: #bfdbfe;
  }

  &.header-success {
    background: #f0fdf4;
    border-bottom-color: #bbf7d0;
  }
}

.modal-header-content {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
}

.modal-icon {
  font-size: 24px;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.modal-body {
  padding: 24px;
}

.confirm-message {
  font-size: 14px;
  color: #374151;
  margin: 0;
  line-height: 1.6;
  white-space: pre-line;
}

.confirm-details {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-top: 16px;
  padding: 12px;
  background: #f9fafb;
  border-left: 3px solid #3b82f6;
  border-radius: 6px;
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;

  i {
    font-size: 16px;
    color: #3b82f6;
    flex-shrink: 0;
    margin-top: 2px;
  }
}

.modal-footer {
  border-top: 1px solid #e5e7eb;
  padding: 16px 24px;
  gap: 8px;

  .btn {
    font-size: 14px;
    padding: 8px 20px;
    border-radius: 8px;
    font-weight: 500;
    min-width: 100px;
  }
}

.btn-close {
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
