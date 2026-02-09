<template>
  <div class="attendance-summary">
    <!-- Present -->
    <div class="summary-card">
      <div class="summary-card__icon-box summary-card__icon-box--green">
        <i class="bi bi-person-check"></i>
      </div>
      <div class="summary-card__info">
        <div class="summary-card__value">{{ stats.on_time }}</div>
        <div class="summary-card__label">Có mặt</div>
      </div>
    </div>

    <!-- Absent -->
    <div class="summary-card">
      <div class="summary-card__icon-box summary-card__icon-box--red">
        <i class="bi bi-person-x"></i>
      </div>
      <div class="summary-card__info">
        <div class="summary-card__value">{{ stats.absent }}</div>
        <div class="summary-card__label">Vắng</div>
      </div>
    </div>

    <!-- Late -->
    <div class="summary-card">
      <div class="summary-card__icon-box summary-card__icon-box--yellow">
        <i class="bi bi-clock-history"></i>
      </div>
      <div class="summary-card__info">
        <div class="summary-card__value">{{ stats.late }}</div>
        <div class="summary-card__label">Đi muộn</div>
      </div>
    </div>

    <!-- Leave -->
    <div class="summary-card">
      <div class="summary-card__icon-box summary-card__icon-box--blue">
        <i class="bi bi-cup-hot"></i>
      </div>
      <div class="summary-card__info">
        <div class="summary-card__value">{{ stats.leave }}</div>
        <div class="summary-card__label">Nghỉ phép</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AttendanceStats } from '@/types/attendance';

interface Props {
  stats: AttendanceStats;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.attendance-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;

  @include media-breakpoint-down(lg) {
    grid-template-columns: repeat(2, 1fr);
  }

  @include media-breakpoint-down(sm) {
    grid-template-columns: 1fr;
  }
}

.summary-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  border: 1px solid #e5e7eb;
  transition: all 0.15s ease;

  &:hover {
    border-color: #d1d5db;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }

  &__icon-box {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;

    &--green {
      background: #d1fae5;
      color: #059669;
    }

    &--red {
      background: #fee2e2;
      color: #dc2626;
    }

    &--yellow {
      background: #fef3c7;
      color: #f59e0b;
    }

    &--blue {
      background: #dbeafe;
      color: #3b82f6;
    }
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__value {
    font-size: 28px;
    font-weight: 700;
    color: #111827;
    line-height: 1;
    margin-bottom: 4px;
  }

  &__label {
    font-size: 13px;
    color: #6b7280;
    font-weight: 400;
  }
}
</style>
