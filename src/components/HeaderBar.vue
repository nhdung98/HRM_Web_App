<template>
  <header class="header">
    <div class="header-left">
      <div class="header-logo">
        <div class="brand-title">WorkforceHub</div>
      </div>
      <button class="toggle-btn" @click="$emit('toggle-sidebar')" title="Toggle Sidebar">
        <Bars3BottomLeftIcon class="icon" />
      </button>
      <h1 class="page-title">{{ pageTitle }}</h1>
    </div>

    <div class="header-right">
      <template v-if="isAuthenticated">
        <div class="notifications-container">
          <button class="icon-btn" @click="toggleNotifications" title="Notifications">
            <BellIcon class="icon" />
            <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
          </button>

          <!-- Dropdown -->
          <div v-if="showNotifications" class="notifications-dropdown card">
            <div class="dropdown-header">
              <h3>Notifications</h3>
            </div>
            <div class="dropdown-body">
              <p v-if="recentNotifications.length === 0" class="empty-msg">No notifications</p>
              <div 
                v-for="n in recentNotifications" 
                :key="n.id" 
                class="notification-item"
                :class="{ 'unread': !n.read }"
                @click="handleNotificationClick(n)"
              >
                <div class="n-icon">
                  <UserPlusIcon v-if="n.type === 'employee_onboarding'" class="icon-sm text-primary" />
                  <BellIcon v-else class="icon-sm text-muted" />
                </div>
                <div class="n-content">
                  <p class="n-message">{{ n.message }}</p>
                  <span class="n-date">{{ formatRelativeTime(n.createdAt) }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="user-profile">
          <img class="avatar" :src="userAvatar" :alt="currentUser?.name || 'User'" />
          <div class="user-info">
            <span class="user-name">{{ currentUser?.name || 'User' }}</span>
            <span class="user-role">{{ currentUser?.role || 'Member' }}</span>
          </div>
        </div>

        <button class="btn logout-btn" @click="handleLogout">
          <ArrowRightOnRectangleIcon class="icon-sm" />
          <span>Logout</span>
        </button>
      </template>
      
      <template v-else>
        <router-link to="/login" class="btn btn-outline btn-sm text-white border-white">Sign In</router-link>
        <router-link to="/register" class="btn btn-primary btn-sm">Register</router-link>
      </template>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStore } from 'vuex'
import { Bars3BottomLeftIcon, BellIcon, ArrowRightOnRectangleIcon, UserPlusIcon } from '@heroicons/vue/24/outline'

defineEmits(['toggle-sidebar'])

const route = useRoute()
const router = useRouter()
const store = useStore()

const pageTitle = computed(() => {
  return route.meta.title || 'Workforcehub Dashboard'
})

const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
const currentUser = computed(() => store.getters['auth/currentUser'])
const isAdmin = computed(() => store.getters['auth/isAdmin'])
const userAvatar = computed(() => `https://i.pravatar.cc/150?u=${currentUser.value?.id || 'default'}`)

// Notifications Logic
const showNotifications = ref(false)
const unreadCount = computed(() => store.getters['notifications/unreadCount'])
const recentNotifications = computed(() => store.getters['notifications/recentNotifications'])

const toggleNotifications = (e) => {
  e.stopPropagation()
  showNotifications.value = !showNotifications.value
}

const closeNotifications = () => {
  showNotifications.value = false
}

const handleNotificationClick = (n) => {
  if (n.type === 'employee_onboarding') {
    router.push({ 
      name: 'employees-list', 
      query: { 
        onboardingUserId: n.userId,
        notificationId: n.id
      } 
    })
  }
  closeNotifications()
}

const formatRelativeTime = (iso) => {
  const d = new Date(iso)
  const now = new Date()
  const diff = now - d
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return d.toLocaleDateString()
}

onMounted(() => {
  if (isAdmin.value) {
    store.dispatch('notifications/fetchNotifications')
  }
  window.addEventListener('click', closeNotifications)
})

onUnmounted(() => {
  window.removeEventListener('click', closeNotifications)
})

const handleLogout = () => {
  store.dispatch('auth/logout')
  router.push('/login')
}
</script>

<style scoped>
.header {
  height: var(--header-height);
  background-color: var(--c-header-bg);
  color: var(--c-text-inverse);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: var(--shadow-sm);
  z-index: 30;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-logo {
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: var(--sidebar-width-expanded, 240px); /* Match sidebar width */
  margin-left: -24px; /* offset the header padding */
  padding-left: 24px;
}

.brand-title {
  font-size: 24px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.5px;
}

.brand-subtitle {
  font-size: 10px;
  opacity: 0.8;
  margin-top: 2px;
  line-height: 1;
}
.toggle-btn {
  background: transparent;
  border: none;
  color: var(--c-text-inverse);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 6px;
  transition: background-color var(--transition-fast);
}

.toggle-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}

.icon-btn {
  background: transparent;
  border: none;
  color: var(--c-text-inverse);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 50%;
  transition: background-color var(--transition-fast);
}

.icon-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.icon {
  width: 24px;
  height: 24px;
}

.badge {
  position: absolute;
  top: 4px;
  right: 6px;
  background-color: var(--c-danger);
  color: white;
  font-size: 10px;
  font-weight: 700;
  border-radius: 10px;
  padding: 2px 5px;
  line-height: 1;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background-color var(--transition-fast);
}

.user-profile:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255,255,255,0.2);
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
}

.user-role {
  font-size: 12px;
  color: var(--c-text-muted);
  opacity: 0.8;
}

@media (max-width: 768px) {
  .header {
    padding: 0 16px;
  }
  .user-info {
    display: none;
  }
}

/* Notifications Dropdown */
.notifications-container {
  position: relative;
}

.notifications-dropdown {
  position: absolute;
  top: calc(100% + 12px);
  right: -80px;
  width: 320px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1);
  overflow: hidden;
  z-index: 100;
  color: var(--c-text-main);
  border: 1px solid var(--c-border);
}

.dropdown-header {
  padding: 16px;
  border-bottom: 1px solid var(--c-border);
  background: #f8fafc;
}

.dropdown-header h3 {
  font-size: 14px;
  font-weight: 700;
  margin: 0;
  color: var(--c-text-main);
}

.dropdown-body {
  max-height: 400px;
  overflow-y: auto;
}

.empty-msg {
  padding: 32px 16px;
  text-align: center;
  color: var(--c-text-muted);
  font-size: 14px;
}

.notification-item {
  display: flex;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--c-border);
  cursor: pointer;
  transition: background 0.2s;
}

.notification-item:last-child {
  border-bottom: none;
}

.notification-item:hover {
  background: #f1f5f9;
}

.notification-item.unread {
  background: #f0f9ff;
}

.n-icon {
  flex-shrink: 0;
  padding-top: 2px;
}

.icon-sm {
  width: 18px;
  height: 18px;
}

.n-content {
  flex: 1;
}

.n-message {
  font-size: 13px;
  line-height: 1.4;
  margin: 0 0 4px 0;
  font-weight: 500;
}

.n-date {
  font-size: 11px;
  color: var(--c-text-muted);
}
</style>
