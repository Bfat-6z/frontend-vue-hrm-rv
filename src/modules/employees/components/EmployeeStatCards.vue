<template>
  <div class="employee-stat-cards">
    <div class="stat-card" v-for="stat in stats" :key="stat.label">
      <div class="stat-icon" :style="{ background: stat.bgColor }">
        <i :class="['bi', stat.icon]" :style="{ color: stat.iconColor }"></i>
      </div>
      <div class="stat-content">
        <div class="stat-value">{{ stat.value }}</div>
        <div class="stat-label">{{ stat.label }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  stats: Array<{
    label: string;
    value: string | number;
    icon: string;
    iconColor: string;
    bgColor: string;
  }>;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.employee-stat-cards {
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

.stat-card {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  padding: $spacing-5;
  display: flex;
  align-items: center;
  gap: $spacing-4;
  animation: fade-in 0.3s ease;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: $border-radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;

  i {
    font-size: 24px;
  }
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: $font-size-2xl;
  font-weight: $font-weight-bold;
  color: $gray-900;
  line-height: 1.2;
}

.stat-label {
  font-size: $font-size-sm;
  color: $gray-500;
  margin-top: 2px;
}
</style>
