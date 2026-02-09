<template>
  <div class="loading-state-container">
    <div class="loading-state">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <p v-if="message" class="loading-state__message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  message?: string;
}

defineProps<Props>();
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.loading-state-container {
  width: 100%;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: $spacing-3;

  .spinner-border {
    width: 3rem;
    height: 3rem;
    border-width: 0.3em;
  }

  &__message {
    font-size: $font-size-sm;
    color: $gray-600;
    margin: 0;
  }
}
</style>
