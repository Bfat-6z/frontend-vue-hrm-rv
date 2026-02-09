/**
 * @file StatCard.vue
 * @description Animated statistics card component for Dashboard with icon scale hover effect
 */

<template>
  <div 
    class="dash-stat-card hover-lift group" 
    :class="{ 'animate-fade-in-up': animate }"
    :style="{ '--delay': `${index * 0.08}s` }"
  >
    <!-- Icon -->
    <div 
      class="dash-stat-icon-wrapper" 
      :style="{ background: iconBgColor }"
    >
      <div 
        class="dash-stat-icon" 
        :style="{ color: iconColor }"
      >
        <i :class="['bi', icon]"></i>
      </div>
    </div>

    <!-- Content -->
    <div class="dash-stat-content">
      <div class="dash-stat-label">{{ title }}</div>
      <div class="dash-stat-value" :class="{ counting: isAnimating }">
        {{ displayValue }}
      </div>
      
      <!-- Trend -->
      <div class="dash-stat-trend" :class="trendClass">
        <i :class="['bi', trendIcon, 'trend-icon']"></i>
        <span>{{ change }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';

interface Props {
  title: string;
  value: number | string;
  change: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: string;
  iconColor?: string;
  index?: number;
  animate?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  changeType: 'neutral',
  iconColor: 'hsl(199, 89%, 48%)',
  index: 1,
  animate: true,
});

// State
const displayValue = ref<string | number>(0);
const isAnimating = ref(false);

// Computed
const iconBgColor = computed(() => {
  // Extract HSL values and create rgba for background (10% opacity)
  const match = props.iconColor.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (match) {
    return `hsla(${match[1]}, ${match[2]}%, ${match[3]}%, 0.1)`;
  }
  // Handle hex colors
  if (props.iconColor.startsWith('#')) {
    const hex = props.iconColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, 0.1)`;
  }
  return 'rgba(0, 0, 0, 0.05)';
});

const trendClass = computed(() => ({
  'trend-positive': props.changeType === 'positive',
  'trend-negative': props.changeType === 'negative',
  'trend-neutral': props.changeType === 'neutral',
}));

const trendIcon = computed(() => {
  const icons: Record<string, string> = {
    positive: 'bi-arrow-up-right',
    negative: 'bi-arrow-down-right',
    neutral: 'bi-dash',
  };
  return icons[props.changeType];
});

// Animated counter function
const animateValue = (target: number): void => {
  const duration = 1500;
  const start = 0;
  const startTime = performance.now();
  isAnimating.value = true;

  const animate = (currentTime: number) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function: easeOutExpo
    const easeProgress = 1 - Math.pow(2, -10 * progress);
    displayValue.value = Math.round(start + (target - start) * easeProgress);

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      isAnimating.value = false;
    }
  };

  requestAnimationFrame(animate);
};

// Lifecycle
onMounted(() => {
  if (props.animate) {
    if (typeof props.value === 'number') {
      setTimeout(() => {
        animateValue(props.value as number);
      }, props.index * 100);
    } else {
      displayValue.value = props.value;
    }
  } else {
    displayValue.value = props.value;
  }
});

// Watch for value changes
watch(() => props.value, (newVal) => {
  if (typeof newVal === 'number') {
    animateValue(newVal);
  } else {
    displayValue.value = newVal;
  }
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/mixins';

.dash-stat-card {
  @include dash-stat-card;
}

.dash-stat-icon-wrapper {
  @include dash-stat-icon-wrapper;
  
  // Icon scale on group hover
  .dash-stat-card:hover & {
    transform: scale(1.1);
  }
}

.dash-stat-icon {
  @include dash-stat-icon;
  
  // Icon scale animation on hover
  transition: transform 0.3s ease;
  
  .dash-stat-card:hover & {
    transform: scale(1.1);
  }
}

.dash-stat-content {
  @include dash-stat-content;
}

.dash-stat-label {
  @include dash-stat-label;
}

.dash-stat-value {
  @include dash-stat-value;
}

.dash-stat-trend {
  @include dash-stat-trend;
}
</style>
