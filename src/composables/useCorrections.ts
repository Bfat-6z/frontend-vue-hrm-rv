/**
 * @file useCorrections.ts
 * @description Composable for attendance correction requests
 */

import { ref, computed } from 'vue';
import type { CorrectionRequest, CreateCorrectionData, ApproveCorrectionData } from '@/types/correction';

// Mock data
function generateMockCorrections(): CorrectionRequest[] {
  return [
    {
      id: 'corr-1',
      employee_id: '1',
      employee_code: 'EMP001',
      employee_name: 'Nguyễn Văn A',
      date: '2026-02-03',
      original_check_in: '08:45',
      original_check_out: '17:30',
      corrected_check_in: '08:00',
      corrected_check_out: '17:30',
      reason: 'Quên chấm công sáng, đã có mặt từ 8h',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'corr-2',
      employee_id: '2',
      employee_code: 'EMP002',
      employee_name: 'Trần Thị B',
      date: '2026-02-01',
      original_check_in: undefined,
      original_check_out: '17:30',
      corrected_check_in: '08:30',
      corrected_check_out: '17:30',
      reason: 'Thiết bị chấm công lỗi sáng hôm đó',
      status: 'approved',
      approved_by: 'Admin',
      approved_at: new Date().toISOString(),
      admin_notes: 'Đã xác nhận với bảo vệ',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];
}

const _corrections = ref<CorrectionRequest[]>([]);
const _loading = ref(false);
const _error = ref<string | null>(null);

export function useCorrections() {
  const corrections = computed(() => _corrections.value);
  const loading = computed(() => _loading.value);
  const error = computed(() => _error.value);

  const pendingCorrections = computed(() =>
    _corrections.value.filter(c => c.status === 'pending')
  );

  async function fetchCorrections(): Promise<void> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      _corrections.value = generateMockCorrections();
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to fetch corrections';
    } finally {
      _loading.value = false;
    }
  }

  async function createCorrection(data: CreateCorrectionData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const newCorrection: CorrectionRequest = {
        id: `corr-${Date.now()}`,
        employee_code: 'EMP001',
        employee_name: 'Current User',
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data
      };

      _corrections.value.unshift(newCorrection);
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to create correction';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function approveCorrection(data: ApproveCorrectionData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const correction = _corrections.value.find(c => c.id === data.id);
      if (!correction) {
        _error.value = 'Correction not found';
        return false;
      }

      correction.status = data.decision === 'approve' ? 'approved' : 'rejected';
      correction.admin_notes = data.admin_notes;
      correction.approved_by = 'Admin';
      correction.approved_at = new Date().toISOString();
      correction.updated_at = new Date().toISOString();

      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to process correction';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  return {
    corrections,
    pendingCorrections,
    loading,
    error,
    fetchCorrections,
    createCorrection,
    approveCorrection
  };
}
