<template>
  <div class="sidebar-group">
    <!-- Parent Item -->
    <SidebarItem
      :item="group"
      :is-active="isActiveGroup"
      :is-expanded="isExpanded"
      :is-child="false"
      @toggle="toggleExpand"
    />

    <!-- Children (with smooth expand/collapse) -->
    <Transition name="expand">
      <div
        v-show="isExpanded || isActiveChild"
        class="sidebar-group__children"
      >
        <SidebarItem
          v-for="child in group.children"
          :key="child.id"
          :item="child"
          :is-active="isActiveRoute(child.route)"
          :is-child="true"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import SidebarItem from './SidebarItem.vue';
import type { SidebarItem as SidebarItemType } from '../sidebar.config';

interface Props {
  group: SidebarItemType;
  defaultExpanded?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  defaultExpanded: false,
});

const emit = defineEmits<{
  (e: 'expand', groupId: string): void;
  (e: 'collapse', groupId: string): void;
}>();

const route = useRoute();
const isExpanded = ref(props.defaultExpanded);

// Check if any child route is active
const isActiveChild = computed(() => {
  if (!props.group.children) return false;
  return props.group.children.some(child => child.route && route.path === child.route);
});

// Check if this group is the active group (parent is active)
const isActiveGroup = computed(() => {
  if (props.group.route) {
    return route.path === props.group.route;
  }
  return false;
});

// Auto-expand when a child is active
watch(
  () => route.path,
  (newPath) => {
    if (props.group.children) {
      const hasActiveChild = props.group.children.some(
        child => child.route && newPath.startsWith(child.route)
      );
      if (hasActiveChild && !isExpanded.value) {
        isExpanded.value = true;
      }
    }
  },
  { immediate: true }
);

function toggleExpand() {
  isExpanded.value = !isExpanded.value;
  if (isExpanded.value) {
    emit('expand', props.group.id);
  } else {
    emit('collapse', props.group.id);
  }
}

function isActiveRoute(routePath?: string): boolean {
  if (!routePath) return false;
  return route.path === routePath;
}
</script>

<style scoped lang="scss">
@import '@/assets/styles/mixins';

.sidebar-group {
  margin-bottom: 4px;

  &__children {
    overflow: hidden;
    padding-left: 12px;
  }
}

// Expand/collapse transitions
.expand-enter-active {
  transition: all 0.25s ease-out;
}

.expand-leave-active {
  transition: all 0.2s ease-in;
}

.expand-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.expand-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  transform: translateY(0);
}
</style>
