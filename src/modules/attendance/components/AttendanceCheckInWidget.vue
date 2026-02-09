<template>
  <div class="check-in-widget">
    <div class="widget-header">
      <i class="bi bi-clock"></i>
      <span>Chấm công hôm nay</span>
    </div>

    <div class="current-time">
      {{ currentTime }}
    </div>
    <div class="current-date">
      {{ currentDate }}
    </div>

    <div class="check-status">
      <div class="status-box check-in-status" :class="{ active: hasCheckedIn }">
        <div class="status-label">Check-in</div>
        <div class="status-time">{{ checkInTime || '--:--' }}</div>
      </div>
      <div class="status-box check-out-status" :class="{ active: hasCheckedOut }">
        <div class="status-label">Check-out</div>
        <div class="status-time">{{ checkOutTime || '--:--' }}</div>
      </div>
    </div>

    <!-- Work Hours Display -->
    <div v-if="workHours" class="work-hours-display">
      <i class="bi bi-hourglass-split"></i>
      <span>Làm việc: {{ workHours }}</span>
    </div>

    <!-- Action Button or Completed State -->
    <button 
      v-if="!hasCheckedOut"
      class="btn-check-in" 
      :class="{ 'btn-check-out': hasCheckedIn && !hasCheckedOut }"
      :disabled="isProcessing"
      @click="handleCheckAction"
    >
      <i 
        v-if="isProcessing" 
        class="bi bi-arrow-repeat spin"
      ></i>
      <i 
        v-else
        :class="hasCheckedIn && !hasCheckedOut ? 'bi bi-box-arrow-right' : 'bi bi-box-arrow-in-right'"
      ></i>
      {{ buttonText }}
    </button>
    <div v-else class="completed-state">
      <i class="bi bi-check-circle-fill"></i>
      <span>Đã hoàn thành chấm công hôm nay</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

const currentTime = ref('00:00:00');
const currentDate = ref('');
const hasCheckedIn = ref(false);
const hasCheckedOut = ref(false);
const checkInTime = ref('');
const checkOutTime = ref('');
const checkInDate = ref<Date | null>(null);
const checkOutDate = ref<Date | null>(null);
const isProcessing = ref(false);

let timeInterval: number | null = null;

const buttonText = computed(() => {
  if (isProcessing.value) return 'Đang xử lý...';
  if (hasCheckedIn.value) return 'Check-out';
  return 'Check-in';
});

const workHours = computed(() => {
  if (!hasCheckedIn.value || !hasCheckedOut.value || !checkInDate.value || !checkOutDate.value) {
    return '';
  }

  const diffMs = checkOutDate.value.getTime() - checkInDate.value.getTime();
  const hours = Math.floor(diffMs / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);

  return `${hours}h ${minutes}m`;
});

function updateTime() {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('vi-VN', { 
    hour: '2-digit', 
    minute: '2-digit', 
    second: '2-digit' 
  });
  
  currentDate.value = now.toLocaleDateString('vi-VN', { 
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

async function handleCheckAction() {
  isProcessing.value = true;
  
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const now = new Date();
  const timeString = now.toLocaleTimeString('vi-VN', { 
    hour: '2-digit', 
    minute: '2-digit'
  });

  if (!hasCheckedIn.value) {
    hasCheckedIn.value = true;
    checkInTime.value = timeString;
    checkInDate.value = now;
  } else if (!hasCheckedOut.value) {
    hasCheckedOut.value = true;
    checkOutTime.value = timeString;
    checkOutDate.value = now;
  }

  isProcessing.value = false;
}

onMounted(() => {
  updateTime();
  timeInterval = window.setInterval(updateTime, 1000);
});

onUnmounted(() => {
  if (timeInterval) {
    clearInterval(timeInterval);
  }
});
</script>

<style scoped lang="scss">
.check-in-widget {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e7eb;
}

.widget-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 24px;

  i {
    font-size: 18px;
  }
}

.current-time {
  font-size: 48px;
  font-weight: 700;
  color: #111827;
  text-align: center;
  margin-bottom: 8px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
  letter-spacing: -1px;
}

.current-date {
  font-size: 13px;
  color: #6b7280;
  text-align: center;
  margin-bottom: 24px;
  font-weight: 400;
}

.check-status {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}

.status-box {
  padding: 16px;
  border-radius: 10px;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  transition: all 0.2s ease;

  &.active {
    background: #d1fae5;
    border-color: #86efac;
  }

  &.check-out-status.active {
    background: #fee2e2;
    border-color: #fca5a5;
  }
}

.status-label {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 6px;
  font-weight: 500;
}

.status-time {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
}

.work-hours-display {
  padding: 12px;
  background: #f0f9ff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;

  i {
    font-size: 16px;
    color: #0284c7;
  }

  span {
    font-size: 14px;
    font-weight: 600;
    color: #0369a1;
  }
}

.btn-check-in {
  width: 100%;
  padding: 14px;
  background: #3b82f6;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  i {
    font-size: 18px;

    &.spin {
      animation: spin 1s linear infinite;
    }
  }

  &:hover:not(:disabled) {
    background: #2563eb;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    opacity: 0.6;
  }

  &.btn-check-out {
    background: #ef4444;

    &:hover:not(:disabled) {
      background: #dc2626;
    }
  }
}

.completed-state {
  width: 100%;
  padding: 14px;
  background: #d1fae5;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  i {
    font-size: 18px;
    color: #059669;
  }

  span {
    font-size: 14px;
    font-weight: 500;
    color: #047857;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
