/**
 * @file PageHeader.vue
 * @description Standardized page header component with consistent layout
 * Used across all modules for page titles and primary actions
 */

<template>
  <div class="page-header">
    <div class="page-header__content">
      <div class="page-header__title-wrapper">
        <h1 v-if="title" class="page-header__title">
          <i v-if="icon" :class="['bi', icon]"></i>
          {{ title }}
        </h1>
        <p v-if="subtitle" class="page-header__subtitle">{{ subtitle }}</p>
      </div>
    </div>
    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  subtitle?: string;
  icon?: string;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: $spacing-6;
  gap: $spacing-4;
  animation: fade-in 0.3s ease;

  &__content {
    flex: 1;
    min-width: 0;
  }

  &__title-wrapper {
    display: flex;
    flex-direction: column;
    gap: $spacing-1;
  }

  &__title {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-2xl;
    font-weight: 700;
    color: $gray-900;
    margin: 0;
    line-height: 1.2;

    i {
      color: $primary;
      font-size: 24px;
    }

    @include media-breakpoint-down(md) {
      font-size: 24px;

      i {
        font-size: 20px;
      }
    }
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $gray-500;
    margin: 0;
    line-height: 1.5;

    @include media-breakpoint-down(md) {
      font-size: 14px;
    }
  }

  &__actions {
    display: flex;
    gap: $spacing-3;
    flex-shrink: 0;
    flex-wrap: wrap;

    @include media-breakpoint-down(md) {
      width: 100%;

      :deep(.btn) {
        flex: 1;
        justify-content: center;
      }
    }
  }

  @include media-breakpoint-down(md) {
    flex-direction: column;
    gap: $spacing-4;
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
</style>
