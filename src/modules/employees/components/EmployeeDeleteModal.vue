<template>
  <div class="modal fade" :id="modalId" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <!-- Modal Header -->
        <div class="modal-header">
          <h5 class="modal-title">
            <i class="bi bi-exclamation-triangle text-warning me-2"></i>
            Xác nhận xóa nhân viên
          </h5>
          <button type="button" class="btn-close" @click="closeModal"></button>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">
          <div class="delete-confirmation">
            <div class="delete-icon">
              <i class="bi bi-trash"></i>
            </div>
            <h5 class="delete-title">Bạn có chắc chắn muốn xóa?</h5>
            <p class="delete-message">
              Nhân viên <strong>{{ employee?.last_name }} {{ employee?.first_name }}</strong>
              sẽ bị xóa vĩnh viễn khỏi hệ thống. Hành động này không thể hoàn tác.
            </p>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="modal-footer">
          <button type="button" class="btn btn-light" @click="closeModal" :disabled="deleting">
            Hủy
          </button>
          <button
            type="button"
            class="btn btn-danger"
            :disabled="deleting"
            @click="handleDelete"
          >
            <span v-if="deleting" class="spinner-border spinner-border-sm me-2"></span>
            <i v-else class="bi bi-trash me-2"></i>
            Xóa nhân viên
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount } from 'vue';
import type { Employee } from '@/types/employee';
import Modal from 'bootstrap/js/dist/modal';

interface Props {
  employee: Employee | null;
  deleting?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  employee: null,
  deleting: false
});

const emit = defineEmits<{
  'confirm': [id: string];
  'close': [];
}>();

const modalId = 'employeeDeleteModal';
let modalInstance: Modal | null = null;

// Close modal
function closeModal() {
  if (modalInstance) {
    modalInstance.hide();
  }
  emit('close');
}

// Handle delete confirmation
function handleDelete() {
  if (props.employee) {
    emit('confirm', props.employee.id);
  }
}

// Open modal
function openModal() {
  nextTick(() => {
    const modalEl = document.getElementById(modalId);
    if (modalEl) {
      modalInstance = new Modal(modalEl);
      modalInstance.show();
    }
  });
}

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

.modal-body {
  padding: $spacing-6;
}

.delete-confirmation {
  text-align: center;
}

.delete-icon {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: rgba($danger, 0.1);
  color: $danger;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto $spacing-4;
  font-size: 32px;
}

.delete-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  color: $gray-900;
  margin-bottom: $spacing-3;
}

.delete-message {
  color: $gray-600;
  margin: 0;
  line-height: $line-height-relaxed;

  strong {
    color: $gray-900;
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

  .btn-danger {
    background: $danger;
    border-color: $danger;

    &:hover:not(:disabled) {
      background: $danger-dark;
      border-color: $danger-dark;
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
