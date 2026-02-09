<template>
  <div class="attendance-calendar">
    <div class="calendar-header">
      <span>Chọn ngày</span>
    </div>

    <div class="calendar-nav">
      <button class="nav-btn" @click="previousMonth">
        <i class="bi bi-chevron-left"></i>
      </button>
      <div class="month-year">
        {{ monthYearText }}
      </div>
      <button class="nav-btn" @click="nextMonth">
        <i class="bi bi-chevron-right"></i>
      </button>
    </div>

    <div class="calendar-grid">
      <div v-for="day in weekDays" :key="day" class="week-day">
        {{ day }}
      </div>
      <div
        v-for="date in calendarDates"
        :key="date.key"
        class="calendar-date"
        :class="{
          'other-month': !date.isCurrentMonth,
          'today': date.isToday,
          'selected': date.isSelected,
          'has-attendance': date.hasAttendance
        }"
        @click="selectDate(date)"
      >
        {{ date.day }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface CalendarDate {
  day: number;
  date: Date;
  key: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  hasAttendance: boolean;
}

const selectedDate = ref(new Date());
const currentMonth = ref(new Date().getMonth());
const currentYear = ref(new Date().getFullYear());

const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const monthYearText = computed(() => {
  const date = new Date(currentYear.value, currentMonth.value);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
});

const calendarDates = computed((): CalendarDate[] => {
  const dates: CalendarDate[] = [];
  const firstDay = new Date(currentYear.value, currentMonth.value, 1);
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0);
  const prevLastDay = new Date(currentYear.value, currentMonth.value, 0);
  
  const firstDayOfWeek = firstDay.getDay();
  const lastDateOfMonth = lastDay.getDate();
  const prevLastDateOfMonth = prevLastDay.getDate();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Previous month dates
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const day = prevLastDateOfMonth - i;
    const date = new Date(currentYear.value, currentMonth.value - 1, day);
    dates.push({
      day,
      date,
      key: `prev-${day}`,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false,
      hasAttendance: false
    });
  }

  // Current month dates
  for (let day = 1; day <= lastDateOfMonth; day++) {
    const date = new Date(currentYear.value, currentMonth.value, day);
    date.setHours(0, 0, 0, 0);
    
    dates.push({
      day,
      date,
      key: `current-${day}`,
      isCurrentMonth: true,
      isToday: date.getTime() === today.getTime(),
      isSelected: 
        date.getDate() === selectedDate.value.getDate() &&
        date.getMonth() === selectedDate.value.getMonth() &&
        date.getFullYear() === selectedDate.value.getFullYear(),
      hasAttendance: Math.random() > 0.3 // Mock data
    });
  }

  // Next month dates
  const remainingDays = 42 - dates.length;
  for (let day = 1; day <= remainingDays; day++) {
    const date = new Date(currentYear.value, currentMonth.value + 1, day);
    dates.push({
      day,
      date,
      key: `next-${day}`,
      isCurrentMonth: false,
      isToday: false,
      isSelected: false,
      hasAttendance: false
    });
  }

  return dates;
});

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

function selectDate(date: CalendarDate) {
  if (!date.isCurrentMonth) return;
  selectedDate.value = date.date;
}
</script>

<style scoped lang="scss">
.attendance-calendar {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  margin-top: 20px;
}

.calendar-header {
  font-size: 15px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 20px;
}

.calendar-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f3f4f6;
}

.nav-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 8px;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #f9fafb;
    border-color: #d1d5db;
    color: #111827;
  }

  i {
    font-size: 14px;
  }
}

.month-year {
  font-size: 14px;
  font-weight: 600;
  color: #111827;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
}

.week-day {
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  padding: 10px 0;
}

.calendar-date {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #374151;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;
  font-weight: 500;

  &:hover {
    background: #f3f4f6;
  }

  &.other-month {
    color: #d1d5db;
    pointer-events: none;
  }

  &.today {
    background: #dbeafe;
    color: #2563eb;
    font-weight: 600;
  }

  &.selected {
    background: #3b82f6;
    color: #fff;
    font-weight: 600;

    &:hover {
      background: #2563eb;
    }
  }

  &.has-attendance::after {
    content: '';
    position: absolute;
    bottom: 4px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #10b981;
  }

  &.selected.has-attendance::after {
    background: #fff;
  }
}
</style>
