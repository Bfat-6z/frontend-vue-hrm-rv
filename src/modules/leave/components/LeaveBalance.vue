<template>
  <div class="leave-balance">
    <!-- Page Header -->
    <div class="leave-balance__header">
      <div class="leave-balance__header-content">
        <h3 class="leave-balance__title">
          <i class="bi bi-calendar-check"></i>
          Số ngày phép còn lại
        </h3>
        <p class="leave-balance__subtitle">Theo dõi số ngày nghỉ phép của bạn trong năm {{ currentYear }}</p>
      </div>
      <div class="leave-balance__year-selector">
        <button class="leave-balance__year-btn" @click="previousYear">
          <i class="bi bi-chevron-left"></i>
        </button>
        <span class="leave-balance__year">{{ currentYear }}</span>
        <button class="leave-balance__year-btn" @click="nextYear" :disabled="isCurrentYear">
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- Stats Cards Grid -->
    <div class="leave-balance__stats-grid">
      <LeaveStatsCard
        v-for="(balance, index) in balanceCards"
        :key="balance.type"
        :icon="balance.icon"
        :label="balance.label"
        :value="balance.available"
        :unit="'ngày'"
        :subtext="`${balance.used} ngày đã sử dụng / ${balance.total} ngày`"
        :color-theme="balance.colorTheme"
        :used="balance.used"
        :total="balance.total"
        :show-progress="true"
        class="leave-balance__stat-card"
        :style="{ animationDelay: `${index * 80}ms` }"
      />
    </div>

    <!-- Summary Section -->
    <div class="leave-balance__summary">
      <div class="leave-balance__summary-card">
        <div class="leave-balance__summary-icon leave-balance__summary-icon--used">
          <i class="bi bi-calendar-x"></i>
        </div>
        <div class="leave-balance__summary-content">
          <span class="leave-balance__summary-value">{{ totalUsedDays }}</span>
          <span class="leave-balance__summary-label">Tổng ngày đã nghỉ</span>
        </div>
      </div>
      <div class="leave-balance__summary-card">
        <div class="leave-balance__summary-icon leave-balance__summary-icon--remaining">
          <i class="bi bi-calendar-check"></i>
        </div>
        <div class="leave-balance__summary-content">
          <span class="leave-balance__summary-value">{{ totalRemainingDays }}</span>
          <span class="leave-balance__summary-label">Tổng ngày còn lại</span>
        </div>
      </div>
      <div class="leave-balance__summary-card">
        <div class="leave-balance__summary-icon leave-balance__summary-icon--pending">
          <i class="bi bi-clock"></i>
        </div>
        <div class="leave-balance__summary-content">
          <span class="leave-balance__summary-value">{{ pendingDays }}</span>
          <span class="leave-balance__summary-label">Ngày chờ duyệt</span>
        </div>
      </div>
    </div>

    <!-- Monthly Usage Chart -->
    <div class="leave-balance__chart-section">
      <div class="leave-balance__chart-header">
        <h4>
          <i class="bi bi-bar-chart-line"></i>
          Sử dụng theo tháng
        </h4>
      </div>
      <div class="leave-balance__chart-body">
        <div class="leave-balance__chart-grid">
          <div
            v-for="month in monthlyUsage"
            :key="month.name"
            class="leave-balance__chart-item"
          >
            <div class="leave-balance__chart-bar-wrapper">
              <div
                class="leave-balance__chart-bar"
                :class="`leave-balance__chart-bar--${month.colorTheme}`"
                :style="{ height: `${month.percentage}%` }"
              ></div>
            </div>
            <span class="leave-balance__chart-label">{{ month.shortName }}</span>
            <span class="leave-balance__chart-value">{{ month.days }}</span>
          </div>
        </div>
        <div class="leave-balance__chart-legend">
          <span class="leave-balance__legend-item">
            <span class="leave-balance__legend-dot leave-balance__legend-dot--annual"></span>
            Nghỉ phép năm
          </span>
          <span class="leave-balance__legend-item">
            <span class="leave-balance__legend-dot leave-balance__legend-dot--sick"></span>
            Nghỉ ốm
          </span>
          <span class="leave-balance__legend-item">
            <span class="leave-balance__legend-dot leave-balance__legend-dot--personal"></span>
            Nghỉ cá nhân
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import LeaveStatsCard from './LeaveStatsCard.vue';
import type { LeaveBalance } from '@/types/leave';

interface Props {
  balanceCards?: LeaveBalance[];
  pendingDays?: number;
}

const props = withDefaults(defineProps<Props>(), {
  balanceCards: () => [],
  pendingDays: 0
});

const currentYear = ref(new Date().getFullYear());

const totalUsedDays = computed(() => {
  if (!props.balanceCards.length) return 0;
  return props.balanceCards.reduce((sum, card) => sum + card.used, 0);
});

const totalRemainingDays = computed(() => {
  if (!props.balanceCards.length) return 0;
  return props.balanceCards.reduce((sum, card) => sum + card.available, 0);
});

const isCurrentYear = computed(() => currentYear.value >= new Date().getFullYear());

const monthlyUsage = computed(() => {
  const months = [
    { name: 'January', shortName: 'T1', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'February', shortName: 'T2', days: 1, colorTheme: 'primary', maxDays: 3 },
    { name: 'March', shortName: 'T3', days: 2, colorTheme: 'success', maxDays: 3 },
    { name: 'April', shortName: 'T4', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'May', shortName: 'T5', days: 1, colorTheme: 'warning', maxDays: 3 },
    { name: 'June', shortName: 'T6', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'July', shortName: 'T7', days: 3, colorTheme: 'primary', maxDays: 3 },
    { name: 'August', shortName: 'T8', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'September', shortName: 'T9', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'October', shortName: 'T10', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'November', shortName: 'T11', days: 0, colorTheme: 'primary', maxDays: 3 },
    { name: 'December', shortName: 'T12', days: 0, colorTheme: 'primary', maxDays: 3 }
  ];

  const maxDays = Math.max(...months.map(m => m.days), 3);

  return months.map(month => ({
    ...month,
    percentage: (month.days / maxDays) * 100
  }));
});

function previousYear() {
  currentYear.value--;
}

function nextYear() {
  if (currentYear.value < new Date().getFullYear()) {
    currentYear.value++;
  }
}

onMounted(() => {
  // Initialize
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-balance {
  animation: fade-in 0.4s ease;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: $spacing-6;
    padding-bottom: $spacing-4;
    border-bottom: 1px solid $border-color;

    @include media-breakpoint-down(sm) {
      flex-direction: column;
      gap: $spacing-4;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $gray-900;
    margin: 0 0 $spacing-1 0;

    i {
      color: $primary;
      font-size: 20px;
    }
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $gray-500;
    margin: 0;
  }

  &__year-selector {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    background: $gray-100;
    padding: $spacing-1;
    border-radius: $border-radius;
  }

  &__year-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    background: $white;
    border-radius: $border-radius;
    color: $gray-600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover:not(:disabled) {
      background: $primary;
      color: white;
    }

    &:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    i {
      font-size: 14px;
    }
  }

  &__year {
    font-size: $font-size-base;
    font-weight: 600;
    color: $gray-800;
    min-width: 60px;
    text-align: center;
  }

  &__stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: $spacing-4;
    margin-bottom: $spacing-6;

    @include media-breakpoint-down(lg) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include media-breakpoint-down(sm) {
      grid-template-columns: 1fr;
    }
  }

  &__stat-card {
    animation: slide-up 0.4s ease forwards;
    opacity: 0;
  }

  &__summary {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: $spacing-4;
    margin-bottom: $spacing-6;

    @include media-breakpoint-down(sm) {
      grid-template-columns: 1fr;
    }
  }

  &__summary-card {
    @include card-base;
    display: flex;
    align-items: center;
    gap: $spacing-4;
    padding: $spacing-5;
    transition: all $transition-normal;

    &:hover {
      transform: translateY(-2px);
      box-shadow: $shadow-lg;
    }
  }

  &__summary-icon {
    width: 56px;
    height: 56px;
    border-radius: $border-radius;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    flex-shrink: 0;

    &--used {
      background: rgba($danger, 0.1);
      color: $danger;
    }

    &--remaining {
      background: rgba($success, 0.1);
      color: $success;
    }

    &--pending {
      background: rgba($warning, 0.1);
      color: $warning;
    }
  }

  &__summary-content {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__summary-value {
    font-size: $font-size-2xl;
    font-weight: 700;
    color: $gray-900;
  }

  &__summary-label {
    font-size: $font-size-sm;
    color: $gray-500;
  }

  &__chart-section {
    @include card-base;
    padding: 0;
    overflow: hidden;
  }

  &__chart-header {
    padding: $spacing-4 $spacing-5;
    border-bottom: 1px solid $border-color;
    background: $gray-50;

    h4 {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      font-size: $font-size-base;
      font-weight: 600;
      color: $gray-800;
      margin: 0;

      i {
        color: $primary;
        font-size: 18px;
      }
    }
  }

  &__chart-body {
    padding: $spacing-5;
  }

  &__chart-grid {
    display: flex;
    align-items: flex-end;
    gap: $spacing-3;
    height: 200px;
    margin-bottom: $spacing-4;
    padding-bottom: $spacing-4;
    border-bottom: 1px solid $border-color;
  }

  &__chart-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $spacing-2;
  }

  &__chart-bar-wrapper {
    width: 100%;
    height: 150px;
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  &__chart-bar {
    width: 70%;
    border-radius: 4px 4px 0 0;
    transition: height 0.5s ease;
    min-height: 4px;

    &--primary {
      background: linear-gradient(180deg, $primary 0%, darken($primary, 10%) 100%);
    }

    &--success {
      background: linear-gradient(180deg, $success 0%, darken($success, 10%) 100%);
    }

    &--warning {
      background: linear-gradient(180deg, $warning 0%, darken($warning, 10%) 100%);
    }
  }

  &__chart-label {
    font-size: $font-size-xs;
    color: $gray-500;
    font-weight: 500;
  }

  &__chart-value {
    font-size: $font-size-xs;
    color: $gray-700;
    font-weight: 600;
  }

  &__chart-legend {
    display: flex;
    justify-content: center;
    gap: $spacing-6;

    @include media-breakpoint-down(sm) {
      gap: $spacing-4;
    }
  }

  &__legend-item {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-xs;
    color: $gray-600;
  }

  &__legend-dot {
    width: 12px;
    height: 12px;
    border-radius: 3px;

    &--annual {
      background: $primary;
    }

    &--sick {
      background: $danger;
    }

    &--personal {
      background: $success;
    }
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
</style>
