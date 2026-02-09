<template>
  <div class="recruitment-view">
    <div class="page-header">
      <div class="page-header__left">
        <h1 class="page-title">Tuyển dụng</h1>
        <p class="page-subtitle">Quản lý quy trình tuyển dụng nhân sự</p>
      </div>
      <div class="page-header__right">
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          Đăng tuyển dụng
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-body text-center py-5">
        <i class="bi bi-person-plus display-4 text-muted mb-3"></i>
        <p class="text-muted">Module tuyển dụng đang được phát triển</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Recruitment view - placeholder
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.recruitment-view {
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
}

.page-title {
  font-size: 28px;
  font-weight: 700;
  color: $gray-900;
  margin: 0 0 8px 0;
}

.page-subtitle {
  font-size: 15px;
  color: $gray-600;
  margin: 0;
}

.btn {
  padding: 10px 18px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 8px;

  i {
    font-size: 16px;
  }
}

.card {
  border-radius: $border-radius-lg;
  border: 1px solid $border-color;
}

@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
