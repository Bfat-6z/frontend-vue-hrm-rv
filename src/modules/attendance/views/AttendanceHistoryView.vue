<template>
  <div class="history-view">
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Lịch sử chấm công</h1>
        <p class="page-subtitle">Xem lại lịch sử chấm công của tất cả nhân viên</p>
      </div>
      <div class="page-header__right">
        <button class="btn btn-outline-primary" @click="handleExport">
          <i class="bi bi-download"></i>
          Xuất Excel
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <AttendanceEmployeeList
          :attendances="filteredAttendances"
          :loading="loading"
          @view="openDetailModal"
        />
      </div>
    </div>

    <AttendanceDetailModal
      v-model:modelValue="isDetailModalOpen"
      :attendance="selectedAttendance"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useAttendance } from '@/composables/useAttendance';
import type { Attendance } from '@/types/attendance';
import AttendanceEmployeeList from '@/modules/attendance/components/AttendanceEmployeeList.vue';
import AttendanceDetailModal from '@/modules/attendance/components/AttendanceDetailModal.vue';

const {
  filteredAttendances,
  loading,
  fetchAttendances
} = useAttendance();

const isDetailModalOpen = ref(false);
const selectedAttendance = ref<Attendance | null>(null);

function openDetailModal(attendance: Attendance) {
  selectedAttendance.value = attendance;
  isDetailModalOpen.value = true;
}

function handleExport() {
  exportAttendanceHistoryToExcel();
}

function exportAttendanceHistoryToExcel() {
  const headers = ['Mã NV', 'Họ tên', 'Ngày', 'Giờ vào', 'Giờ ra', 'Trạng thái', 'Ghi chú'];
  const rows = filteredAttendances.value.map((att: Attendance) => [
    att.employee_code || '',
    att.employee_name || '',
    att.date || '',
    att.check_in || '',
    att.check_out || '',
    getStatusLabel(att.status || ''),
    att.notes || ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `lich_su_cham_cong_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    present: 'Có mặt',
    absent: 'Vắng mặt',
    late: 'Muộn',
    early_leave: 'Về sớm',
    on_leave: 'Nghỉ phép'
  };
  return labels[status] || status;
}

onMounted(() => {
  fetchAttendances();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.history-view {
  animation: fade-in 0.3s ease;
}
</style>
