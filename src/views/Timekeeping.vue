<template>
  <div class="attendance-page">
    <div class="toolbar-wrapper">
      <div class="toolbar-content">
        <div class="filters-wrapper">
          <input type="date" class="form-input bg-white w-40" v-model="filterDate" />
          <select class="form-select bg-white" v-model="selectedDepartmentId">
            <option :value="null">All Departments</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
          </select>
          <div class="search-box">
            <MagnifyingGlassIcon class="search-icon w-5 text-gray shadow-none" />
            <input type="text" placeholder="Search employee..." class="form-input pl-9 bg-white" v-model="searchQuery" />
          </div>
          <button class="btn btn-primary" @click="fetchData">Filter</button>
          
          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" />
          </button>
        </div>
      </div>
    </div>

    <DataTable :columns="columns" :data="attendanceRecords">
      <template #cell-status="{ item }">
        <StatusBadge 
          :status="getStatusClass(item.status)" 
          :text="item.status" 
        />
      </template>
    </DataTable>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { MagnifyingGlassIcon, ArrowPathIcon } from '@heroicons/vue/24/outline'
import DataTable from '@/components/DataTable.vue'
import StatusBadge from '@/components/StatusBadge.vue'

const filterDate = ref(new Date().toISOString().split('T')[0])
const selectedDepartmentId = ref(null)
const searchQuery = ref('')

const departments = ref([
  { id: 1, name: 'Service' },
  { id: 2, name: 'Bar' },
  { id: 3, name: 'Kitchen' }
])

const fetchData = () => {
  // logic to fetch
}

const resetFilters = () => {
  filterDate.value = new Date().toISOString().split('T')[0]
  selectedDepartmentId.value = null
  searchQuery.value = ''
  fetchData()
}

const columns = [
  { key: 'employee', label: 'Employee' },
  { key: 'department', label: 'Department' },
  { key: 'checkIn', label: 'Check In' },
  { key: 'checkOut', label: 'Check Out' },
  { key: 'workHours', label: 'Work Hours' },
  { key: 'status', label: 'Status' }
]

const attendanceRecords = [
  { id: 1, employee: 'Alice Smith', department: 'Engineering', checkIn: '08:55 AM', checkOut: '05:05 PM', workHours: '8h 10m', status: 'On Time' },
  { id: 2, employee: 'Bob Jones', department: 'Sales', checkIn: '09:15 AM', checkOut: '05:30 PM', workHours: '8h 15m', status: 'Late' },
  { id: 3, employee: 'Charlie Brown', department: 'Marketing', checkIn: '--:--', checkOut: '--:--', workHours: '0h 0m', status: 'Absent' },
  { id: 4, employee: 'Diana Prince', department: 'HR & Admin', checkIn: '08:50 AM', checkOut: '05:00 PM', workHours: '8h 10m', status: 'On Time' },
]

const getStatusClass = (status) => {
  if (status === 'On Time') return 'success'
  if (status === 'Late') return 'warning'
  if (status === 'Absent') return 'danger'
  return 'default'
}
</script>


<style scoped>
.toolbar-wrapper {
  margin-bottom: 24px;
}

.toolbar-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}

.filters-container {
  position: relative;
  min-height: 42px;
}

.filters-dropdown-box {
  display: flex;
  flex-direction: column;
  transition: all var(--transition-fast);
}

.filters-row-1 {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: nowrap;
}

.bg-white { background-color: white !important; }

.form-select, .form-input {
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 14px;
  color: #334155;
  outline: none;
  background-color: white;
  transition: all var(--transition-fast);
}

.form-select:focus, .form-input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.2);
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
}

.search-icon {
  position: absolute;
  left: 10px;
  width: 18px;
  color: #94a3b8;
}

.pl-9 { padding-left: 36px; }
.w-5 { width: 20px; }
.w-40 { width: 160px; }
</style>
