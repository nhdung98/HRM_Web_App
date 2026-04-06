<template>
  <div class="data-table-container card">
    <div class="table-responsive">
      <table class="data-table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.key" :class="col.align ? `align-${col.align}` : 'align-left'">
              {{ col.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, idx) in targetData" :key="row.id || idx">
            <td v-for="col in columns" :key="col.key" :class="col.align ? `align-${col.align}` : 'align-left'">
              <!-- Enable custom cell slots dynamically -->
              <slot :name="`cell-${col.key}`" :item="row" :column="col">
                {{ row[col.key] }}
              </slot>
            </td>
          </tr>
          <tr v-if="targetData.length === 0">
            <td :colspan="columns.length" class="p-0">
              <div class="empty-state-wrapper">
                No data available
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Pagination -->
    <div class="pagination-wrapper" v-if="data.length > 0">
      <div class="pagination-info">
        Showing {{ paginationStart + 1 }} to {{ Math.min(paginationEnd, data.length) }} of {{ data.length }} entries
      </div>
      <div class="pagination-controls">
        <button 
          class="page-btn" 
          :disabled="currentPage === 1"
          @click="currentPage--"
        >Previous</button>
        
        <button 
          v-for="p in totalPages" 
          :key="p"
          :class="['page-btn', { 'active': currentPage === p }]"
          @click="currentPage = p"
        >{{ p }}</button>
        
        <button 
          class="page-btn" 
          :disabled="currentPage === totalPages"
          @click="currentPage++"
        >Next</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  columns: {
    type: Array,
    required: true
  },
  data: {
    type: Array,
    required: true
  },
  itemsPerPage: {
    type: Number,
    default: 10
  }
})

const currentPage = ref(1)

// Reset to page 1 if data totally changes
watch(() => props.data.length, () => {
  currentPage.value = 1
})

const totalPages = computed(() => Math.ceil(props.data.length / props.itemsPerPage) || 1)

const paginationStart = computed(() => (currentPage.value - 1) * props.itemsPerPage)
const paginationEnd = computed(() => paginationStart.value + props.itemsPerPage)

const targetData = computed(() => {
  return props.data.slice(paginationStart.value, paginationEnd.value)
})
</script>


