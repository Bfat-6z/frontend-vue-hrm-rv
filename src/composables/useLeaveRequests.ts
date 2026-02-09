/**
 * @file useLeaveRequests.ts
 * @description Composable for leave requests management
 */

import { ref, computed } from 'vue';
import type {
  LeaveRequest,
  CreateLeaveRequestData,
  LeaveStatus,
  LeaveType
} from '@/types/leave';

// Mock data
function generateMockLeaveRequests(): LeaveRequest[] {
  const employees = [
    { id: '1', code: 'EMP001', name: 'Nguyễn Văn A', department: 'IT' },
    { id: '2', code: 'EMP002', name: 'Trần Thị B', department: 'HR' },
    { id: '3', code: 'EMP003', name: 'Lê Văn C', department: 'Finance' },
    { id: '4', code: 'EMP004', name: 'Phạm Thị D', department: 'Marketing' },
    { id: '5', code: 'EMP005', name: 'Hoàng Văn E', department: 'IT' },
  ];

  const leaveTypes: LeaveType[] = ['annual', 'sick', 'personal', 'maternity', 'unpaid'];
  const statuses: LeaveStatus[] = ['pending', 'approved', 'rejected'];

  const requests: LeaveRequest[] = [];
  const today = new Date();

  employees.forEach((emp, index) => {
    const numRequests = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < numRequests; i++) {
      const daysAgo = Math.floor(Math.random() * 60);
      const createdDate = new Date(today);
      createdDate.setDate(createdDate.getDate() - daysAgo);

      const startDaysOffset = Math.floor(Math.random() * 30) - 15;
      const startDate = new Date(today);
      startDate.setDate(startDate.getDate() + startDaysOffset);

      const daysCount = Math.floor(Math.random() * 5) + 1;
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + daysCount - 1);

      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const leaveType = leaveTypes[Math.floor(Math.random() * leaveTypes.length)];

      requests.push({
        id: `leave-${emp.id}-${i}`,
        employee_id: emp.id,
        employee_code: emp.code,
        employee_name: emp.name,
        department: emp.department,
        leave_type: leaveType,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        days_count: daysCount,
        reason: Math.random() > 0.5 ? 'Việc gia đình' : undefined,
        status,
        approved_by: status === 'approved' ? 'Admin' : undefined,
        approved_at: status === 'approved' ? createdDate.toISOString() : undefined,
        rejected_reason: status === 'rejected' ? 'Không đủ điều kiện' : undefined,
        created_at: createdDate.toISOString(),
        updated_at: createdDate.toISOString()
      });
    }
  });

  return requests.sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

// Global state
const _requests = ref<LeaveRequest[]>([]);
const _loading = ref(false);
const _error = ref<string | null>(null);

export function useLeaveRequests() {
  const requests = computed(() => _requests.value);
  const loading = computed(() => _loading.value);
  const error = computed(() => _error.value);

  const stats = computed(() => ({
    total: _requests.value.length,
    pending: _requests.value.filter(r => r.status === 'pending').length,
    approved: _requests.value.filter(r => r.status === 'approved').length,
    rejected: _requests.value.filter(r => r.status === 'rejected').length
  }));

  async function fetchRequests() {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      _requests.value = generateMockLeaveRequests();
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to fetch leave requests';
    } finally {
      _loading.value = false;
    }
  }

  async function createRequest(data: CreateLeaveRequestData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const newRequest: LeaveRequest = {
        id: `leave-${Date.now()}`,
        employee_code: 'EMP001',
        employee_name: 'Nguyễn Văn A',
        department: 'IT',
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...data
      };

      _requests.value.unshift(newRequest);
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to create request';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function approveRequest(id: string): Promise<boolean> {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const request = _requests.value.find(r => r.id === id);
      if (request) {
        request.status = 'approved';
        request.approved_by = 'Admin';
        request.approved_at = new Date().toISOString();
        request.updated_at = new Date().toISOString();
      }
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to approve request';
      return false;
    }
  }

  async function rejectRequest(id: string, reason?: string): Promise<boolean> {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const request = _requests.value.find(r => r.id === id);
      if (request) {
        request.status = 'rejected';
        request.rejected_reason = reason || 'Không được duyệt';
        request.updated_at = new Date().toISOString();
      }
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to reject request';
      return false;
    }
  }

  async function cancelRequest(id: string): Promise<boolean> {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const request = _requests.value.find(r => r.id === id);
      if (request) {
        request.status = 'cancelled';
        request.updated_at = new Date().toISOString();
      }
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to cancel request';
      return false;
    }
  }

  return {
    requests,
    loading,
    error,
    stats,
    fetchRequests,
    createRequest,
    approveRequest,
    rejectRequest,
    cancelRequest
  };
}
