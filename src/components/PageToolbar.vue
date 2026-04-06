<template>
  <div class="page-toolbar card">
    <div class="toolbar-left">
      <div v-if="showSearch" class="search-box">
        <MagnifyingGlassIcon class="search-icon" />
        <input 
          type="text" 
          :placeholder="searchPlaceholder" 
          class="search-input"
          v-model="searchQuery"
          @input="$emit('update:search', searchQuery)"
        />
      </div>

      <slot name="filters"></slot>
    </div>

    <div class="toolbar-right">
      <slot name="actions"></slot>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'

defineProps({
  showSearch: {
    type: Boolean,
    default: true
  },
  searchPlaceholder: {
    type: String,
    default: 'Search...'
  }
})

defineEmits(['update:search'])
const searchQuery = ref('')
</script>

<style scoped>
.page-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  flex: 1;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}



@media (max-width: 640px) {
  .page-toolbar {
    flex-direction: column;
    align-items: stretch;
  }
  .toolbar-right {
    justify-content: flex-end;
  }
}
</style>
