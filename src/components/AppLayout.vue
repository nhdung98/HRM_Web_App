<template>
  <div class="app-layout">
    <HeaderBar @toggle-sidebar="toggleSidebar" />

    <div class="content-wrapper">
      <div 
        v-if="isMobile && isSidebarOpen" 
        class="sidebar-overlay"
        @click="toggleSidebar"
      ></div>

      <div class="sidebar-wrapper" :class="{ 'mobile-open': isMobile && isSidebarOpen, 'mobile-closed': isMobile && !isSidebarOpen }">
        <Sidebar :is-expanded="!isMobile ? isSidebarOpen : true" />
      </div>

      <main class="main-content">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './Sidebar.vue'
import HeaderBar from './HeaderBar.vue'

const isSidebarOpen = ref(true)
const isMobile = ref(false)
const route = useRoute()

const checkScreenSize = () => {
  isMobile.value = window.innerWidth < 768
  if (isMobile.value) {
    isSidebarOpen.value = false
  } else {
    isSidebarOpen.value = true
  }
}

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

// Close sidebar on mobile when navigating
watch(route, () => {
  if (isMobile.value) {
    isSidebarOpen.value = false
  }
})

onMounted(() => {
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize)
})
</script>

<style scoped>
.app-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background-color: var(--c-content-bg);
}

.content-wrapper {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 24px;
}

.sidebar-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 35;
  backdrop-filter: blur(2px);
}

@media (max-width: 768px) {
  .sidebar-wrapper {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    z-index: 40;
    transition: transform var(--transition-normal);
  }
  
  .sidebar-wrapper.mobile-closed {
    transform: translateX(-100%);
  }
  
  .sidebar-wrapper.mobile-open {
    transform: translateX(0);
  }
  
  .main-content {
    padding: 16px;
  }
}
</style>
