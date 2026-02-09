/**
 * @file useShifts.ts
 * @description Composable for shift management
 */

import { ref, computed } from 'vue';
import type { Shift, CreateShiftData, UpdateShiftData, ShiftAssignment } from '@/types/shift';

// Mock data generator
function generateMockShifts(): Shift[] {
  return [
    {
      id: 'shift-1',
      name: 'Ca sáng',
      start_time: '08:00',
      end_time: '12:00',
      break_duration: 0,
      days_of_week: [1, 2, 3, 4, 5, 6],
      employee_count: 0, // Will be calculated from assignments
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'shift-2',
      name: 'Ca chiều',
      start_time: '13:00',
      end_time: '17:30',
      break_duration: 30,
      days_of_week: [1, 2, 3, 4, 5],
      employee_count: 0, // Will be calculated from assignments
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'shift-3',
      name: 'Ca hành chính',
      start_time: '08:00',
      end_time: '17:30',
      break_duration: 60,
      days_of_week: [1, 2, 3, 4, 5],
      employee_count: 0, // Will be calculated from assignments
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: 'shift-4',
      name: 'Ca tối',
      start_time: '18:00',
      end_time: '22:00',
      break_duration: 0,
      days_of_week: [1, 2, 3, 4, 5, 6, 0],
      employee_count: 0, // Will be calculated from assignments
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ];
}

// Global state
const _shifts = ref<Shift[]>([]);
const _loading = ref(false);
const _error = ref<string | null>(null);

// Shift assignments storage (in-memory, would be from API in production)
const _shiftAssignments = ref<Map<string, string[]>>(new Map([
  ['shift-1', ['1', '2', '3', '4', '5']],
  ['shift-2', ['1', '3', '6']],
  ['shift-3', ['2', '4']],
  ['shift-4', ['5', '6']]
]));

export function useShifts() {
  const shifts = computed(() => _shifts.value);
  const loading = computed(() => _loading.value);
  const error = computed(() => _error.value);

  async function fetchShifts(): Promise<void> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const mockShifts = generateMockShifts();
      
      // Sync employee_count from assignments
      _shifts.value = mockShifts.map(shift => ({
        ...shift,
        employee_count: _shiftAssignments.value.get(shift.id)?.length || 0
      }));
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to fetch shifts';
    } finally {
      _loading.value = false;
    }
  }

  async function createShift(data: CreateShiftData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const newShift: Shift = {
        id: `shift-${Date.now()}`,
        ...data,
        employee_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      _shifts.value.push(newShift);
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to create shift';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function updateShift(data: UpdateShiftData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      const index = _shifts.value.findIndex(s => s.id === data.id);
      if (index === -1) {
        _error.value = 'Shift not found';
        return false;
      }

      _shifts.value[index] = {
        ..._shifts.value[index],
        ...data,
        updated_at: new Date().toISOString()
      };

      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to update shift';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function deleteShift(id: string): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // Remove shift
      _shifts.value = _shifts.value.filter(s => s.id !== id);
      
      // Remove assignments for this shift
      _shiftAssignments.value.delete(id);
      
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to delete shift';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function getShiftAssignedEmployees(shiftId: string): Promise<string[]> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 200));
      return _shiftAssignments.value.get(shiftId) || [];
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to fetch shift assignments';
      return [];
    } finally {
      _loading.value = false;
    }
  }

  async function assignEmployeesToShift(shiftId: string, employeeIds: string[]): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      // Update assignments
      _shiftAssignments.value.set(shiftId, [...employeeIds]);

      // Update employee count in shift
      const shift = _shifts.value.find(s => s.id === shiftId);
      if (shift) {
        shift.employee_count = employeeIds.length;
      }

      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to assign employees';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function removeEmployeeFromShift(shiftId: string, employeeId: string): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const currentAssignments = _shiftAssignments.value.get(shiftId) || [];
      const updatedAssignments = currentAssignments.filter(id => id !== employeeId);
      
      _shiftAssignments.value.set(shiftId, updatedAssignments);

      // Update employee count in shift
      const shift = _shifts.value.find(s => s.id === shiftId);
      if (shift) {
        shift.employee_count = updatedAssignments.length;
      }

      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to remove employee';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  function getEmployeeShifts(employeeId: string): Shift[] {
    const employeeShifts: Shift[] = [];
    
    _shiftAssignments.value.forEach((employeeIds, shiftId) => {
      if (employeeIds.includes(employeeId)) {
        const shift = _shifts.value.find(s => s.id === shiftId);
        if (shift) {
          employeeShifts.push(shift);
        }
      }
    });
    
    return employeeShifts;
  }

  function getAllAssignments(): Map<string, string[]> {
    return new Map(_shiftAssignments.value);
  }

  return {
    shifts,
    loading,
    error,
    fetchShifts,
    createShift,
    updateShift,
    deleteShift,
    getShiftAssignedEmployees,
    assignEmployeesToShift,
    removeEmployeeFromShift,
    getEmployeeShifts,
    getAllAssignments
  };
}
