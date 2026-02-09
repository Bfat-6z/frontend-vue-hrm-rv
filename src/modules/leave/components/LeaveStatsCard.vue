<template>
  <div
    class="stats-card"
    :class="[`stats-card--${colorTheme}`, { 'stats-card--clickable': clickable }]"
    @click="handleClick"
  >
    <div class="stats-card__icon-wrapper">
      <i :class="['bi', icon]"></i>
    </div>

    <div class="stats-card__content">
      <div class="stats-card__value-wrapper">
        <span class="stats-card__value">{{ displayValue }}</span>
        <span v-if="unit" class="stats-card__unit">{{ unit }}</span>
      </div>
      <p class="stats-card__label">{{ label }}</p>
      <p v-if="subtext" class="stats-card__subtext">{{ subtext }}</p>
    </div>

    <div v-if="showProgress" class="stats-card__progress">
      <div class="stats-card__progress-bar">
        <div
          class="stats-card__progress-fill"
          :style="{ width: `${progressPercentage}%` }"
        ></div>
      </div>
      <span class="stats-card__progress-text">
        {{ used }} / {{ total }} {{ unit }}
      </span>
    </div>

    <div v-if="trend" class="stats-card__trend" :class="trendClass">
      <i :class="trendIcon"></i>
      <span>{{ trend }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  icon: string;
  label: string;
  value: number | string;
  unit?: string;
  subtext?: string;
  colorTheme?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  clickable?: boolean;
  used?: number;
  total?: number;
  showProgress?: boolean;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
}

const props = withDefaults(defineProps<Props>(), {
  colorTheme: 'primary',
  clickable: false,
  used: 0,
  total: 0,
  showProgress: false,
  trendDirection: 'neutral'
});

const emit = defineEmits<{
  click: [];
}>();

const displayValue = computed(() => {
  if (typeof props.value === 'number') {
    return props.value.toLocaleString('vi-VN');
  }
  return props.value;
});

const progressPercentage = computed(() => {
  if (!props.total || props.total === 0) return 0;
  return Math.min((props.used / props.total) * 100, 100);
});

const trendClass = computed(() => {
  switch (props.trendDirection) {
    case 'up':
      return 'trend--up';
    case 'down':
      return 'trend--down';
    default:
      return 'trend--neutral';
  }
});

const trendIcon = computed(() => {
  switch (props.trendDirection) {
    case 'up':
      return 'bi-arrow-up-right';
    case 'down':
      return 'bi-arrow-down-right';
    default:
      return 'bi-dash';
  }
});

function handleClick() {
  if (props.clickable) {
    emit('click');
  }
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.stats-card {
  @include card-base;
  display: flex;
  flex-direction: column;
  gap: $spacing-3;
  padding: $spacing-5;
  position: relative;
  overflow: hidden;
  transition: all $transition-normal;

  &--clickable {
    cursor: pointer;

    &:hover {
      transform: translateY(-4px);
      box-shadow: $shadow-lg;
    }

    &:active {
      transform: translateY(-2px);
    }
  }

  &--primary {
    .stats-card__icon-wrapper {
      background: rgba($primary, 0.1);
      color: $primary;
    }

    .stats-card__value {
      color: $primary;
    }

    .stats-card__progress-fill {
      background: $primary;
    }
  }

  &--success {
    .stats-card__icon-wrapper {
      background: rgba($success, 0.1);
      color: $success;
    }

    .stats-card__value {
      color: $success;
    }

    .stats-card__progress-fill {
      background: $success;
    }
  }

  &--warning {
    .stats-card__icon-wrapper {
      background: rgba($warning, 0.1);
      color: $warning;
    }

    .stats-card__value {
      color: $warning;
    }

    .stats-card__progress-fill {
      background: $warning;
    }
  }

  &--danger {
    .stats-card__icon-wrapper {
      background: rgba($danger, 0.1);
      color: $danger;
    }

    .stats-card__value {
      color: $danger;
    }

    .stats-card__progress-fill {
      background: $danger;
    }
  }

  &--info {
    .stats-card__icon-wrapper {
      background: rgba($info, 0.1);
      color: $info;
    }

    .stats-card__value {
      color: $info;
    }

    .stats-card__progress-fill {
      background: $info;
    }
  }

  &__icon-wrapper {
    width: 48px;
    height: 48px;
    border-radius: $border-radius;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 22px;
    flex-shrink: 0;
  }

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__value-wrapper {
    display: flex;
    align-items: baseline;
    gap: $spacing-1;
    margin-bottom: $spacing-1;
  }

  &__value {
    font-size: 32px;
    font-weight: 700;
    line-height: 1.1;
    color: $gray-900;
  }

  &__unit {
    font-size: $font-size-sm;
    color: $gray-500;
    font-weight: 500;
  }

  &__label {
    font-size: $font-size-sm;
    font-weight: 500;
    color: $gray-700;
    margin: 0 0 $spacing-1 0;
  }

  &__subtext {
    font-size: $font-size-xs;
    color: $gray-500;
    margin: 0;
  }

  &__progress {
    margin-top: $spacing-2;
  }

  &__progress-bar {
    height: 6px;
    background: $gray-100;
    border-radius: 3px;
    overflow: hidden;
    margin-bottom: $spacing-2;
  }

  &__progress-fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.5s ease;
  }

  &__progress-text {
    font-size: $font-size-xs;
    color: $gray-500;
  }

  &__trend {
    position: absolute;
    top: $spacing-4;
    right: $spacing-4;
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: $font-size-xs;
    font-weight: 500;
    padding: 4px 8px;
    border-radius: 20px;

    i {
      font-size: 12px;
    }

    &.trend--up {
      background: rgba($success, 0.1);
      color: $success;
    }

    &.trend--down {
      background: rgba($danger, 0.1);
      color: $danger;
    }

    &.trend--neutral {
      background: $gray-100;
      color: $gray-500;
    }
  }

  @include media-breakpoint-down(sm) {
    padding: $spacing-4;

    &__value {
      font-size: 28px;
    }

    &__icon-wrapper {
      width: 40px;
      height: 40px;
      font-size: 18px;
    }
  }
}
</style>
