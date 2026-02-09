/**
 * @file useEmployees.ts
 * @description Composable for centralized Employee state management and CRUD operations
 */

import { ref, computed } from 'vue';
import type { Employee, EmployeeStatus, CreateEmployeeData, UpdateEmployeeData, EmployeeStats } from '@/types/employee';

// Mock data
const MOCK_EMPLOYEES: Employee[] = [
  {
    id: '1',
    employee_code: 'EMP001',
    first_name: 'Nguyễn',
    last_name: 'Văn A',
    email: 'nguyenvana@example.com',
    phone: '0901234567',
    department: 'Công nghệ thông tin',
    position: 'Senior Developer',
    status: 'active',
    hire_date: '2022-01-15',
    salary: 25000000,
    avatar: 'https://ui-avatars.com/api/?name=Nguyễn+Văn+A&background=4f46e5&color=fff',
    address: '123 Đường ABC, Quận 1, TP.HCM',
    emergency_contact: 'Nguyễn Thị B',
    emergency_phone: '0912345678',
    notes: 'Nhân viên xuất sắc',
    created_at: '2022-01-15T00:00:00Z',
    updated_at: '2024-01-15T00:00:00Z'
  },
  {
    id: '2',
    employee_code: 'EMP002',
    first_name: 'Trần',
    last_name: 'Thị B',
    email: 'tranb@example.com',
    phone: '0902345678',
    department: 'Nhân sự',
    position: 'HR Manager',
    status: 'active',
    hire_date: '2021-06-01',
    salary: 20000000,
    avatar: 'https://ui-avatars.com/api/?name=Trần+Thị+B&background=10b981&color=fff',
    address: '456 Đường DEF, Quận 3, TP.HCM',
    created_at: '2021-06-01T00:00:00Z',
    updated_at: '2024-01-10T00:00:00Z'
  },
  {
    id: '3',
    employee_code: 'EMP003',
    first_name: 'Lê',
    last_name: 'Văn C',
    email: 'levanc@example.com',
    phone: '0903456789',
    department: 'Tài chính',
    position: 'Kế toán trưởng',
    status: 'on-leave',
    hire_date: '2020-03-20',
    salary: 22000000,
    avatar: 'https://ui-avatars.com/api/?name=Lê+Văn+C&background=f59e0b&color=fff',
    address: '789 Đường GHI, Quận 5, TP.HCM',
    created_at: '2020-03-20T00:00:00Z',
    updated_at: '2024-02-01T00:00:00Z'
  },
  {
    id: '4',
    employee_code: 'EMP004',
    first_name: 'Phạm',
    last_name: 'Thị D',
    email: 'phamthid@example.com',
    phone: '0904567890',
    department: 'Marketing',
    position: 'Marketing Executive',
    status: 'active',
    hire_date: '2023-02-10',
    salary: 15000000,
    avatar: 'https://ui-avatars.com/api/?name=Phạm+Thị+D&background=ef4444&color=fff',
    created_at: '2023-02-10T00:00:00Z',
    updated_at: '2024-01-20T00:00:00Z'
  },
  {
    id: '5',
    employee_code: 'EMP005',
    first_name: 'Hoàng',
    last_name: 'Văn E',
    email: 'hoangvane@example.com',
    phone: '0905678901',
    department: 'Công nghệ thông tin',
    position: 'DevOps Engineer',
    status: 'inactive',
    hire_date: '2022-08-15',
    salary: 23000000,
    created_at: '2022-08-15T00:00:00Z',
    updated_at: '2024-01-25T00:00:00Z'
  },
  {
    id: '6',
    employee_code: 'EMP006',
    first_name: 'Đặng',
    last_name: 'Thị F',
    email: 'dangthif@example.com',
    phone: '0906789012',
    department: 'Customer Support',
    position: 'Support Lead',
    status: 'active',
    hire_date: '2021-11-01',
    salary: 12000000,
    avatar: 'https://ui-avatars.com/api/?name=Đặng+Thị+F&background=8b5cf6&color=fff',
    created_at: '2021-11-01T00:00:00Z',
    updated_at: '2024-02-05T00:00:00Z'
  }
];

export function useEmployees() {
  // State (instance-level, not module-level)
  const employees = ref<Employee[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed statistics
  const stats = computed<EmployeeStats>(() => ({
    total: employees.value.length,
    active: employees.value.filter((e: Employee) => e.status === 'active').length,
    inactive: employees.value.filter((e: Employee) => e.status === 'inactive').length,
    onLeave: employees.value.filter((e: Employee) => e.status === 'on-leave').length,
    terminated: employees.value.filter((e: Employee) => e.status === 'terminated').length
  }));

  // CRUD Operations
  async function fetchEmployees(): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));
      employees.value = [...MOCK_EMPLOYEES];
      return true;
    } catch (e: unknown) {
      error.value = 'Failed to fetch employees';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function createEmployee(data: CreateEmployeeData): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 200));

      const newEmployee: Employee = {
        id: String(Date.now()),
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      employees.value = [newEmployee, ...employees.value];
      return true;
    } catch (e: unknown) {
      error.value = 'Failed to create employee';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function updateEmployee(data: UpdateEmployeeData): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 200));

      const index = employees.value.findIndex((e: Employee) => e.id === data.id);
      if (index === -1) {
        error.value = 'Employee not found';
        return false;
      }

      employees.value[index] = {
        ...employees.value[index],
        ...data,
        updated_at: new Date().toISOString()
      };

      return true;
    } catch (e: unknown) {
      error.value = 'Failed to update employee';
      return false;
    } finally {
      loading.value = false;
    }
  }

  async function deleteEmployee(id: string): Promise<boolean> {
    loading.value = true;
    error.value = null;

    try {
      await new Promise(resolve => setTimeout(resolve, 200));

      const index = employees.value.findIndex((e: Employee) => e.id === id);
      if (index === -1) {
        error.value = 'Employee not found';
        return false;
      }

      employees.value = employees.value.filter((e: Employee) => e.id !== id);
      return true;
    } catch (e: unknown) {
      error.value = 'Failed to delete employee';
      return false;
    } finally {
      loading.value = false;
    }
  }

  function getEmployeeById(id: string): Employee | undefined {
    return employees.value.find((e: Employee) => e.id === id);
  }

  return {
    employees,
    loading,
    error,
    stats,
    fetchEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployeeById
  };
}
