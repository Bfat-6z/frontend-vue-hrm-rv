<template>
  <div class="empty-state-container">
    <div class="empty-state">
      <div class="empty-state__icon">
        <i :class="['bi', icon]"></i>
      </div>
      <h4 class="empty-state__title">{{ title }}</h4>
      <p class="empty-state__subtitle" v-if="subtitle">{{ subtitle }}</p>
      <div v-if="$slots.actions" class="empty-state__actions">
        <slot name="actions"></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  icon?: string;
  title: string;
  subtitle?: string;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.empty-state-container {
  width: 100%;
}

.empty-state {
  text-align: center;
  padding: $spacing-8 $spacing-4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  @include media-breakpoint-down(sm) {
    padding: $spacing-6 $spacing-3;
  }

  &__icon {
    font-size: 4rem;
    color: $gray-300;
    margin-bottom: $spacing-4;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    margin-left: auto;
    margin-right: auto;

    i {
      font-size: 4rem;
    }

    @include media-breakpoint-down(sm) {
      font-size: 3rem;
      width: 64px;
      height: 64px;
      margin-bottom: $spacing-3;

      i {
        font-size: 3rem;
      }
    }
  }

  &__title {
    font-size: $font-size-lg;
    font-weight: $font-weight-semibold;
    color: $gray-700;
    margin-bottom: $spacing-2;
    max-width: 400px;

    @include media-breakpoint-down(sm) {
      font-size: $font-size-base;
    }
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $gray-500;
    margin-bottom: $spacing-4;
    max-width: 400px;

    @include media-breakpoint-down(sm) {
      font-size: $font-size-xs;
      margin-bottom: $spacing-3;
    }
  }

  &__actions {
    display: flex;
    gap: $spacing-3;
    justify-content: center;
    flex-wrap: wrap;
    margin-top: $spacing-4;

    @include media-breakpoint-down(sm) {
      gap: $spacing-2;
      margin-top: $spacing-3;
    }
  }
}
</style>
