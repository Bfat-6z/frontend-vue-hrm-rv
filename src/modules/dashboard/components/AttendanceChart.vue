/**
 * @file AttendanceChart.vue
 * @description Enterprise HRM Attendance Chart using ECharts
 */

<template>
  <div ref="chartRef" class="chart-wrapper"></div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import * as echarts from 'echarts';

// Types
type Period = 'week' | 'month' | 'year';

// Props
interface Props {
  period?: Period;
}

const props = withDefaults(defineProps<Props>(), {
  period: 'week',
});

// DOM ref
const chartRef = ref<HTMLElement | null>(null);
let chartInstance: echarts.ECharts | null = null;
let debouncedUpdate: (() => void) | null = null;

// Colors - Enterprise HRM palette (teal)
const COLORS = {
  primary: '#28C3B4',
  primaryLight: 'rgba(40, 195, 180, 0.35)',
  primaryFade: 'rgba(40, 195, 180, 0.02)',
  gridLine: 'rgba(0, 0, 0, 0.06)',
  mutedText: '#94a3b8',
  tooltipBg: '#ffffff',
  tooltipText: '#64748b',
  tooltipBorder: '#f1f5f9',
};

// Mock data by period
const mockData: Record<Period, { label: string; value: number }[]> = {
  week: [
    { label: 'Thứ 2', value: 88 },
    { label: 'Thứ 3', value: 85 },
    { label: 'Thứ4', value: 92 },
    { label: 'Thứ5', value: 90 },
    { label: 'Thứ6', value: 82 },
    { label: 'Thứ7', value: 55 },
    { label: 'CN', value: 38 },
  ],
  month: [
    { label: 'Tuần 1', value: 91 },
    { label: 'Tuần 2', value: 89 },
    { label: 'Tuần 3', value: 93 },
    { label: 'Tuần 4', value: 88 },
  ],
  year: [
    { label: 'T1', value: 90 },
    { label: 'T2', value: 88 },
    { label: 'T3', value: 92 },
    { label: 'T4', value: 91 },
    { label: 'T5', value: 89 },
    { label: 'T6', value: 87 },
    { label: 'T7', value: 90 },
    { label: 'T8', value: 92 },
    { label: 'T9', value: 94 },
    { label: 'T10', value: 91 },
    { label: 'T11', value: 89 },
    { label: 'T12', value: 93 },
  ],
};

// Validate period and get valid period
const validPeriod = computed<Period>(() => {
  const validPeriods: Period[] = ['week', 'month', 'year'];
  return validPeriods.includes(props.period) ? props.period : 'week';
});

// Current data based on period prop with fallback
const currentData = computed(() => mockData[validPeriod.value]);

// Generate area gradient (top to transparent bottom)
const getAreaGradient = () => {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: COLORS.primaryLight },
    { offset: 0.5, color: COLORS.primaryFade },
    { offset: 1, color: COLORS.primaryFade },
  ]);
};

// Chart options - Enterprise HRM Dashboard style
const getChartOptions = (): echarts.EChartsOption => ({
  // Grid with proper breathing room (prevents clipping)
  grid: {
    left: 12,
    right: 22,
    top: 24,
    bottom: 40,
    containLabel: true,
  },
  // X-axis: muted labels, no vertical grid, bottom spacing
  xAxis: {
    type: 'category',
    data: currentData.value.map(d => d.label),
    boundaryGap: false,
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { show: false },
    axisLabel: {
      color: COLORS.mutedText,
      fontSize: 12,
      margin: 12,
      align: 'center',
      showMaxLabel: true,
      showMinLabel: true,
      interval: 0,
    },
  },
  // Y-axis: 0-100%, step 25%, dashed grid
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
    interval: 25,
    splitLine: {
      lineStyle: {
        color: COLORS.gridLine,
        type: 'dashed',
      },
    },
    axisLabel: {
      color: COLORS.mutedText,
      fontSize: 12,
      formatter: '{value}%',
      margin: 12,
    },
    axisLine: { show: false },
  },
  // Tooltip: vertical crosshair, soft shadow, rounded corners
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'line',
      lineStyle: {
        color: COLORS.primary,
        type: 'dashed',
        width: 1,
      },
    },
    backgroundColor: COLORS.tooltipBg,
    borderColor: COLORS.tooltipBorder,
    borderWidth: 1,
    padding: [10, 14],
    textStyle: {
      color: COLORS.tooltipText,
      fontSize: 13,
    },
    extraCssText: 'border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.08);',
    formatter: (params: any) => {
      const data = params[0];
      return `<div style="font-weight: 600;">${data.name} – ${data.value}%</div>`;
    },
  },
  // Line series: smooth curve, gradient fill, hidden points (show on hover)
  series: [
    {
      name: 'Tỷ lệ có mặt',
      type: 'line',
      data: currentData.value.map(d => d.value),
      smooth: 0.4,
      symbol: 'circle',
      symbolSize: 6,
      symbolOffset: [0, 0],
      showSymbol: false,
      lineStyle: {
        width: 2,
        color: COLORS.primary,
      },
      areaStyle: {
        color: getAreaGradient(),
      },
      itemStyle: {
        color: COLORS.primary,
        borderColor: '#ffffff',
        borderWidth: 2,
      },
      emphasis: {
        scale: true,
        itemStyle: {
          color: COLORS.primary,
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      },
      // Progressive animation from left to right
      animationDelay: (idx: number) => idx * 100,
      animationDuration: 2800,
      animationEasing: 'cubicOut',
      // Smooth transition when switching between periods
      animationDurationUpdate: 800,
      animationEasingUpdate: 'cubicOut',
    },
  ],
  // Responsive update settings
  animation: true,
});

// Debounce utility function
const debounce = <T extends (...args: any[]) => any>(
  fn: T,
  delay: number
): (() => void) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(), delay);
  };
};

// Initialize chart with full re-render
const initChart = () => {
  if (!chartRef.value) return;

  chartInstance = echarts.init(chartRef.value);
  chartInstance.setOption(getChartOptions());
};

// Update chart with smooth transition on period change
const updateChart = () => {
  if (!chartInstance) return;

  chartInstance.setOption(getChartOptions());
};

// Resize handler
const handleResize = () => {
  chartInstance?.resize();
};

// Lifecycle
onMounted(() => {
  initChart();
  window.addEventListener('resize', handleResize);

  // Setup debounced update for period changes
  debouncedUpdate = debounce(updateChart, 300);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);

  // Cancel any pending debounced updates
  if (debouncedUpdate) {
    debouncedUpdate();
  }

  chartInstance?.dispose();
  chartInstance = null;
});

// Watch period changes - with debounce for smooth UX
watch(() => props.period, () => {
  if (debouncedUpdate) {
    debouncedUpdate();
  } else {
    updateChart();
  }
});
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 256px;
  overflow: visible;
}
</style>
