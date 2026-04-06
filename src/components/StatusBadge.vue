<template>
  <span class="status-badge" :class="colorClass">
    <span class="dot" v-if="showDot"></span>
    <span class="text">{{ text }}</span>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true,
    validator: (val) => ['success', 'warning', 'danger', 'info', 'primary', 'default'].includes(val)
  },
  text: {
    type: String,
    required: true
  },
  showDot: {
    type: Boolean,
    default: true
  }
})

const colorClass = computed(() => `badge-${props.status}`)
</script>


