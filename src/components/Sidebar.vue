<template>
  <aside 
    class="sidebar"
    :class="{ 'expanded': isExpanded }"
  >
    <nav class="sidebar-nav">
      <template v-for="item in filteredMenuItems" :key="item.path">
        <!-- Menu item with submenu -->
        <div v-if="item.subItems">
          <div 
            class="nav-item"
            :class="{ 'active': isActive(item.path) }"
            @click="toggleSubMenu(item)"
            :title="!isExpanded ? item.name : ''"
            style="cursor: pointer;"
          >
            <component :is="item.icon" class="nav-icon" />
            <span v-if="isExpanded" class="nav-label" style="flex: 1;">{{ item.name }}</span>
            <component :is="item.expanded ? ChevronUpIcon : ChevronDownIcon" v-if="isExpanded" class="nav-icon-sm" />
          </div>
          <!-- Submenu items -->
          <div v-if="isExpanded && item.expanded && item.subItems.length > 0" class="sub-menu">
            <router-link
              v-for="sub in item.subItems"
              :key="sub.path"
              :to="sub.path"
              class="sub-item"
              active-class="active"
            >
              {{ sub.name }}
            </router-link>
          </div>
        </div>

        <!-- Regular menu item without submenu -->
        <router-link 
          v-else
          :to="item.path" 
          class="nav-item"
          :class="{ 'active': isActive(item.path) }"
          :title="!isExpanded ? item.name : ''"
        >
          <component :is="item.icon" class="nav-icon" />
          <span v-if="isExpanded" class="nav-label">{{ item.name }}</span>
        </router-link>
      </template>
    </nav>
  </aside>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { 
  HomeIcon, 
  UsersIcon, 
  ClockIcon, 
  DocumentTextIcon, 
  BanknotesIcon, 
  ChatBubbleLeftEllipsisIcon,
  InformationCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Cog6ToothIcon
} from '@heroicons/vue/24/outline'
import { useStore } from 'vuex'

const props = defineProps({
  isExpanded: {
    type: Boolean,
    default: true
  }
})

const route = useRoute()
const store = useStore()

const user = computed(() => store.state.auth.user)
const isAdmin = computed(() => user.value?.role === 'admin')

const menuItems = ref([
  { name: 'Home', path: '/home', icon: HomeIcon, adminOnly: true },
  { name: 'Employees', path: '/employees/list', icon: UsersIcon, adminOnly: true },
  { name: 'Timekeeping', path: '/attendance/department', icon: ClockIcon, adminOnly: true },
  { name: 'Timetable', path: '/timetable', icon: ClockIcon, adminOnly: true },
  { name: 'Salary', path: '/salary', icon: BanknotesIcon, adminOnly: true },
  { 
    name: 'Announcements', 
    path: '/announcements', 
    icon: ChatBubbleLeftEllipsisIcon
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: Cog6ToothIcon,
    expanded: false,
    adminOnly: true,
    subItems: [
      { name: 'Department Settings', path: '/settings/departments' },
      { name: 'Shift Settings', path: '/settings/shifts' },
      { name: 'Salary Settings', path: '/settings/salary' }
    ]
  },
  { 
    name: 'About', 
    path: '/about', 
    icon: InformationCircleIcon
  }
] )

// Filtered menu items based on role
const filteredMenuItems = computed(() => {
  return menuItems.value.filter(item => {
    // 1. If guest (unauthenticated), only show Announcements
    if (!store.getters['auth/isAuthenticated']) {
      return item.path === '/announcements'
    }

    // 2. If logged in but not admin, filter by adminOnly
    if (item.adminOnly && !isAdmin.value) return false
    
    return true
  })
})

const toggleSubMenu = (item) => {
  if (item.subItems) {
    item.expanded = !item.expanded
  }
}

const isActive = (itemPath) => {
  return route.path.startsWith(itemPath)
}
</script>

<style scoped>
.sidebar {
  width: var(--sidebar-width-collapsed);
  height: 100vh;
  background-color: var(--c-sidebar-bg);
  border-right: 1px solid var(--c-border);
  transition: width var(--transition-normal);
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 40;
}

.sidebar.expanded {
  width: var(--sidebar-width-expanded);
}


.sidebar-nav {
  padding: 16px 8px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--c-text-muted);
  transition: all var(--transition-fast);
  white-space: nowrap;
}

.nav-item:hover {
  background-color: var(--c-primary-light);
  color: var(--c-primary);
}

.nav-item.active {
  background-color: var(--c-primary);
  color: var(--c-text-inverse);
}

.nav-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.nav-label {
  margin-left: 12px;
  font-weight: 500;
  font-size: 15px;
  opacity: 1;
  transition: opacity var(--transition-normal);
}

.nav-icon-sm {
  width: 16px;
  height: 16px;
  margin-left: auto;
  color: var(--c-text-muted);
}

.sub-menu {
  display: flex;
  flex-direction: column;
  padding-left: 44px;
  margin-top: 4px;
  margin-bottom: 8px;
  gap: 4px;
}

.sub-item {
  padding: 8px 12px;
  border-radius: 6px;
  color: var(--c-text-muted);
  font-size: 14px;
  text-decoration: none;
  transition: all var(--transition-fast);
}

.sub-item:hover {
  background-color: var(--c-primary-light);
  color: var(--c-primary);
}

.sub-item.active {
  color: var(--c-primary);
  font-weight: 500;
}
</style>
