<template>
  <div class="recent-activity">
    <div class="activity-header">
      <h3 class="activity-title">Recent Activity</h3>
      <button class="btn btn-link">View All</button>
    </div>
    <div class="activity-list">
      <div class="activity-item">
        <div class="activity-icon">
          <i class="bi bi-person-plus"></i>
        </div>
        <div class="activity-content">
          <p class="activity-text">
            <strong>Nguyen Van A</strong> joined the company
          </p>
          <span class="activity-time">2 hours ago</span>
        </div>
      </div>
      <div class="activity-item">
        <div class="activity-icon success">
          <i class="bi bi-check-circle"></i>
        </div>
        <div class="activity-content">
          <p class="activity-text">
            <strong>Leave request</strong> approved for Tran Thi B
          </p>
          <span class="activity-time">4 hours ago</span>
        </div>
      </div>
      <div class="activity-item">
        <div class="activity-icon warning">
          <i class="bi bi-clock"></i>
        </div>
        <div class="activity-content">
          <p class="activity-text">
            <strong>Attendance correction</strong> requested by Le Van C
          </p>
          <span class="activity-time">Yesterday</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Placeholder component
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.recent-activity {
  background: $white;
  border: 1px solid $border-color;
  border-radius: $border-radius-lg;
  padding: $spacing-5;
}

.activity-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-4;
}

.activity-title {
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  color: $gray-900;
  margin: 0;
}

.activity-list {
  display: flex;
  flex-direction: column;
  gap: $spacing-4;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: $spacing-3;
}

.activity-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba($primary, 0.1);
  color: $primary;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.success {
    background: rgba($success, 0.1);
    color: $success;
  }

  &.warning {
    background: rgba($warning, 0.1);
    color: $warning;
  }
}

.activity-content {
  flex: 1;
}

.activity-text {
  font-size: $font-size-sm;
  color: $gray-700;
  margin: 0 0 4px 0;
  line-height: $line-height-base;
}

.activity-time {
  font-size: $font-size-xs;
  color: $gray-500;
}

.btn-link {
  font-size: $font-size-sm;
  color: $primary;
  text-decoration: none;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
}
</style>
