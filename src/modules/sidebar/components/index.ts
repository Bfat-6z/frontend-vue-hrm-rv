/**
 * @file index.ts
 * @description Sidebar module exports
 * @author Senior Frontend Engineer
 * @created 2024
 */

export { default as SidebarItem } from './SidebarItem.vue';
export { default as SidebarGroup } from './SidebarGroup.vue';
export { default as SidebarUser } from './SidebarUser.vue';

// Re-export config items
export {
  SIDEBAR_CONFIG,
  ROLE_NAMES,
  COLLAPSE_DURATION,
  isRouteInGroup,
  getActiveGroupId,
  createSidebarConfig,
  type SidebarItem as ISidebarItem
} from '../sidebar.config';
