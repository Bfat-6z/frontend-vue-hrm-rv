<template>
  <div class="leave-calendar">
    <!-- Calendar Header -->
    <div class="leave-calendar__header">
      <div class="leave-calendar__header-left">
        <h3 class="leave-calendar__title">
          <i class="bi bi-calendar3"></i>
          Lịch nghỉ phép
        </h3>
        <p class="leave-calendar__subtitle">Xem lịch nghỉ của bạn và đồng nghiệp</p>
      </div>
      <div class="leave-calendar__header-right">
        <!-- Legend -->
        <div class="leave-calendar__legend">
          <span v-for="item in legendItems" :key="item.type" class="leave-calendar__legend-item">
            <span class="leave-calendar__legend-dot" :style="{ background: item.color }"></span>
            {{ item.label }}
          </span>
        </div>
      </div>
    </div>

    <!-- Calendar Navigation -->
    <div class="leave-calendar__nav">
      <button class="leave-calendar__nav-btn" @click="previousMonth" :disabled="isPreviousDisabled">
        <i class="bi bi-chevron-left"></i>
      </button>
      <div class="leave-calendar__month-year">
        <span class="leave-calendar__month">{{ currentMonthName }}</span>
        <span class="leave-calendar__year">{{ currentYear }}</span>
      </div>
      <button class="leave-calendar__nav-btn" @click="nextMonth">
        <i class="bi bi-chevron-right"></i>
      </button>
      <button class="leave-calendar__today-btn" @click="goToToday">
        Hôm nay
      </button>
    </div>

    <!-- Calendar Grid -->
    <div class="leave-calendar__body">
      <!-- Week Days Header -->
      <div class="leave-calendar__weekdays">
        <span v-for="day in weekDays" :key="day" class="leave-calendar__weekday">
          {{ day }}
        </span>
      </div>

      <!-- Calendar Dates -->
      <Transition name="calendar-slide" mode="out-in">
        <div :key="`${currentYear}-${currentMonth}`" class="leave-calendar__grid">
          <div
            v-for="date in calendarDates"
            :key="date.key"
            class="leave-calendar__day"
            :class="{
              'leave-calendar__day--other-month': !date.isCurrentMonth,
              'leave-calendar__day--today': date.isToday,
              'leave-calendar__day--selected': date.isSelected,
              'leave-calendar__day--has-leave': date.leaveTypes.length > 0,
              'leave-calendar__day--weekend': date.isWeekend
            }"
            @click="selectDate(date)"
            @mouseenter="hoveredDate = date"
            @mouseleave="hoveredDate = null"
          >
            <span class="leave-calendar__day-number">{{ date.day }}</span>
            <div v-if="date.leaveTypes.length > 0" class="leave-calendar__day-leaves">
              <span
                v-for="(leaveType, idx) in date.leaveTypes.slice(0, 3)"
                :key="idx"
                class="leave-calendar__day-indicator"
                :class="`leave-calendar__day-indicator--${leaveType}`"
                :title="getLeaveTypeLabel(leaveType)"
              ></span>
            </div>
          </div>
        </div>
      </Transition>
    </div>

    <!-- Tooltip -->
    <Transition name="tooltip-fade">
      <div
        v-if="hoveredDate && hoveredDate.leaveTypes.length > 0"
        class="leave-calendar__tooltip"
        :style="tooltipStyle"
      >
        <div class="leave-calendar__tooltip-header">
          <i class="bi bi-calendar-event"></i>
          {{ formatTooltipDate(hoveredDate.date) }}
        </div>
        <div class="leave-calendar__tooltip-body">
          <div
            v-for="(leaveType, idx) in hoveredDate.leaveTypes"
            :key="idx"
            class="leave-calendar__tooltip-item"
          >
            <span
              class="leave-calendar__tooltip-dot"
              :style="{ background: getLeaveTypeColor(leaveType) }"
            ></span>
            {{ getLeaveTypeLabel(leaveType) }}
          </div>
        </div>
      </div>
    </Transition>

    <!-- Selected Date Details -->
    <div v-if="selectedDateInfo" class="leave-calendar__details">
      <div class="leave-calendar__details-header">
        <h4>
          <i class="bi bi-calendar-check"></i>
          {{ formatSelectedDateTitle(selectedDateInfo.date) }}
        </h4>
      </div>
      <div v-if="selectedDateInfo.leaveTypes.length > 0" class="leave-calendar__details-body">
        <div
          v-for="(leaveType, idx) in selectedDateInfo.leaveTypes"
          :key="idx"
          class="leave-calendar__details-item"
        >
          <span
            class="leave-calendar__details-badge"
            :style="{ background: getLeaveTypeColor(leaveType) }"
          >
            {{ getLeaveTypeLabel(leaveType) }}
          </span>
        </div>
      </div>
      <div v-else class="leave-calendar__details-empty">
        <i class="bi bi-check-circle"></i>
        Không có nghỉ phép
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import type { LeaveRequest, LeaveType } from '@/types/leave';

interface CalendarDate {
  day: number;
  date: Date;
  key: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isWeekend: boolean;
  leaveTypes: LeaveType[];
}

interface Props {
  requests?: LeaveRequest[];
}

const props = withDefaults(defineProps<Props>(), {
  requests: () => []
});

const currentMonth = ref(new Date().getMonth());
const currentYear = ref(new Date().getFullYear());
const selectedDate = ref<Date | null>(null);
const hoveredDate = ref<CalendarDate | null>(null);
const tooltipPosition = ref({ x: 0, y: 0 });

const weekDays = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const legendItems = [
  { type: 'annual', label: 'Nghỉ phép năm', color: '#3b82f6' },
  { type: 'sick', label: 'Nghỉ ốm', color: '#ef4444' },
  { type: 'personal', label: 'Nghỉ cá nhân', color: '#10b981' },
  { type: 'wfh', label: 'Làm việc từ xa', color: '#f59e0b' }
];

const currentMonthName = computed(() => {
  const date = new Date(currentYear.value, currentMonth.value);
  return date.toLocaleDateString('vi-VN', { month: 'long' });
});

const isPreviousDisabled = computed(() => {
  const today = new Date();
  const firstDayOfCurrentMonth = new Date(currentYear.value, currentMonth.value, 1);
  return firstDayOfCurrentMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
});

const calendarDates = computed((): CalendarDate[] => {
  const dates: CalendarDate[] = [];
  const firstDay = new Date(currentYear.value, currentMonth.value, 1);
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0);
  const prevLastDay = new Date(currentYear.value, currentMonth.value, 0);

  const firstDayOfWeek = firstDay.getDay();
  const lastDateOfMonth = lastDay.getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Previous month dates
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = prevLastDay.getDate() - i;
    const date = new Date(currentYear.value, currentMonth.value - 1, day);
    dates.push(createCalendarDate(day, date, false));
  }

  // Current month dates
  for (let day = 1; day <= lastDateOfMonth; day++) {
    const date = new Date(currentYear.value, currentMonth.value, day);
    dates.push(createCalendarDate(day, date, true));
  }

  // Next month dates
  const remainingDays = 42 - dates.length;
  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(currentYear.value, currentMonth.value + 1, day);
    dates.push(createCalendarDate(day, date, false));
  }

  return dates;
});

const selectedDateInfo = computed(() => {
  if (!selectedDate.value) return null;
  return calendarDates.value.find(d =>
    d.date.getTime() === selectedDate.value!.getTime()
  ) || null;
});

const tooltipStyle = computed(() => ({
  left: `${tooltipPosition.value.x}px`,
  top: `${tooltipPosition.value.y}px`
}));

function createCalendarDate(day: number, date: Date, isCurrentMonth: boolean): CalendarDate {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isToday = date.getTime() === today.getTime();
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const isSelected = selectedDate.value ? date.getTime() === selectedDate.value.getTime() : false;

  // Find leave types for this date
  const leaveTypes = getLeaveTypesForDate(date);

  return {
    day,
    date,
    key: `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`,
    isCurrentMonth,
    isToday,
    isSelected,
    isWeekend,
    leaveTypes
  };
}

function getLeaveTypesForDate(date: Date): LeaveType[] {
  const types: Set<LeaveType> = new Set();

  props.requests.forEach(request => {
    const start = new Date(request.start_date);
    const end = new Date(request.end_date);

    if (date >= start && date <= end) {
      types.add(request.leave_type);
    }
  });

  return Array.from(types);
}

function previousMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value--;
  } else {
    currentMonth.value--;
  }
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value++;
  } else {
    currentMonth.value++;
  }
}

function goToToday() {
  const today = new Date();
  currentMonth.value = today.getMonth();
  currentYear.value = today.getFullYear();
  selectedDate.value = today;
}

function selectDate(date: CalendarDate) {
  if (!date.isCurrentMonth) return;
  selectedDate.value = date.date;
}

function getLeaveTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    annual: 'Nghỉ phép năm',
    sick: 'Nghỉ ốm',
    personal: 'Nghỉ cá nhân',
    wfh: 'Làm việc từ xa',
    unpaid: 'Nghỉ không lương',
    other: 'Khác'
  };
  return labels[type] || type;
}

function getLeaveTypeColor(type: string): string {
  const colors: Record<string, string> = {
    annual: '#3b82f6',
    sick: '#ef4444',
    personal: '#10b981',
    wfh: '#f59e0b',
    unpaid: '#6b7280',
    other: '#8b5cf6'
  };
  return colors[type] || '#6b7280';
}

function formatTooltipDate(date: Date): string {
  const weekDay = date.toLocaleDateString('vi-VN', { weekday: 'short' });
  const day = date.getDate();
  const month = date.toLocaleDateString('vi-VN', { month: 'short' });
  return `${weekDay}, ${day} ${month}`;
}

function formatSelectedDateTitle(date: Date): string {
  return date.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

onMounted(() => {
  goToToday();
});
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.leave-calendar {
  @include card-base;
  padding: $spacing-5;
  position: relative;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: $spacing-5;
    padding-bottom: $spacing-4;
    border-bottom: 1px solid $border-color;

    @include media-breakpoint-down(sm) {
      flex-direction: column;
      gap: $spacing-3;
    }
  }

  &__title {
    display: flex;
    align-items: center;
    gap: $spacing-2;
    font-size: $font-size-lg;
    font-weight: 600;
    color: $gray-900;
    margin: 0 0 $spacing-1 0;

    i {
      color: $primary;
      font-size: 20px;
    }
  }

  &__subtitle {
    font-size: $font-size-sm;
    color: $gray-500;
    margin: 0;
  }

  &__legend {
    display: flex;
    gap: $spacing-4;
    flex-wrap: wrap;

    @include media-breakpoint-down(sm) {
      gap: $spacing-2;
    }
  }

  &__legend-item {
    display: flex;
    align-items: center;
    gap: $spacing-1;
    font-size: $font-size-xs;
    color: $gray-600;
  }

  &__legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: $spacing-3;
    margin-bottom: $spacing-5;
  }

  &__nav-btn {
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid $border-color;
    background: $white;
    border-radius: $border-radius;
    color: $gray-600;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover:not(:disabled) {
      background: $gray-50;
      border-color: $gray-300;
      color: $gray-800;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    i {
      font-size: 16px;
    }
  }

  &__month-year {
    display: flex;
    align-items: baseline;
    gap: $spacing-2;
    flex: 1;
    justify-content: center;
  }

  &__month {
    font-size: $font-size-xl;
    font-weight: 600;
    color: $gray-900;
  }

  &__year {
    font-size: $font-size-base;
    color: $gray-500;
  }

  &__today-btn {
    padding: $spacing-2 $spacing-4;
    background: $white;
    border: 1px solid $border-color;
    border-radius: $border-radius;
    font-size: $font-size-sm;
    font-weight: 500;
    color: $gray-700;
    cursor: pointer;
    transition: all $transition-fast;

    &:hover {
      background: $gray-50;
      border-color: $gray-300;
    }
  }

  &__weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    margin-bottom: $spacing-2;
  }

  &__weekday {
    text-align: center;
    font-size: $font-size-xs;
    font-weight: 600;
    color: $gray-500;
    text-transform: uppercase;
    padding: $spacing-2;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
  }

  &__day {
    aspect-ratio: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: $border-radius;
    cursor: pointer;
    transition: all $transition-fast;
    position: relative;
    font-weight: 500;

    &:hover:not(.leave-calendar__day--other-month) {
      background: $gray-100;
    }

    &--other-month {
      color: $gray-300;
      pointer-events: none;
    }

    &--today {
      background: rgba($primary, 0.1);

      .leave-calendar__day-number {
        color: $primary;
        font-weight: 600;
      }
    }

    &--selected {
      background: $primary;

      .leave-calendar__day-number {
        color: $white;
        font-weight: 600;
      }
    }

    &--weekend:not(.leave-calendar__day--other-month) {
      .leave-calendar__day-number {
        color: $gray-500;
      }
    }

    &--has-leave {
      .leave-calendar__day-number {
        font-weight: 600;
      }
    }
  }

  &__day-number {
    font-size: $font-size-sm;
    color: $gray-700;
  }

  &__day-leaves {
    display: flex;
    gap: 2px;
    margin-top: 2px;
  }

  &__day-indicator {
    width: 6px;
    height: 6px;
    border-radius: 50%;

    &--annual { background: #3b82f6; }
    &--sick { background: #ef4444; }
    &--personal { background: #10b981; }
    &--wfh { background: #f59e0b; }
    &--unpaid { background: #6b7280; }
    &--other { background: #8b5cf6; }
  }

  &__tooltip {
    position: fixed;
    z-index: 1000;
    background: $gray-900;
    color: $white;
    padding: $spacing-3;
    border-radius: $border-radius;
    font-size: $font-size-sm;
    box-shadow: $shadow-lg;
    pointer-events: none;

    &-header {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      margin-bottom: $spacing-2;
      font-weight: 500;

      i {
        color: $primary;
      }
    }

    &-body {
      display: flex;
      flex-direction: column;
      gap: $spacing-1;
    }

    &-item {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      font-size: $font-size-xs;
    }

    &-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
  }

  &__details {
    margin-top: $spacing-5;
    padding-top: $spacing-4;
    border-top: 1px solid $border-color;

    &-header {
      margin-bottom: $spacing-3;

      h4 {
        display: flex;
        align-items: center;
        gap: $spacing-2;
        font-size: $font-size-base;
        font-weight: 600;
        color: $gray-800;
        margin: 0;

        i {
          color: $primary;
        }
      }
    }

    &-body {
      display: flex;
      flex-wrap: wrap;
      gap: $spacing-2;
    }

    &-badge {
      display: inline-flex;
      padding: $spacing-1 $spacing-3;
      border-radius: 20px;
      font-size: $font-size-xs;
      font-weight: 500;
      color: white;
    }

    &-empty {
      display: flex;
      align-items: center;
      gap: $spacing-2;
      color: $gray-500;
      font-size: $font-size-sm;

      i {
        color: $success;
      }
    }
  }
}

// Calendar slide transition
.calendar-slide-enter-active,
.calendar-slide-leave-active {
  transition: all 0.2s ease;
}

.calendar-slide-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.calendar-slide-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

// Tooltip fade transition
.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: opacity 0.15s ease;
}

.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
}
</style>
