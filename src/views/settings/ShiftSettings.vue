<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Shift Settings</h1>
    </div>

    <!-- Top Toolbar Filters -->
    <div class="toolbar-wrapper">
      <div class="toolbar-content">
        <div class="filters-wrapper">
          <!-- 1. Department Filter -->
          <select class="form-select bg-white" v-model="deptFilter">
            <option value="all">All Departments</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">
              {{ dept.name }}
            </option>
          </select>

          <!-- 2. Status Filter -->
          <select class="form-select bg-white" v-model="statusFilter">
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <!-- 3. Search Box -->
          <div class="search-box">
            <input
              type="text"
              placeholder="Search shift name..."
              class="form-input bg-white"
              v-model="searchQuery"
            />
          </div>

          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" />
          </button>
        </div>

        <!-- Primary Add New Action -->
        <div class="actions-group ml-auto" style="z-index: 10;">
          <button class="btn btn-primary" style="height: 42px;" @click="openAddModal">
            <PlusIcon class="btn-icon" />
            Add New
          </button>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="mt-6">
      <DataTable :columns="columns" :data="filteredShifts">
        <template #cell-index="{ item }">
          <span class="text-muted">{{ filteredShifts.indexOf(item) + 1 }}</span>
        </template>

        <template #cell-departmentId="{ item }">
          {{ getDepartmentName(item.departmentId) }}
        </template>

        <template #cell-shiftTime="{ item }">
          {{ item.startTime }} - {{ item.endTime }}
        </template>

        <template #cell-status="{ item }">
          <span :class="['status-badge', item.active ? 'active' : 'inactive']">
            {{ item.active ? 'Active' : 'Inactive' }}
          </span>
        </template>

        <template #cell-actions="{ item }">
          <div class="action-buttons-cell">
            <button class="icon-btn-outline" title="Edit" @click="openEditModal(item)">
              <PencilIcon class="icon-sm" />
            </button>
            <button 
              class="icon-btn-outline" 
              :title="item.active ? 'Deactivate' : 'Activate'"
              @click="toggleStatus(item)"
            >
              <PowerIcon :class="['icon-sm', item.active ? 'text-red' : 'text-green']" />
            </button>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Add/Edit Modal (Slide-over approach) -->
    <div v-if="showModal" class="modal-overlay" @click="showModal = false">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit Shift' : 'Add New Shift' }}</h2>
          <button class="close-btn" @click="showModal = false">&times;</button>
        </div>
        
        <form @submit.prevent="saveShift" class="modal-body">
          <div class="form-group">
            <label class="form-label">Shift Name</label>
            <input 
              type="text" 
              class="form-control" 
              v-model="form.name" 
              placeholder="e.g. Morning Shift"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label">Department</label>
            <select class="form-select bg-white w-full" v-model="form.departmentId" required>
              <option value="" disabled>Select Department</option>
              <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                {{ dept.name }}
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-x-4">
            <div class="form-group">
              <label class="form-label">Start Time</label>
              <input type="time" class="form-control" v-model="form.startTime" required />
            </div>
            <div class="form-group">
              <label class="form-label">End Time</label>
              <input type="time" class="form-control" v-model="form.endTime" required />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-x-4">
            <div class="form-group">
              <label class="form-label">Late Tolerance (min)</label>
              <input type="number" class="form-control" v-model.number="form.allowedLateMinutes" required />
            </div>
            <div class="form-group">
              <label class="form-label">Early Leave (min)</label>
              <input type="number" class="form-control" v-model.number="form.allowedEarlyLeaveMinutes" required />
            </div>
          </div>

          <div class="form-group" v-if="isEditing">
            <label class="flex items-center gap-2 cursor-pointer mt-2">
              <input type="checkbox" v-model="form.active" />
              <span class="text-sm font-medium">Active Shift</span>
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-outline bg-white" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Save Changes' : 'Create Shift' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { 
  PlusIcon, 
  PencilIcon,
  PowerIcon,
  ChevronDownIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'
import DataTable from '@/components/DataTable.vue'

const store = useStore()

// State
const searchQuery = ref('')
const deptFilter = ref('all')
const statusFilter = ref('all')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  departmentId: '',
  startTime: '08:00',
  endTime: '17:00',
  allowedLateMinutes: 15,
  allowedEarlyLeaveMinutes: 15,
  active: true
})

// Columns
const columns = [
  { key: 'index', label: '#' },
  { key: 'name', label: 'Shift Name' },
  { key: 'departmentId', label: 'Applied Department' },
  { key: 'shiftTime', label: 'Shift Time' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
]

// Data
const shifts = computed(() => store.state.settings.shiftSettings)
const departments = computed(() => store.state.settings.departments)
const loading = computed(() => store.state.settings.loading)

const filteredShifts = computed(() => {
  return shifts.value.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesDept = deptFilter.value === 'all' || s.departmentId.toString() === deptFilter.value.toString()
    const matchesStatus = statusFilter.value === 'all' || 
                         (statusFilter.value === 'active' && s.active) ||
                         (statusFilter.value === 'inactive' && !s.active)
    return matchesSearch && matchesDept && matchesStatus
  })
})

const getDepartmentName = (id) => {
  const dept = departments.value.find(d => d.id.toString() === id.toString())
  return dept ? dept.name : 'Unknown'
}

const resetFilters = () => {
  deptFilter.value = 'all'
  statusFilter.value = 'all'
  searchQuery.value = ''
}

onMounted(() => {
  store.dispatch('settings/fetchDepartments')
  store.dispatch('settings/fetchShifts')
})

// Methods
const openAddModal = () => {
  isEditing.value = false
  form.value = { 
    name: '', 
    departmentId: departments.value[0]?.id || '', 
    startTime: '08:00', 
    endTime: '17:00',
    allowedLateMinutes: 15,
    allowedEarlyLeaveMinutes: 15,
    active: true 
  }
  showModal.value = true
}

const openEditModal = (item) => {
  isEditing.value = true
  editingId.value = item.id
  form.value = { ...item }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
}

const saveShift = async () => {
  if (!form.value.name.trim()) return alert('Shift name is required')
  if (!form.value.departmentId) return alert('Department is required')

  try {
    if (isEditing.value) {
      await store.dispatch('settings/updateShift', { ...form.value, id: editingId.value })
    } else {
      await store.dispatch('settings/addShift', form.value)
    }
    showModal.value = false
  } catch (error) {
    alert('Failed to save shift')
  }
}

const toggleStatus = (item) => {
  const action = item.active ? 'deactivate' : 'activate'
  if (confirm(`Are you sure you want to ${action} the "${item.name}" shift?`)) {
    store.dispatch('settings/toggleShiftStatus', item)
  }
}
</script>

<style scoped>
.page-container { padding: 24px; }
.form-label { display: block; font-size: 14px; font-weight: 500; color: #334155; margin-bottom: 6px; }
</style>
