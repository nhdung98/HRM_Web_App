<template>
  <div class="summary-card card">
    <div class="card-content">
      <div class="text-content">
        <h3 class="title">{{ title }}</h3>
        <p class="value">{{ value }}</p>
      </div>
      <div class="icon-wrapper" :class="colorClass">
        <component :is="icon" class="icon" v-if="icon" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  icon: {
    type: [Object, Function],
    default: null
  },
  color: {
    type: String,
    default: 'primary',
    validator: (val) => ['primary', 'success', 'warning', 'danger'].includes(val)
  }
})

const colorClass = computed(() => `bg-${props.color}-light text-${props.color}`)
</script>

<style scoped>
.summary-card {
  padding: 24px;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.card-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.text-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.title {
  font-size: 14px;
  font-weight: 600;
  color: var(--c-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.value {
  font-size: 28px;
  font-weight: 700;
  color: var(--c-text-main);
  line-height: 1.2;
}

.icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
}

.icon {
  width: 24px;
  height: 24px;
}


</style>
