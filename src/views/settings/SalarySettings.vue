<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Salary Settings</h1>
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

          <!-- 2. Search Box -->
          <div class="search-box">
            <input
              type="text"
              placeholder="Search rule name..."
              class="form-input bg-white"
              v-model="searchQuery"
              style="min-width: 250px"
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
      <DataTable :columns="columns" :data="filteredRules">
        <template #cell-index="{ item }">
          <span class="text-muted">{{ filteredRules.indexOf(item) + 1 }}</span>
        </template>

        <template #cell-departmentId="{ item }">
          <span class="font-medium text-slate-700">{{ getDepartmentName(item.departmentId) }}</span>
        </template>

        <template #cell-hourlyWage="{ item }">
          <span class="font-bold text-slate-900">{{ formatCurrency(item.hourlyWage) }}</span>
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
          <h2>{{ isEditing ? 'Edit Salary Rule' : 'Add New Salary Rule' }}</h2>
          <button class="close-btn" @click="showModal = false">&times;</button>
        </div>
        
        <form @submit.prevent="saveRule" class="modal-body">
          <div class="form-group mb-4">
            <label for="ruleName" class="form-label">Salary Rule Name</label>
            <input 
              id="ruleName"
              type="text" 
              class="form-input w-full" 
              v-model="form.name" 
              placeholder="e.g. Bar Hourly Rate"
              required
            />
          </div>

          <div class="form-group mb-4">
            <label for="ruleDept" class="form-label">Department</label>
            <select id="ruleDept" class="form-select w-full" v-model="form.departmentId" required>
              <option value="" disabled>Choose department</option>
              <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                {{ dept.name }}
              </option>
            </select>
          </div>

          <div class="form-group mb-4">
            <label for="ruleWage" class="form-label">Hourly Wage</label>
            <div class="relative flex items-center">
              <input 
                id="ruleWage"
                type="number" 
                class="form-input w-full" 
                v-model.number="form.hourlyWage" 
                placeholder="0.00"
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div class="form-group mb-4" v-if="isEditing">
            <label for="ruleActive" class="flex items-center gap-2 cursor-pointer mt-2">
              <input id="ruleActive" type="checkbox" v-model="form.active" />
              <span class="text-sm font-medium">Active Rule</span>
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-outline bg-white" @click="showModal = false">Cancel</button>
            <button type="submit" class="btn btn-primary">{{ isEditing ? 'Save Changes' : 'Create Rule' }}</button>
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
const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  name: '',
  departmentId: '',
  hourlyWage: 0,
  active: true
})

// Columns
const columns = [
  { key: 'index', label: '#' },
  { key: 'name', label: 'Salary Rule Name' },
  { key: 'departmentId', label: 'Department' },
  { key: 'hourlyWage', label: 'Hourly Wage' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions' }
]

// Data
const departments = computed(() => store.state.settings.departments)
const salarySettings = computed(() => store.state.settings.salarySettings)
const loading = computed(() => store.state.settings.loading)

const filteredRules = computed(() => {
  return salarySettings.value.filter(rule => {
    const matchesSearch = rule.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesDept = deptFilter.value === 'all' || rule.departmentId.toString() === deptFilter.value.toString()
    return matchesSearch && matchesDept
  })
})

onMounted(() => {
  store.dispatch('settings/fetchDepartments')
  store.dispatch('settings/fetchSalarySettings')
})

// Methods
const getDepartmentName = (id) => {
  const dept = departments.value.find(d => d.id.toString() === id.toString())
  return dept ? dept.name : 'Unknown'
}

const resetFilters = () => {
  deptFilter.value = 'all'
  searchQuery.value = ''
}

const formatCurrency = (val) => {
  return new Intl.NumberFormat('en-US').format(val)
}

const openAddModal = () => {
  isEditing.value = false
  form.value = { name: '', departmentId: '', hourlyWage: 0, active: true }
  showModal.value = true
}

const openEditModal = (item) => {
  isEditing.value = true
  editingId.value = item.id
  form.value = { ...item }
  showModal.value = true
}

const saveRule = async () => {
  if (!form.value.name.trim()) return alert('Rule name is required')
  if (!form.value.departmentId) return alert('Department is required')
  if (form.value.hourlyWage <= 0) return alert('Hourly wage must be greater than 0')

  try {
    if (isEditing.value) {
      await store.dispatch('settings/updateSalarySetting', { ...form.value, id: editingId.value })
    } else {
      await store.dispatch('settings/addSalarySetting', form.value)
    }
    showModal.value = false
  } catch (error) {
    alert('Failed to save salary rule')
  }
}

const toggleStatus = (item) => {
  const action = item.active ? 'deactivate' : 'activate'
  if (confirm(`Are you sure you want to ${action} the "${item.name}" rule?`)) {
    store.dispatch('settings/toggleSalaryStatus', item)
  }
}
</script>

<style scoped>
.page-container { padding: 24px; }
.form-label { display: block; font-size: 14px; font-weight: 500; color: #334155; margin-bottom: 6px; }
</style>
