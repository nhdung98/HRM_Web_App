<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Department Settings</h1>
    </div>

    <!-- Top Toolbar Filters -->
    <div class="toolbar-wrapper">
      <div class="toolbar-content">
        <div class="filters-wrapper">
          <!-- 1. Status Filter -->
          <select class="form-select bg-white" v-model="statusFilter">
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <!-- 2. Search Box -->
          <div class="search-box">
            <input
              type="text"
              placeholder="Search department name..."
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
      <DataTable :columns="columns" :data="filteredDepartments">
        <template #cell-index="{ item }">
          <span class="text-muted">{{ filteredDepartments.indexOf(item) + 1 }}</span>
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
          <h2>{{ isEditing ? 'Edit Department' : 'Add New Department' }}</h2>
          <button class="close-btn" @click="showModal = false">&times;</button>
        </div>
        
        <form @submit.prevent="saveDepartment" class="modal-body">
          <div class="form-group mb-4">
            <label for="deptName" class="form-label">Department Name</label>
            <input 
              id="deptName"
              type="text" 
              class="form-input w-full" 
              v-model="form.name" 
              placeholder="e.g. Finance"
              required
            />
          </div>
          <div class="form-group mb-4">
            <label for="deptDesc" class="form-label">Description</label>
            <textarea 
              id="deptDesc"
              class="form-input w-full h-24" 
              v-model="form.description"
              placeholder="Describe the department's responsibilities..."
            ></textarea>
          </div>
          <div class="form-group mb-4" v-if="isEditing">
            <label for="deptActive" class="flex items-center gap-2 cursor-pointer mt-2">
              <input id="deptActive" type="checkbox" v-model="form.active" />
              <span class="text-sm font-medium">Active Department</span>
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-outline bg-white" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Save Changes' : 'Create Department' }}</button>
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
  ArrowPathIcon
} from '@heroicons/vue/24/outline'
import DataTable from '@/components/DataTable.vue'

const store = useStore()

// State
const searchQuery = ref('')
const statusFilter = ref('all')
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  description: '',
  active: true
})

// Columns
const columns = [
  { key: 'index', label: '#' },
  { key: 'name', label: 'Department Name' },
  { key: 'description', label: 'Description' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
]

// Data
const departments = computed(() => store.state.settings.departments)
const loading = computed(() => store.state.settings.loading)

const filteredDepartments = computed(() => {
  return departments.value.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesStatus = statusFilter.value === 'all' || 
                         (statusFilter.value === 'active' && d.active) ||
                         (statusFilter.value === 'inactive' && !d.active)
    return matchesSearch && matchesStatus
  })
})

onMounted(() => {
  store.dispatch('settings/fetchDepartments')
})

const resetFilters = () => {
  statusFilter.value = 'all'
  searchQuery.value = ''
}

// Methods
const openAddModal = () => {
  isEditing.value = false
  form.value = { name: '', description: '', active: true }
  showModal.value = true
}

const openEditModal = (item) => {
  isEditing.value = true
  editingId.value = item.id
  form.value = { ...item }
  showModal.value = true
}

const saveDepartment = async () => {
  if (!form.value.name.trim()) return alert('Department name is required')

  try {
    if (isEditing.value) {
      await store.dispatch('settings/updateDepartment', { ...form.value, id: editingId.value })
    } else {
      await store.dispatch('settings/addDepartment', form.value)
    }
    showModal.value = false
  } catch (error) {
    alert('Failed to save department')
  }
}

const toggleStatus = (item) => {
  const action = item.active ? 'deactivate' : 'activate'
  if (confirm(`Are you sure you want to ${action} the "${item.name}" department?`)) {
    store.dispatch('settings/toggleDepartmentStatus', item)
  }
}
</script>

<style scoped>
.page-container { padding: 24px; }
.form-label { display: block; font-size: 14px; font-weight: 500; color: #334155; margin-bottom: 6px; }
.h-24 { height: 96px; }
</style>
