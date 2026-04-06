<template>
  <component :is="layout">
    <RouterView />
  </component>
</template>

<script setup>
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppLayout from '@/components/AppLayout.vue'

const route = useRoute()

const layout = computed(() => {
  return route.meta.layout === 'blank' ? 'div' : AppLayout
})
</script>

<style>
/* Any additional app styling here */
/* Page transition styles */
</style>
