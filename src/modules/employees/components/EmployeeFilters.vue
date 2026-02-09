<template>
  <div class="employee-filters">
    <div class="filters-row">
      <!-- Search -->
      <div class="filter-search">
        <i class="bi bi-search search-icon"></i>
        <input
          type="text"
          class="form-control search-input"
          :placeholder="searchPlaceholder"
          :value="modelValue.search"
          @input="$emit('update:modelValue', { ...modelValue, search: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <!-- Status Filter -->
          <select
            class="form-select filter-select"
            :value="modelValue.status"
            @change="$emit('update:modelValue', { ...modelValue, status: ($event.target as HTMLSelectElement).value as 'all' | 'active' | 'on-leave' | 'inactive' | 'terminated' })"
          >
        <option value="all">Tất cả trạng thái</option>
        <option value="active">Đang làm việc</option>
        <option value="on-leave">Nghỉ phép</option>
        <option value="inactive">Ngừng hoạt động</option>
        <option value="terminated">Đã nghỉ việc</option>
      </select>

      <!-- Department Filter -->
      <select
        class="form-select filter-select"
        :value="modelValue.department"
        @change="$emit('update:modelValue', { ...modelValue, department: ($event.target as HTMLSelectElement).value })"
      >
        <option value="">Tất cả phòng ban</option>
        <option v-for="dept in departments" :key="dept" :value="dept">{{ dept }}</option>
      </select>

      <!-- Add Button (Admin only) -->
      <button v-if="isAdmin" class="btn btn-primary add-btn" @click="$emit('add')">
        <i class="bi bi-plus-lg"></i>
        Thêm nhân viên
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { EmployeeFilters } from '@/types/employee';

interface Props {
  modelValue: EmployeeFilters;
  isAdmin?: boolean;
}

defineProps<Props>();

defineEmits<{
  'update:modelValue': [filters: EmployeeFilters];
  'add': [];
}>();

const searchPlaceholder = 'Tìm kiếm theo tên, email, mã nhân viên...';

const departments = [
  'Công nghệ thông tin',
  'Nhân sự',
  'Tài chính',
  'Marketing',
  'Customer Support',
  'Kinh doanh',
  'Hành chính'
];
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.employee-filters {
  margin-bottom: $spacing-5;
}

.filters-row {
  display: flex;
  gap: $spacing-3;
  flex-wrap: wrap;
  align-items: center;
}

.filter-search {
  position: relative;
  flex: 1;
  min-width: 250px;

  .search-icon {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: $gray-400;
    font-size: 16px;
    pointer-events: none;
  }

  .search-input {
    padding-left: 42px;
    border-radius: $border-radius;
    border: 1px solid $border-color;
    font-size: $font-size-sm;

    &:focus {
      border-color: $primary;
      box-shadow: 0 0 0 3px rgba($primary, 0.1);
    }
  }
}

.filter-select {
  width: auto;
  min-width: 180px;
  border-radius: $border-radius;
  border: 1px solid $border-color;
  font-size: $font-size-sm;
  padding: 10px 32px 10px 14px;

  &:focus {
    border-color: $primary;
    box-shadow: 0 0 0 3px rgba($primary, 0.1);
  }
}

.add-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: $border-radius;
  font-weight: $font-weight-medium;
  font-size: $font-size-sm;
  white-space: nowrap;

  i {
    font-size: 18px;
  }
}
</style>
