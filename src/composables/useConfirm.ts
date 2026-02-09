/**
 * @file useConfirm.ts
 * @description Composable for confirmation dialogs
 */

import { reactive, ref } from 'vue';
import type { ConfirmDialogType } from '@/types/shared';

export interface ConfirmOptions {
  title?: string;
  message: string;
  details?: string;
  type?: ConfirmDialogType;
  confirmText?: string;
  cancelText?: string;
}

export function useConfirm() {
  const confirmDialogRef = ref<any>(null);

  const confirmDialog = reactive<{
    title: string;
    message: string;
    details: string;
    type: ConfirmDialogType;
    confirmText: string;
    onConfirm: () => void;
    onCancel: () => void;
  }>({
    title: '',
    message: '',
    details: '',
    type: 'warning',
    confirmText: 'Xác nhận',
    onConfirm: () => {},
    onCancel: () => {}
  });

  function showConfirm(options: ConfirmOptions, onConfirm: () => void | Promise<void>) {
    confirmDialog.title = options.title || 'Xác nhận';
    confirmDialog.message = options.message;
    confirmDialog.details = options.details || '';
    confirmDialog.type = options.type || 'warning';
    confirmDialog.confirmText = options.confirmText || 'Xác nhận';

    confirmDialog.onConfirm = async () => {
      try {
        confirmDialogRef.value?.setLoading(true);
        await onConfirm();
        confirmDialogRef.value?.setLoading(false);
        confirmDialogRef.value?.closeModal();
      } catch {
        confirmDialogRef.value?.setLoading(false);
        // Error occurred during confirm action
      }
    };

    confirmDialog.onCancel = () => {
      // Optional cancel handler
    };

    confirmDialogRef.value?.openModal();
  }

  function showDeleteConfirm(itemName: string, onConfirm: () => void | Promise<void>, details?: string) {
    showConfirm(
      {
        title: 'Xác nhận xóa',
        message: `Bạn có chắc muốn xóa "${itemName}"?`,
        details: details || 'Hành động này không thể hoàn tác.',
        type: 'danger',
        confirmText: 'Xóa'
      },
      onConfirm
    );
  }

  return {
    confirmDialogRef,
    confirmDialog,
    showConfirm,
    showDeleteConfirm
  };
}
