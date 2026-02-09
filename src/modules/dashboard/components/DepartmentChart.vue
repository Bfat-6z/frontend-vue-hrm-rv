/**
 * @file DepartmentChart.vue
 * @description Department donut chart using ECharts with rotation & active slice animation
 */

<template>
  <div ref="chartRef" class="department-chart"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue';
import * as echarts from 'echarts';

/* =======================
   Types & Props
======================= */
interface DepartmentData {
  name: string;
  value: number;
  color: string;
}

interface Props {
  data?: DepartmentData[];
  showLegend?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [
    { name: 'Kỹ thuật', value: 45, color: '#14b8a6' },
    { name: 'Marketing', value: 20, color: '#3b82f6' },
    { name: 'Kinh doanh', value: 25, color: '#22c55e' },
    { name: 'Nhân sự', value: 10, color: '#f59e0b' },
    { name: 'Tài chính', value: 15, color: '#a855f7' },
  ],
  showLegend: true,
});

/* =======================
   Refs
======================= */
const chartRef = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

/* =======================
   Data
======================= */
const total = computed(() =>
  props.data.reduce((sum, d) => sum + d.value, 0)
);

/* =======================
   Chart Option
======================= */
const getOption = (): echarts.EChartsOption => ({
  animation: true,
  animationDuration: 1200,
  animationEasing: 'cubicOut',

  tooltip: {
    trigger: 'item',
    backgroundColor: '#ffffff',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    textStyle: {
      color: '#334155',
      fontSize: 12,
    },
    formatter: (p: any) => {
      const percent = ((p.value / total.value) * 100).toFixed(1);
      return `<b>${p.name}</b><br/>${p.value} NV (${percent}%)`;
    },
  },

  legend: {
    show: props.showLegend,
    bottom: 0,
    icon: 'roundRect',
    itemWidth: 10,
    itemHeight: 10,
    textStyle: {
      color: '#64748b',
      fontSize: 11,
    },
  },

  series: [
    {
      type: 'pie',
      radius: ['60%', '82%'],        // donut
      center: ['50%', '45%'],
      startAngle: -90,               // giống Recharts
      avoidLabelOverlap: false,

      itemStyle: {
        borderRadius: 6,
        borderColor: '#fff',
        borderWidth: 2,
      },

      label: {
        show: false,
      },

      data: props.data.map(d => ({
        name: d.name,
        value: d.value,
        itemStyle: { color: d.color },
      })),
    },
  ],
});

/* =======================
   Lifecycle
======================= */
const initChart = () => {
  if (!chartRef.value) return;
  chart = echarts.init(chartRef.value);
  chart.setOption(getOption());
};

const resize = () => chart?.resize();

onMounted(() => {
  initChart();
  window.addEventListener('resize', resize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize);
  chart?.dispose();
  chart = null;
});

watch(
  () => props.data,
  () => {
    chart?.setOption(getOption(), true);
  },
  { deep: true }
);
</script>

<style scoped>
.department-chart {
  width: 100%;
  height: 220px;
}
</style>
