/**
 * @file PayrollView.vue
 * @description Payroll management view with standardized layout
 */

<template>
  <div class="payroll-view">
    <!-- Page Header -->
    <PageHeader
      title="Bảng lương"
      subtitle="Quản lý lương, phiếu lương và thuế bảo hiểm"
      icon="bi-cash-stack"
    >
      <template #actions>
        <button class="btn btn-outline-primary" @click="handleExport">
          <i class="bi bi-download"></i>
          Xuất báo cáo
        </button>
        <button class="btn btn-primary" :disabled="processing" @click="handleProcess">
          <i v-if="!processing" class="bi bi-gear"></i>
          <i v-else class="bi bi-hourglass-split bi-spin"></i>
          {{ processing ? 'Đang xử lý...' : 'Xử lý lương' }}
        </button>
      </template>
    </PageHeader>

    <!-- Processing Status -->
    <Transition name="fade">
      <div v-if="processing" class="processing-status">
        <i class="bi bi-gear-fill bi-spin"></i>
        <span>{{ processingMessage }}</span>
      </div>
    </Transition>

    <!-- Stats Cards -->
    <div class="stats-cards">
      <div v-for="(stat, index) in stats" :key="index" class="stat-card" :style="{ animationDelay: `${index * 50}ms` }">
        <div class="stat-icon" :class="`stat-icon--${stat.color}`">
          <i :class="['bi', stat.icon]"></i>
        </div>
        <div class="stat-info">
          <div class="stat-label">{{ stat.label }}</div>
          <div class="stat-value">{{ stat.value }}</div>
        </div>
      </div>
    </div>

    <!-- Tab Navigation -->
    <PageTabs
      v-model:activeTab="activeTab"
      :tabs="tabs"
      @tab-change="handleTabChange"
    />

    <!-- Tab Content -->
    <div class="tab-content-area">
      <Transition name="fade" mode="out-in">
        <!-- Tab 1: Overview -->
        <div v-if="activeTab === 'overview'" key="overview" class="tab-pane">
          <div class="row g-4">
            <div class="col-lg-5">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Chi tiết lương tháng này</h6>
                </div>
                <div class="card-body">
                  <div class="salary-summary">
                    <div class="net-salary-display">
                      <div class="amount">25.850.000 ₫</div>
                      <div class="label">Lương thực nhận</div>
                    </div>

                    <div class="salary-breakdown">
                      <div class="breakdown-section">
                        <div class="section-title text-success">
                          <i class="bi bi-arrow-up-circle"></i>
                          Thu nhập
                        </div>
                        <div class="breakdown-item">
                          <span>Lương cơ bản</span>
                          <span>20.000.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>Phụ cấp nhà ở</span>
                          <span>3.000.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>Phụ cấp đi lại</span>
                          <span>1.500.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>Phụ cấp điện thoại</span>
                          <span>500.000 ₫</span>
                        </div>
                        <div class="breakdown-total">
                          <span>Tổng thu nhập</span>
                          <span class="text-success">25.000.000 ₫</span>
                        </div>
                      </div>

                      <div class="breakdown-section mt-3">
                        <div class="section-title text-danger">
                          <i class="bi bi-arrow-down-circle"></i>
                          Khấu trừ
                        </div>
                        <div class="breakdown-item">
                          <span>Thuế TNCN</span>
                          <span>2.850.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>BHXH (8%)</span>
                          <span>1.600.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>BHYT (1.5%)</span>
                          <span>300.000 ₫</span>
                        </div>
                        <div class="breakdown-item">
                          <span>BHTN (1%)</span>
                          <span>200.000 ₫</span>
                        </div>
                        <div class="breakdown-total">
                          <span>Tổng khấu trừ</span>
                          <span class="text-danger">4.950.000 ₫</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="col-lg-7">
              <div class="card">
                <div class="card-header">
                  <h6 class="mb-0">Lịch sử thanh toán</h6>
                </div>
                <div class="card-body p-0">
                  <div class="table-responsive">
                    <table class="table table-hover mb-0">
                      <thead>
                        <tr>
                          <th>Tháng</th>
                          <th>Lương cơ bản</th>
                          <th>Thưởng</th>
                          <th>Khấu trừ</th>
                          <th>Thực nhận</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="item in payrollHistory" :key="item.month">
                          <td>{{ item.month }}</td>
                          <td>{{ item.basic }}</td>
                          <td>{{ item.bonus }}</td>
                          <td>{{ item.deductions }}</td>
                          <td class="fw-bold">{{ item.net }}</td>
                          <td><span :class="['badge', item.statusClass]">{{ item.status }}</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Tab 2: Payslips -->
        <div v-else-if="activeTab === 'payslips'" key="payslips" class="tab-pane">
          <div class="card">
            <div class="card-body text-center py-5">
              <i class="bi bi-file-earmark-text display-4 text-muted mb-3"></i>
              <p class="text-muted">Danh sách phiếu lương sẽ được hiển thị ở đây</p>
            </div>
          </div>
        </div>

        <!-- Tab 3: Tax & Insurance -->
        <div v-else-if="activeTab === 'tax'" key="tax" class="tab-pane">
          <div class="card">
            <div class="card-body text-center py-5">
              <i class="bi bi-shield-check display-4 text-muted mb-3"></i>
              <p class="text-muted">Thông tin thuế và bảo hiểm sẽ được hiển thị ở đây</p>
            </div>
          </div>
        </div>

        <!-- Tab 4: History -->
        <div v-else-if="activeTab === 'history'" key="history" class="tab-pane">
          <div class="card">
            <div class="card-body text-center py-5">
              <i class="bi bi-clock-history display-4 text-muted mb-3"></i>
              <p class="text-muted">Lịch sử lương chi tiết sẽ được hiển thị ở đây</p>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';

// Shared components
import PageHeader from '@/modules/shared/components/PageHeader.vue';
import PageTabs, { type TabItem } from '@/modules/shared/components/PageTabs.vue';

// State
const route = useRoute();
const activeTab = ref('overview');
const processing = ref(false);
const processingMessage = ref('');

// Tab configuration
const tabs = computed<TabItem[]>(() => [
  { id: 'overview', label: 'Tổng quan', icon: 'bi-layout-text-window' },
  { id: 'payslips', label: 'Phiếu lương', icon: 'bi-file-earmark-text' },
  { id: 'tax', label: 'Thuế & Bảo hiểm', icon: 'bi-shield-check' },
  { id: 'history', label: 'Lịch sử', icon: 'bi-clock-history' },
]);

// Stats data
const stats = [
  { label: 'Tổng quỹ lương', value: '45 tỷ ₫', icon: 'bi-cash-stack', color: 'primary' },
  { label: 'Lương trung bình', value: '18.5 triệu ₫', icon: 'bi-graph-up-arrow', color: 'success' },
  { label: 'Tổng thuế', icon: 'bi-file-earmark-text', value: '4.5 tỷ ₫', color: 'warning' },
  { label: 'Chờ thanh toán', value: '3 tỷ ₫', icon: 'bi-clock-history', color: 'info' },
];

// Payroll history data
const payrollHistory = [
  { month: 'Tháng 1/2026', basic: '20 triệu', bonus: '5 triệu', deductions: '4.95 triệu', net: '25.85 triệu', status: 'Đã trả', statusClass: 'bg-success' },
  { month: 'Tháng 12/2025', basic: '20 triệu', bonus: '3 triệu', deductions: '4.6 triệu', net: '23.4 triệu', status: 'Đã trả', statusClass: 'bg-success' },
  { month: 'Tháng 11/2025', basic: '20 triệu', bonus: '0', deductions: '4 triệu', net: '21 triệu', status: 'Đã trả', statusClass: 'bg-success' },
];

function handleTabChange(tabId: string) {
  activeTab.value = tabId;
}

function handleExport() {
  exportPayrollReport();
}

function exportPayrollReport() {
  const headers = ['Tháng', 'Lương cơ bản', 'Thưởng', 'Khấu trừ', 'Thực nhận', 'Trạng thái'];
  const rows = payrollHistory.map(item => [
    item.month,
    item.basic,
    item.bonus,
    item.deductions,
    item.net,
    item.status
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `bao_cao_luong_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function handleProcess() {
  processing.value = true;
  processingMessage.value = 'Đang xử lý bảng lương...';

  try {
    // Simulate payroll processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Update stats to reflect processing
    processingMessage.value = 'Hoàn tất xử lý!';

    // Reset after delay
    setTimeout(() => {
      processing.value = false;
      processingMessage.value = '';
    }, 1000);
  } catch (error) {
    console.error('Payroll processing failed:', error);
    processingMessage.value = 'Lỗi xử lý bảng lương';
    setTimeout(() => {
      processing.value = false;
      processingMessage.value = '';
    }, 2000);
  }
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.payroll-view {
  animation: fade-in 0.3s ease;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;

  @include media-breakpoint-down(lg) {
    grid-template-columns: repeat(2, 1fr);
  }

  @include media-breakpoint-down(sm) {
    grid-template-columns: 1fr;
  }
}

.stat-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  animation: slide-up 0.3s ease forwards;
  opacity: 0;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;

  &--primary {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }

  &--success {
    background: rgba(16, 185, 129, 0.1);
    color: #10b981;
  }

  &--warning {
    background: rgba(245, 158, 11, 0.1);
    color: #f59e0b;
  }

  &--info {
    background: rgba(59, 130, 246, 0.1);
    color: #3b82f6;
  }
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 20px;
  font-weight: 700;
  color: #111827;
}

.tab-content-area {
  min-height: 400px;
}

.tab-pane {
  animation: fade-in 0.3s ease;
}

// Card styles
.card {
  @include card-base;
  padding: 0;
  overflow: hidden;

  .card-header {
    background: $gray-50;
    border-bottom: 1px solid $border-color;
    padding: $spacing-4 $spacing-5;

    h6 {
      font-size: $font-size-sm;
      font-weight: 600;
      color: $gray-900;
      margin: 0;
    }
  }

  .card-body {
    padding: $spacing-5;
  }
}

// Salary summary
.salary-summary {
  .net-salary-display {
    text-align: center;
    padding: 24px;
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    border-radius: 12px;
    margin-bottom: 24px;

    .amount {
      font-size: 32px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 4px;
    }

    .label {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.9);
    }
  }

  .salary-breakdown {
    .section-title {
      font-size: 14px;
      font-weight: 600;
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid #f3f4f6;
      font-size: 14px;

      &:last-child {
        border-bottom: none;
      }

      span:first-child {
        color: #6b7280;
      }

      span:last-child {
        font-weight: 500;
        color: #111827;
      }
    }

    .breakdown-total {
      display: flex;
      justify-content: space-between;
      padding: 12px 0;
      margin-top: 12px;
      border-top: 2px solid #e5e7eb;
      font-size: 15px;
      font-weight: 600;
    }
  }
}

// Table styles
.table {
  margin: 0;
  font-size: 13px;

  thead {
    background: #f9fafb;

    th {
      padding: 12px 16px;
      font-size: 12px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border: none;
    }
  }

  tbody {
    td {
      padding: 12px 16px;
      border-bottom: 1px solid #f3f4f6;
      color: #374151;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr:hover {
      background: #f9fafb;
    }
  }

  .badge {
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 6px;
  }
}

// Utility classes
.row {
  --bs-gutter-x: 1.5rem;
  --bs-gutter-y: 0;
}

.g-4 {
  --bs-gutter-y: 1.5rem;
}

.col-lg-5,
.col-lg-7 {
  @include media-breakpoint-down(lg) {
    width: 100%;
  }
}

.text-center {
  text-align: center;
}

.display-4 {
  font-size: 3rem;
  line-height: 1;
}

.text-muted {
  color: $gray-500;
}

.mb-3 {
  margin-bottom: $spacing-3;
}

.py-5 {
  padding-top: $spacing-5;
  padding-bottom: $spacing-5;
}

.mt-3 {
  margin-top: $spacing-3;
}

.p-0 {
  padding: 0;
}

.fw-bold {
  font-weight: 600;
}

// Button styles
.btn {
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;

  i {
    font-size: 16px;
  }
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

// Processing status
.processing-status {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  border-radius: 12px;
  margin-bottom: 24px;
  font-weight: 500;
  animation: fade-in 0.3s ease;

  i {
    font-size: 20px;
  }
}

.bi-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>