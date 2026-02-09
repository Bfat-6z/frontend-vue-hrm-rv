/**
 * @file Dashboard.vue
 * @description Dashboard page with role-based rendering, animations and responsive design
 * @updated 2026 - Modern layout following specification
 */

<template>
  <div class="dashboard-page">
    <!-- Page Header -->
    <header class="page-header animate-slide-up" style="--delay: 0s">
      <div class="header-content">
        <h1 class="page-title">Tổng quan</h1>
        <p class="page-subtitle">Chào mừng trở lại! Đây là tình hình nhân sự hôm nay.</p>
      </div>
      <div class="date-display">
        <i class="bi bi-calendar3"></i>
        <span>{{ currentDate }}</span>
      </div>
    </header>

    <!-- Loading State - Skeleton -->
    <template v-if="loading">
      <!-- Admin/Manager Loading -->
      <template v-if="isAdmin">
        <!-- Stats Grid - Skeletons -->
        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-4 xl:gap-6 mb-4 xl:mb-6">
          <div v-for="i in 4" :key="`skeleton-stat-${i}`" class="skeleton-stat-card animate-fade-in" :style="{ '--delay': `${i * 0.05}s` }">
            <div class="skeleton-icon"></div>
            <div class="skeleton-content">
              <div class="skeleton-label"></div>
              <div class="skeleton-value"></div>
            </div>
          </div>
        </div>

        <!-- Charts Row - Skeletons -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-4 xl:mb-6">
          <div class="skeleton-card animate-fade-in" style="--delay: 0.25s">
            <div class="skeleton-chart" style="height: 280px;"></div>
          </div>
          <div class="skeleton-card animate-fade-in" style="--delay: 0.3s">
            <div class="skeleton-chart" style="height: 280px;"></div>
          </div>
        </div>

        <!-- Bottom Row - Skeletons -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <div class="skeleton-card lg:col-span-2 animate-fade-in" style="--delay: 0.35s">
            <div class="skeleton-content" style="height: 320px;"></div>
          </div>
          <div class="skeleton-card animate-fade-in" style="--delay: 0.4s">
            <div class="skeleton-content" style="height: 320px;"></div>
          </div>
        </div>
      </template>

      <!-- Employee Loading -->
      <template v-else>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <div class="lg:col-span-2">
            <div class="skeleton-card animate-fade-in" style="--delay: 0.1s">
              <div class="skeleton-content" style="height: 200px;"></div>
            </div>
          </div>
          <div>
            <div class="skeleton-card animate-fade-in" style="--delay: 0.15s">
              <div class="skeleton-content" style="height: 200px;"></div>
            </div>
          </div>
        </div>
      </template>
    </template>

    <!-- Main Content -->
    <template v-else>
      <!-- ADMIN / MANAGER VIEW -->
      <template v-if="isAdmin">
        <!-- Stats Section -->
        <section class="stats-section mb-4 xl:mb-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-4 xl:gap-6">
            <div
              v-for="(stat, index) in statCards"
              :key="stat.id"
              class="stat-card animate-slide-up hover-lift group"
              :style="{ '--delay': `${index * 0.05}s` }"
            >
              <div class="stat-icon-wrapper" :style="{ background: stat.iconBg }">
                <div class="stat-icon" :style="{ color: stat.iconColor }">
                  <i :class="['bi', stat.icon]"></i>
                </div>
              </div>
              <div class="stat-content">
                <p class="stat-label">{{ stat.label }}</p>
                <h3 class="stat-value">{{ stat.value }}</h3>
                <span class="stat-change" :class="stat.changeType">
                  {{ stat.change }}
                </span>
              </div>
            </div>
          </div>
        </section>

        <!-- Charts Row -->
        <section class="charts-section mb-4 xl:mb-6">
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            <!-- Attendance Chart -->
            <div class="card chart-card animate-slide-up" style="--delay: 0.25s">
              <div class="card-header-flex">
                <h5 class="card-title">Tỷ lệ chấm công 7 ngày</h5>
                <div class="btn-group">
                  <button
                    v-for="period in chartPeriods"
                    :key="period.value"
                    class="btn-tab"
                    :class="{ active: selectedPeriod === period.value }"
                    @click="selectedPeriod = period.value"
                  >
                    {{ period.label }}
                  </button>
                </div>
              </div>
              <div class="card-body">
                <div class="chart-container">
                  <AttendanceChart :period="selectedPeriod" />
                </div>
              </div>
            </div>

            <!-- Department Chart -->
            <div class="card chart-card animate-slide-up" style="--delay: 0.3s">
              <div class="card-header">
                <h5 class="card-title">Phân bố nhân sự theo phòng ban</h5>
              </div>
              <div class="card-body">
                <div class="chart-container">
                  <DepartmentChart />
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Bottom Row -->
        <section class="bottom-section">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            <!-- Recent Activity -->
            <div class="card activity-card lg:col-span-2 animate-slide-up shadow-soft" style="--delay: 0.35s">
              <div class="card-header-flex">
                <h5 class="card-title">Hoạt động gần đây</h5>
                <button class="btn-link">
                  Xem tất cả
                  <i class="bi bi-arrow-right ms-1"></i>
                </button>
              </div>
              <div class="card-body">
                <div class="activity-list">
                  <div
                    v-for="(activity, index) in recentActivities"
                    :key="activity.id"
                    class="activity-item animate-fade-in hover-lift"
                    :style="{ '--delay': `${0.4 + index * 0.05}s` }"
                  >
                    <div
                      class="activity-avatar"
                      :style="{ background: activity.avatarBg }"
                    >
                      {{ activity.avatar }}
                    </div>
                    <div class="activity-content">
                      <p class="activity-text">
                        <strong>{{ activity.user }}</strong>
                        {{ activity.action }}
                        <strong>{{ activity.target }}</strong>
                      </p>
                      <span class="activity-time">{{ activity.time }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- QuickStats -->
            <div class="card quickstats-card animate-slide-up shadow-soft" style="--delay: 0.4s">
              <div class="card-header">
                <h5 class="card-title">Thống kê nhanh</h5>
              </div>
              <div class="card-body">
                <div class="quickstats-list">
                  <div
                    v-for="(stat, index) in quickStats"
                    :key="stat.label"
                    class="quickstat-item animate-fade-in hover-lift"
                    :style="{ '--delay': `${0.45 + index * 0.05}s` }"
                  >
                    <div class="quickstat-content">
                      <div class="quickstat-icon" :class="stat.iconClass">
                        <i :class="['bi', stat.icon]"></i>
                      </div>
                      <span class="quickstat-label">{{ stat.label }}</span>
                    </div>
                    <span class="quickstat-value">{{ stat.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>

      <!-- EMPLOYEE VIEW -->
      <template v-else>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          <!-- Personal Info & Quick Actions -->
          <div class="lg:col-span-2">
            <!-- Personal Info Card -->
            <div class="card mb-4 animate-slide-up shadow-soft" style="--delay: 0.1s">
              <div class="card-body">
                <div class="employee-info">
                  <div class="employee-avatar">
                    {{ userInitials }}
                  </div>
                  <div class="employee-details">
                    <h4 class="employee-name">{{ userFullName }}</h4>
                    <p class="employee-position">{{ userPosition }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Quick Actions -->
            <div class="card animate-slide-up shadow-soft" style="--delay: 0.15s">
              <div class="card-header">
                <h5 class="card-title">Thao tác nhanh</h5>
              </div>
              <div class="card-body">
                <div class="quick-actions-grid">
                  <button
                    v-for="(action, index) in quickActions"
                    :key="action.id"
                    class="quick-action-btn animate-fade-in"
                    :style="{ '--delay': `${0.2 + index * 0.05}s` }"
                    @click="handleQuickAction(action)"
                  >
                    <i :class="['bi', action.icon]" :style="{ color: `var(--bs-${action.color})` }"></i>
                    <span>{{ action.label }}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Today's Status -->
          <div class="card h-fit animate-slide-up shadow-soft" style="--delay: 0.2s">
            <div class="card-header">
              <h5 class="card-title">Trạng thái hôm nay</h5>
            </div>
            <div class="card-body text-center">
              <div class="status-icon mb-3 mx-auto rounded-circle d-flex align-items-center justify-content-center bg-success bg-opacity-10 text-success">
                <i class="bi bi-check-circle fs-2"></i>
              </div>
              <h4 class="status-title">Có mặt</h4>
              <p class="status-date text-muted mb-3">{{ currentDate }}</p>
              <div class="row text-center">
                <div class="col-6 border-end">
                  <p class="mb-0 text-muted small">Giờ vào</p>
                  <p class="mb-0 fw-semibold">08:00</p>
                </div>
                <div class="col-6">
                  <p class="mb-0 text-muted small">Giờ ra</p>
                  <p class="mb-0 fw-semibold">17:30</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * @file Dashboard.vue
 * @description Dashboard page with role-based rendering
 */

import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../../store/auth';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { QUICK_ACTIONS } from '../../../utils/constants';

// Chart Components
import AttendanceChart from '../components/AttendanceChart.vue';
import DepartmentChart from '../components/DepartmentChart.vue';

// Router & Store
const router = useRouter();
const authStore = useAuthStore();

// State
const loading = ref(true);
const selectedPeriod = ref<'week' | 'month' | 'year'>('week');

// Chart periods
const chartPeriods: { value: 'week' | 'month' | 'year'; label: string }[] = [
  { value: 'week', label: 'Tuần' },
  { value: 'month', label: 'Tháng' },
  { value: 'year', label: 'Năm' },
];

// Quick Actions
const quickActions = QUICK_ACTIONS;

// Stat Cards Data (Admin/Manager)
const statCards = ref([
  {
    id: 1,
    label: 'Tổng nhân viên',
    value: '156',
    change: '+12% so với tháng trước',
    changeType: 'positive',
    icon: 'bi-people',
    iconBg: 'rgba(14, 165, 233, 0.1)',
    iconColor: '#0ea5e9'
  },
  {
    id: 2,
    label: 'Có mặt hôm nay',
    value: '142',
    change: '91% tỷ lệ chấm công',
    changeType: 'positive',
    icon: 'bi-check-circle',
    iconBg: 'rgba(34, 197, 94, 0.1)',
    iconColor: '#22c55e'
  },
  {
    id: 3,
    label: 'Nghỉ phép',
    value: '8',
    change: '3 đang chờ duyệt',
    changeType: 'neutral',
    icon: 'bi-calendar-x',
    iconBg: 'rgba(245, 158, 11, 0.1)',
    iconColor: '#f59e0b'
  },
  {
    id: 4,
    label: 'Tổng lương tháng',
    value: '2.84 tỷ',
    change: '+5% so với tháng trước',
    changeType: 'positive',
    icon: 'bi-cash-stack',
    iconBg: 'rgba(59, 130, 246, 0.1)',
    iconColor: '#3b82f6'
  }
]);

// QuickStats Data (Admin/Manager only)
const quickStats = [
  {
    label: 'Nhân viên mới',
    value: 12,
    icon: 'bi-person-plus',
    iconClass: 'bg-success bg-opacity-10 text-success'
  },
  {
    label: 'Nghỉ việc',
    value: 3,
    icon: 'bi-person-dash',
    iconClass: 'bg-danger bg-opacity-10 text-danger'
  },
  {
    label: 'Chờ duyệt',
    value: 7,
    icon: 'bi-clock-history',
    iconClass: 'bg-info bg-opacity-10 text-info'
  },
  {
    label: 'Đánh giá tới',
    value: 15,
    icon: 'bi-calendar-event',
    iconClass: 'bg-warning bg-opacity-10 text-warning'
  },
];

// Recent Activities Data
const recentActivities = ref([
  {
    id: '1',
    user: 'Trần Thị Hương',
    action: 'đã duyệt đơn nghỉ phép của',
    target: 'Nguyễn Văn Minh',
    time: '2 phút trước',
    avatar: 'TH',
    avatarBg: 'rgba(14, 165, 233, 0.1)',
  },
  {
    id: '2',
    user: 'Lê Hoàng Nam',
    action: 'đã thêm nhân viên mới',
    target: 'Phạm Thị Lan',
    time: '15 phút trước',
    avatar: 'LN',
    avatarBg: 'rgba(34, 197, 94, 0.1)',
  },
  {
    id: '3',
    user: 'Nguyễn Thị Mai',
    action: 'đã cập nhật bảng lương cho',
    target: 'Phòng Kỹ thuật',
    time: '1 giờ trước',
    avatar: 'NM',
    avatarBg: 'rgba(245, 158, 11, 0.1)',
  },
  {
    id: '4',
    user: 'Hoàng Văn Đức',
    action: 'đã hoàn thành đánh giá',
    target: 'Hiệu suất Q4',
    time: '2 giờ trước',
    avatar: 'HD',
    avatarBg: 'rgba(59, 130, 246, 0.1)',
  },
  {
    id: '5',
    user: 'Vũ Thị Hằng',
    action: 'đã lên lịch phỏng vấn với',
    target: 'Trần Minh Tuấn',
    time: '3 giờ trước',
    avatar: 'VH',
    avatarBg: 'rgba(139, 92, 246, 0.1)',
  },
]);

// Computed
const isAdmin = computed(() => {
  const role = authStore.userRole;
  return role === 'admin' || role === 'manager' || role === 'hr_manager';
});

const userFullName = computed(() => authStore.userFullName || 'Nhân viên');

const userInitials = computed(() => {
  const name = userFullName.value;
  return name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2);
});

const userPosition = computed(() => {
  return 'Nhân viên';
});

const currentDate = computed(() =>
  format(new Date(), 'EEEE, dd MMMM yyyy', { locale: vi })
);

// Methods
function handleQuickAction(action: any): void {
  if (action.route) {
    router.push(action.route);
  }
}

async function loadDashboardData(): Promise<void> {
  try {
    // Simulate loading delay for demo
    await new Promise(resolve => setTimeout(resolve, 800));
    loading.value = false;
  } catch (error) {
    console.error('Failed to load dashboard data:', error);
    loading.value = false;
  }
}

// Lifecycle
onMounted(() => {
  loadDashboardData();
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/mixins';

// ═══════════════════════════════════════════════════════════════
// DASHBOARD PAGE
// ═══════════════════════════════════════════════════════════════

.dashboard-page {
  animation: fade-in 0.3s ease;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: $spacing-6;

  &__left {
    flex: 1;
  }

  &__right {
    flex-shrink: 0;
  }

  @include media-breakpoint-down(md) {
    flex-direction: column;
    gap: $spacing-4;
  }
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: $gray-900;
  margin: 0 0 8px 0;
  line-height: 1.2;

  @include media-breakpoint-down(md) {
    font-size: 24px;
  }
}

.page-subtitle {
  font-size: 15px;
  color: $gray-600;
  margin: 0;
  line-height: 1.5;

  @include media-breakpoint-down(md) {
    font-size: 14px;
  }
}

.date-display {
  display: flex;
  align-items: center;
  gap: 8px;
  color: $gray-600;
  font-size: 14px;

  i {
    font-size: 18px;
  }
}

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

// ═══════════════════════════════════════════════════════
// CARD STYLES
// ═══════════════════════════════════════════════════════

.card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: box-shadow 0.3s ease;

  &:hover {
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }

  .card-header {
    padding: $spacing-4 $spacing-5;
    border-bottom: 1px solid $border-color;
  }

  .card-body {
    padding: $spacing-4 $spacing-5;
  }
}

.card-header-flex {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: $spacing-4 $spacing-5;
  border-bottom: 1px solid $border-color;

  @include media-breakpoint-up(md) {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
  color: $gray-900;
}

.chart-card {
  .card-body {
    padding: $spacing-4;

    @include media-breakpoint-up(lg) {
      padding: $spacing-5;
    }
  }
}

.chart-container {
  width: 100%;
  height: 260px;

  @include media-breakpoint-up(sm) {
    height: 270px;
  }

  @include media-breakpoint-up(md) {
    height: 280px;
  }
}

// ═══════════════════════════════════════════════════════
// BUTTONS
// ═══════════════════════════════════════════════════════

.btn-group {
  display: flex;
  gap: 4px;
}

.btn-tab {
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 6px;
  border: 1px solid $border-color;
  background: $gray-50;
  color: $gray-600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: $gray-100;
    color: $gray-700;
  }

  &.active {
    background: $primary;
    border-color: $primary;
    color: $white;

    &:hover {
      background: darken($primary, 5%);
      border-color: darken($primary, 5%);
    }
  }
}

.btn-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: none;
  border: none;
  color: $primary;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s ease;

  &:hover {
    color: darken($primary, 10%);
    text-decoration: underline;
  }
}

// ═══════════════════════════════════════════════════════
// STAT CARD
// ═══════════════════════════════════════════════════════

.stat-card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  padding: $spacing-4;
  display: flex;
  gap: 14px;
  height: 100%;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);

    .stat-icon {
      transform: scale(1.1);
    }
  }
}

.stat-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  @include media-breakpoint-up(sm) {
    width: 48px;
    height: 48px;
  }
}

.stat-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s ease;

  @include media-breakpoint-up(sm) {
    width: 26px;
    height: 26px;
  }

  i {
    font-size: 24px;

    @include media-breakpoint-up(sm) {
      font-size: 26px;
    }
  }
}

.stat-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.stat-label {
  font-size: 11px;
  color: $gray-500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
  margin: 0 0 4px 0;

  @include media-breakpoint-up(sm) {
    font-size: 12px;
  }
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: $gray-900;
  line-height: 1.2;
  margin: 0 0 4px 0;

  @include media-breakpoint-up(sm) {
    font-size: 24px;
  }

  @include media-breakpoint-up(lg) {
    font-size: 26px;
  }

  @include media-breakpoint-up(xl) {
    font-size: 28px;
  }
}

.stat-change {
  font-size: 11px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 20px;
  width: fit-content;

  @include media-breakpoint-up(sm) {
    font-size: 12px;
    padding: 3px 10px;
  }

  &.positive {
    color: $success;
    background: rgba($success, 0.1);
  }

  &.negative {
    color: $danger;
    background: rgba($danger, 0.1);
  }

  &.neutral {
    color: $gray-500;
    background: $gray-100;
  }
}

// ═══════════════════════════════════════════════════════
// ACTIVITY LIST
// ═══════════════════════════════════════════════════════

.activity-list {
  display: flex;
  flex-direction: column;
  gap: 8px;

  @include media-breakpoint-up(sm) {
    gap: 10px;
  }
}

.activity-item {
  display: flex;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  transition: all 0.3s ease;
  cursor: pointer;

  @include media-breakpoint-up(sm) {
    padding: 12px;
  }

  &:hover {
    background: $gray-50;
    transform: translateX(4px);
  }
}

.activity-avatar {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;

  @include media-breakpoint-up(sm) {
    width: 40px;
    height: 40px;
    font-size: 13px;
  }
}

.activity-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.activity-text {
  font-size: 13px;
  line-height: 1.5;
  color: $gray-600;
  margin: 0;

  @include media-breakpoint-up(sm) {
    font-size: 14px;
  }

  strong {
    color: $gray-900;
    font-weight: 600;
  }
}

.activity-time {
  font-size: 11px;
  color: $gray-400;
  margin-top: 2px;

  @include media-breakpoint-up(sm) {
    font-size: 12px;
  }
}

// ═══════════════════════════════════════════════════════
// QUICK STATS
// ═══════════════════════════════════════════════════════

.quickstats-list {
  display: flex;
  flex-direction: column;
  gap: 10px;

  @include media-breakpoint-up(sm) {
    gap: 12px;
  }
}

.quickstat-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 8px;
  transition: all 0.2s ease;
  cursor: pointer;

  @include media-breakpoint-up(sm) {
    padding: 12px;
  }

  &:hover {
    background: $gray-50;
    transform: translateX(-2px);
  }
}

.quickstat-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quickstat-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  @include media-breakpoint-up(sm) {
    width: 40px;
    height: 40px;
  }
}

.quickstat-label {
  font-size: 13px;
  color: $gray-600;
  font-weight: 500;

  @include media-breakpoint-up(sm) {
    font-size: 14px;
  }
}

.quickstat-value {
  font-size: 15px;
  font-weight: 600;
  color: $gray-900;

  @include media-breakpoint-up(sm) {
    font-size: 16px;
  }
}

// ═══════════════════════════════════════════════════════
// EMPLOYEE VIEW
// ═══════════════════════════════════════════════════════

.employee-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.employee-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, $primary 0%, #3b82f6 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: $white;
  font-size: 18px;
  font-weight: 600;
  flex-shrink: 0;

  @include media-breakpoint-up(sm) {
    width: 64px;
    height: 64px;
    font-size: 20px;
  }
}

.employee-details {
  flex: 1;
  min-width: 0;
}

.employee-name {
  font-size: 18px;
  font-weight: 600;
  color: $gray-900;
  margin: 0 0 4px 0;

  @include media-breakpoint-up(sm) {
    font-size: 20px;
  }
}

.employee-position {
  font-size: 13px;
  color: $gray-500;
  margin: 0;

  @include media-breakpoint-up(sm) {
    font-size: 14px;
  }
}

.quick-actions-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;

  @include media-breakpoint-up(sm) {
    gap: 16px;
  }
}

.quick-action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 14px 8px;
  background: $gray-50;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  color: $gray-600;
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 80px;

  @include media-breakpoint-up(sm) {
    min-height: 90px;
    padding: 16px 12px;
  }

  i {
    font-size: 22px;
    margin-bottom: 8px;

    @include media-breakpoint-up(sm) {
      font-size: 24px;
    }
  }

  span {
    font-size: 11px;
    font-weight: 500;
    text-align: center;

    @include media-breakpoint-up(sm) {
      font-size: 12px;
    }
  }

  &:hover {
    background: $white;
    border-color: $primary;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
    color: $primary;
  }
}

.status-icon {
  width: 64px;
  height: 64px;

  i {
    font-size: 32px;
  }
}

.status-title {
  font-size: 18px;
  font-weight: 600;
  color: $gray-900;
  margin: 0 0 4px 0;

  @include media-breakpoint-up(sm) {
    font-size: 20px;
  }
}

.status-date {
  font-size: 13px;
}

.h-fit {
  height: fit-content;
}

// ═══════════════════════════════════════════════════════
// CHARTS ROW
// ═══════════════════════════════════════════════════════

.charts-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: $spacing-6;
  margin-bottom: $spacing-6;

  @include media-breakpoint-down(lg) {
    grid-template-columns: 1fr;
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: $spacing-5;
  margin-bottom: $spacing-6;

  @include media-breakpoint-down(lg) {
    grid-template-columns: repeat(2, 1fr);
  }

  @include media-breakpoint-down(sm) {
    grid-template-columns: 1fr;
  }
}

.chart-card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  padding: $spacing-5;
  animation: slide-up 0.3s ease;
}

// ═══════════════════════════════════════════════════════
// SKELETON LOADING
// ═══════════════════════════════════════════════════════

.skeleton-stat-card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  padding: $spacing-4;
  display: flex;
  gap: 14px;
  height: 100px;

  @include media-breakpoint-up(sm) {
    padding: $spacing-5;
    height: 108px;
  }

  @include media-breakpoint-up(lg) {
    padding: $spacing-5;
    height: 112px;
  }
}

.skeleton-card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  overflow: hidden;
}

.skeleton-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: linear-gradient(
    90deg,
    $gray-100 0%,
    $gray-200 50%,
    $gray-100 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  flex-shrink: 0;
}

.skeleton-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.skeleton-label {
  width: 60%;
  height: 12px;
  background: linear-gradient(
    90deg,
    $gray-100 0%,
    $gray-200 50%,
    $gray-100 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;

  @include media-breakpoint-up(sm) {
    height: 14px;
  }
}

.skeleton-value {
  width: 80%;
  height: 24px;
  background: linear-gradient(
    90deg,
    $gray-100 0%,
    $gray-200 50%,
    $gray-100 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 6px;

  @include media-breakpoint-up(sm) {
    height: 28px;
  }
}

.skeleton-chart {
  background: linear-gradient(
    90deg,
    $gray-100 0%,
    $gray-200 50%,
    $gray-100 100%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  width: 100%;
  border-radius: 8px;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

// ═══════════════════════════════════════════════════════
// ANIMATIONS
// ═══════════════════════════════════════════════════════

.animate-slide-up {
  opacity: 0;
  animation: slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
  animation-delay: var(--delay);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  opacity: 0;
  animation: fadeIn 0.4s ease forwards;
  animation-delay: var(--delay);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.hover-lift {
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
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

// Grid utilities
.grid {
  display: grid;
}

.grid-cols-1 {
  grid-template-columns: repeat(1, 1fr);
}

.gap-4 {
  gap: 1rem;
}

.gap-6 {
  gap: 1.5rem;
}

@media (min-width: 640px) {
  .sm\:grid-cols-2 {
    grid-template-columns: repeat(2, 1fr);
  }

  .sm\:gap-4 {
    gap: 1rem;
  }
}

@media (min-width: 1280px) {
  .xl\:grid-cols-4 {
    grid-template-columns: repeat(4, 1fr);
  }

  .xl\:mb-6 {
    margin-bottom: 1.5rem;
  }

  .xl\:gap-6 {
    gap: 1.5rem;
  }
}

@media (min-width: 1024px) {
  .lg\:grid-cols-2 {
    grid-template-columns: repeat(2, 1fr);
  }

  .lg\:grid-cols-3 {
    grid-template-columns: repeat(3, 1fr);
  }

  .lg\:gap-6 {
    gap: 1.5rem;
  }

  .lg\:col-span-2 {
    grid-column: span 2 / span 2;
  }
}

.mb-4 {
  margin-bottom: 1rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.ms-1 {
  margin-left: 0.25rem;
}

.rounded-circle {
  border-radius: 50%;
}

.d-flex {
  display: flex;
}

.align-items-center {
  align-items: center;
}

.justify-content-center {
  justify-content: center;
}

.text-center {
  text-align: center;
}

.border-end {
  border-right: 1px solid $border-color;
}

.mx-auto {
  margin-left: auto;
  margin-right: auto;
}

.flex-shrink-0 {
  flex-shrink: 0;
}

.bg-opacity-10 {
  background-color: rgba(0, 0, 0, 0.1);
}

.text-success {
  color: $success;
}

.text-danger {
  color: $danger;
}

.text-info {
  color: #3b82f6;
}

.text-warning {
  color: $warning;
}

.text-muted {
  color: $gray-500;
}

.fw-semibold {
  font-weight: 600;
}

.small {
  font-size: 14px;
}

.fs-2 {
  font-size: 24px;
}

.mb-0 {
  margin-bottom: 0;
}

.mb-3 {
  margin-bottom: 0.75rem;
}

.col-6 {
  flex: 0 0 auto;
  width: 50%;
}

.row {
  display: flex;
  flex-wrap: wrap;
  margin-right: -0.5rem;
  margin-left: -0.5rem;
}
</style>