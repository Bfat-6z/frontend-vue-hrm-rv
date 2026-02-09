/**
 * @file useAttendance.ts
 * @description Composable for attendance state management and CRUD operations
 */

import { ref, reactive, computed, onMounted } from 'vue';
import type {
  Attendance,
  AttendanceFilters,
  AttendanceStats,
  CreateAttendanceData,
  UpdateAttendanceData,
  AttendanceStatus
} from '@/types/attendance';

// Mock data generator
function generateMockAttendance(month: number, year: number): Attendance[] {
  const employees = [
    { id: '1', code: 'EMP001', name: 'Nguyễn Văn A', avatar: '', department: 'IT', salary: 15000000 },
    { id: '2', code: 'EMP002', name: 'Trần Thị B', avatar: '', department: 'HR', salary: 12000000 },
    { id: '3', code: 'EMP003', name: 'Lê Văn C', avatar: '', department: 'Finance', salary: 18000000 },
    { id: '4', code: 'EMP004', name: 'Phạm Thị D', avatar: '', department: 'Marketing', salary: 13000000 },
    { id: '5', code: 'EMP005', name: 'Hoàng Văn E', avatar: '', department: 'IT', salary: 16000000 },
    { id: '6', code: 'EMP006', name: 'Ngô Thị F', avatar: '', department: 'Sales', salary: 14000000 },
    { id: '7', code: 'EMP007', name: 'Đặng Văn G', avatar: '', department: 'IT', salary: 17000000 },
    { id: '8', code: 'EMP008', name: 'Bùi Thị H', avatar: '', department: 'HR', salary: 11000000 }
  ];

  const daysInMonth = new Date(year, month, 0).getDate();
  const attendances: Attendance[] = [];
  const now = new Date();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    const dayOfWeek = date.getDay();

    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    // Don't generate future dates
    if (date > now) continue;

    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

    employees.forEach((emp, index) => {
      const isPast = date < now;
      const random = Math.random();

      let status: AttendanceStatus = 'present';
      let checkIn = '';
      let checkOut = '';
      let workingHours = 0;
      let workHoursFormatted = '';
      let notes = '';

      if (!isPast) {
        // Future dates - no data
        status = 'present';
      } else if (random > 0.9) {
        // Absent (10%)
        status = 'absent';
        notes = 'Vắng mặt không phép';
      } else if (random > 0.85) {
        // On leave (5%)
        status = 'leave';
        notes = 'Nghỉ phép';
      } else if (random > 0.8) {
        // Half day (5%)
        status = 'half-day';
        const arrivalHour = 7 + Math.floor(Math.random() * 2);
        const arrivalMinute = Math.floor(Math.random() * 60);
        checkIn = `${String(arrivalHour).padStart(2, '0')}:${String(arrivalMinute).padStart(2, '0')}`;
        checkOut = `12:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
        const hours = 12 - arrivalHour;
        const minutes = Math.abs(arrivalMinute);
        workingHours = hours * 60 + minutes;
        workHoursFormatted = `${hours}h ${minutes}m`;
        notes = 'Nửa ngày';
      } else if (random > 0.65) {
        // Late (15%)
        const lateMinutes = Math.floor(Math.random() * 45) + 5;
        status = 'late';
        const checkInHour = 8;
        const checkInMinute = lateMinutes;
        checkIn = `${String(checkInHour).padStart(2, '0')}:${String(checkInMinute).padStart(2, '0')}`;
        const checkOutHour = 17 + Math.floor(Math.random() * 2);
        const checkOutMinute = Math.floor(Math.random() * 60);
        checkOut = `${String(checkOutHour).padStart(2, '0')}:${String(checkOutMinute).padStart(2, '0')}`;
        const totalMinutes = (checkOutHour - checkInHour) * 60 + (checkOutMinute - checkInMinute);
        workingHours = totalMinutes;
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        workHoursFormatted = `${hours}h ${minutes}m`;
        notes = `Đi muộn ${lateMinutes} phút`;
      } else {
        // Present (65%)
        const arrivalHour = 7 + Math.floor(Math.random() * 2);
        const arrivalMinute = Math.floor(Math.random() * 60);
        checkIn = `${String(arrivalHour).padStart(2, '0')}:${String(arrivalMinute).padStart(2, '0')}`;
        const checkOutHour = 17 + Math.floor(Math.random() * 2);
        const checkOutMinute = Math.floor(Math.random() * 60);
        checkOut = `${String(checkOutHour).padStart(2, '0')}:${String(checkOutMinute).padStart(2, '0')}`;
        const totalMinutes = (checkOutHour - arrivalHour) * 60 + (checkOutMinute - arrivalMinute);
        workingHours = totalMinutes;
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;
        workHoursFormatted = `${hours}h ${minutes}m`;
      }

      attendances.push({
        id: `${emp.id}-${day}`,
        employee_id: emp.id,
        employee_code: emp.code,
        employee_name: emp.name,
        employee_avatar: emp.avatar,
        department: emp.department,
        salary: emp.salary,
        date: dateStr,
        check_in: checkIn || undefined,
        check_out: checkOut || undefined,
        working_hours: workingHours || undefined,
        work_hours_formatted: workHoursFormatted || undefined,
        status,
        notes: notes || undefined,
        late_minutes: status === 'late' ? parseInt(notes?.match(/\d+/)?.[0] || '0') : undefined,
        created_at: dateStr,
        updated_at: dateStr
      });
    });
  }

  return attendances;
}

function generateMockStats(attendances: Attendance[]): AttendanceStats {
  const total = attendances.filter(a => a.status !== 'leave' && a.status !== 'absent').length;
  const present = attendances.filter(a => a.status === 'present').length;
  const late = attendances.filter(a => a.status === 'late').length;
  const absent = attendances.filter(a => a.status === 'absent').length;
  const leave = attendances.filter(a => a.status === 'leave' || a.status === 'half-day').length;

  const totalWorkingMinutes = attendances
    .filter(a => a.working_hours)
    .reduce((sum, a) => sum + (a.working_hours || 0), 0);

  return {
    total_days: total,
    on_time: present,
    late: late,
    absent: absent,
    leave: leave,
    working_hours_avg: total > 0 ? totalWorkingMinutes / 60 / total : 0,
    on_time_rate: total > 0 ? (present / total) * 100 : 0
  };
}

// Global state
const _attendances = ref<Attendance[]>([]);
const _loading = ref(false);
const _error = ref<string | null>(null);
const _filters = reactive<AttendanceFilters>({
  month: String(new Date().getMonth() + 1),
  year: String(new Date().getFullYear()),
  status: 'all',
  employee_id: undefined,
  search: ''
});

export function useAttendance() {
  const loading = computed(() => _loading.value);
  const error = computed(() => _error.value);

  const filteredAttendances = computed(() => {
    let result = [..._attendances.value];

    // Filter by status
    if (_filters.status !== 'all') {
      result = result.filter(a => a.status === _filters.status);
    }

    // Filter by employee
    if (_filters.employee_id) {
      result = result.filter(a => a.employee_id === _filters.employee_id);
    }

    // Filter by search
    if (_filters.search) {
      const search = _filters.search.toLowerCase();
      result = result.filter(a =>
        a.employee_name.toLowerCase().includes(search) ||
        a.employee_code.toLowerCase().includes(search) ||
        a.department.toLowerCase().includes(search)
      );
    }

    // Sort by date descending
    result.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return result;
  });

  const stats = computed(() => generateMockStats(_attendances.value));

  const currentMonthYear = computed(() => {
    const month = parseInt(_filters.month);
    const year = parseInt(_filters.year);
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });
  });

  async function fetchAttendances() {
    _loading.value = true;
    _error.value = null;

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));

      const month = parseInt(_filters.month);
      const year = parseInt(_filters.year);

      _attendances.value = generateMockAttendance(month, year);
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to fetch attendances';
    } finally {
      _loading.value = false;
    }
  }

  async function createAttendance(data: CreateAttendanceData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const newAttendance: Attendance = {
        id: `att-${Date.now()}`,
        ...data,
        employee_code: 'EMP001',
        employee_name: 'Nguyễn Văn A',
        department: 'IT',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      _attendances.value.unshift(newAttendance);
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to create attendance';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function updateAttendance(data: UpdateAttendanceData): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      const index = _attendances.value.findIndex(a => a.id === data.id);
      if (index === -1) {
        _error.value = 'Attendance not found';
        return false;
      }

      _attendances.value[index] = {
        ..._attendances.value[index],
        ...data,
        updated_at: new Date().toISOString()
      };

      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to update attendance';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  async function deleteAttendance(id: string): Promise<boolean> {
    _loading.value = true;
    _error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 300));

      _attendances.value = _attendances.value.filter(a => a.id !== id);
      return true;
    } catch (e: unknown) {
      _error.value = e instanceof Error ? e.message : 'Failed to delete attendance';
      return false;
    } finally {
      _loading.value = false;
    }
  }

  function updateFilters(newFilters: Partial<AttendanceFilters>) {
    Object.assign(_filters, newFilters);
    fetchAttendances();
  }

  function getAttendanceById(id: string): Attendance | undefined {
    return _attendances.value.find(a => a.id === id);
  }

  return {
    // State
    attendances: computed(() => _attendances.value),
    filteredAttendances,
    loading,
    error,
    filters: computed(() => _filters),
    stats,
    currentMonthYear,

    // Actions
    fetchAttendances,
    createAttendance,
    updateAttendance,
    deleteAttendance,
    updateFilters,
    getAttendanceById
  };
}
