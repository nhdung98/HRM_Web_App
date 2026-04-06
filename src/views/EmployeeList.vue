<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Employee List</h1>
    </div>

    <!-- Top Toolbar Filters -->
    <div class="toolbar-wrapper">
      <div class="toolbar-content">
        <div class="filters-wrapper">
          <!-- 1. Employment State -->
          <select v-model="localFilters.status" class="form-select bg-white">
            <option value="active">Active</option>
            <option value="terminated">Terminated</option>
          </select>

          <!-- 2. Employment Type -->
          <select v-model="localFilters.employmentType" class="form-select bg-white">
            <option value="">All Employment Status</option>
            <option value="probation">Probation</option>
            <option value="permanent">Permanent</option>
          </select>
          
          <!-- 3. Department -->
          <select v-model="localFilters.departmentId" class="form-select bg-white">
            <option value="" disabled hidden>Choose department</option>
            <option value="all">All department</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">
              {{ dept.name }}
            </option>
          </select>

          <!-- 4. Search input -->
          <div class="search-box">
            <input 
              v-model="localFilters.search" 
              type="text" 
              placeholder="Search employee" 
              class="form-input bg-white" 
            />
          </div>

          <!-- 4. Filter Button -->
          <button class="btn btn-primary" @click="applyFilters">
            Filter
          </button>

          <!-- 5. Reset Button -->
          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" />
          </button>
        </div>

        <!-- Primary Add New button -->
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
      <DataTable :columns="columns" :data="employees" :itemsPerPage="10">
        <template #cell-index="{ item }">
          <span class="text-muted">{{ employees.indexOf(item) + 1 }}</span>
        </template>
        
        <template #cell-employee="{ item }">
          <div class="user-profile-cell">
            <div class="avatar-initials" :class="{ 'terminated-opacity': item.status === 'terminated' }">
              {{ getInitials(item.name) }}
            </div>
            <div class="user-details" :class="{ 'terminated-text': item.status === 'terminated' }">
                <div class="stacked-cell">
                  <span class="text-main">{{ item.name }}</span>
                  <span class="text-muted-sm">{{ item.email }}</span>
                </div>
            </div>
          </div>
        </template>

        <template #cell-departmentId="{ item }">
          <span class="font-medium text-slate-700">{{ getDepartmentName(item.departmentId) }}</span>
        </template>
        
        <template #cell-actions="{ item }">
          <div class="action-buttons-cell">
            <button class="icon-btn-outline" title="View / Edit Details" @click="openEditModal(item)">
              <PencilIcon class="icon-sm" />
            </button>
            <button 
              class="icon-btn-outline" 
              title="Terminate contract" 
              @click="handleTerminate(item.id)" 
              v-if="item.status !== 'terminated'"
            >
              <NoSymbolIcon class="icon-sm text-rose-500" />
            </button>
            <button class="icon-btn-outline" title="Delete record" @click="handleDelete(item.id)">
              <TrashIcon class="icon-sm text-rose-500" />
            </button>
          </div>
        </template>
      </DataTable>
    </div>

    <!-- Add/Edit Modal -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-container" @click.stop>
        <div class="modal-header">
          <h2>{{ isEditing ? 'Edit Employee' : (onboardingUserId ? 'Approve New Employee' : 'Add New Employee') }}</h2>
          <button class="close-btn" @click="closeModal">&times;</button>
        </div>
        
        <form @submit.prevent="handleSave" class="modal-body">
          <div class="form-group mb-4">
            <label for="empName" class="form-label">Name</label>
            <input 
              id="empName" 
              v-model="formData.name" 
              type="text" 
              class="form-input w-full" 
              :class="{ 'is-invalid': errors.name }"
              required 
              placeholder="John Doe" 
            />
            <span v-if="errors.name" class="invalid-feedback">{{ errors.name }}</span>
          </div>
          
          <div class="form-group mb-4">
            <label for="empID" class="form-label">Employee ID</label>
            <input 
              id="empID" 
              v-model="formData.employeeId" 
              type="text" 
              class="form-input w-full" 
              :class="{ 'is-invalid': errors.employeeId }"
              required 
              placeholder="EMP-001" 
            />
            <span v-if="errors.employeeId" class="invalid-feedback">{{ errors.employeeId }}</span>
          </div>
          
          <div class="form-group mb-4">
            <label for="empEmail" class="form-label">Email</label>
            <input 
              id="empEmail" 
              v-model="formData.email" 
              type="email" 
              class="form-input w-full" 
              :class="{ 'is-invalid': errors.email }"
              required 
              placeholder="john@company.com" 
            />
            <span v-if="errors.email" class="invalid-feedback">{{ errors.email }}</span>
          </div>
          
          <div class="form-group mb-4">
            <label for="empPhone" class="form-label">Phone Number</label>
            <input 
              id="empPhone" 
              v-model="formData.phone" 
              type="tel" 
              class="form-input w-full" 
              :class="{ 'is-invalid': errors.phone }"
              required 
              placeholder="0812345678" 
            />
            <span v-if="errors.phone" class="invalid-feedback">{{ errors.phone }}</span>
          </div>

          <div class="form-row grid grid-cols-2 gap-4">
            <div class="form-group">
              <label for="empType" class="form-label">Employment Type</label>
              <select id="empType" v-model="formData.employmentType" class="form-select w-full">
                <option value="probation">Probation</option>
                <option value="permanent">Permanent</option>
              </select>
            </div>
            <div class="form-group">
              <label for="empDept" class="form-label">Department</label>
              <select 
                id="empDept" 
                v-model="formData.departmentId" 
                class="form-select w-full" 
                :class="{ 'is-invalid': errors.departmentId }"
                required
              >
                <option value="" disabled hidden>Choose department</option>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                  {{ dept.name }}
                </option>
              </select>
              <span v-if="errors.departmentId" class="invalid-feedback">{{ errors.departmentId }}</span>
            </div>
          </div>

          <div class="modal-footer">
            <button v-if="onboardingUserId" type="button" class="btn btn-danger mr-auto" @click="handleReject" :disabled="loading">Reject</button>
            <button type="button" class="btn btn-outline bg-white" @click="closeModal">Cancel</button>
            <button type="submit" class="btn btn-primary" :disabled="loading">
              <span v-if="loading">Saving...</span>
              <span v-else>{{ isEditing ? 'Save Changes' : (onboardingUserId ? 'Approve & Create' : 'Create Employee') }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="employeeToDelete" class="modal-overlay" @click="employeeToDelete = null">
      <div class="modal-container delete-confirm-modal" @click.stop>
        <div class="modal-header">
          <h2>Confirm Deletion</h2>
          <button class="close-btn" @click="employeeToDelete = null">&times;</button>
        </div>
        <div class="modal-body">
          <div class="alert-danger mb-4">
            <p><strong>Warning!</strong> Permanent deletion of <strong>{{ getEmployeeNameById(employeeToDelete) }}</strong>. This action cannot be undone.</p>
          </div>
          <p>Are you sure you want to proceed?</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" @click="employeeToDelete = null">Cancel</button>
          <button type="button" class="btn btn-danger" @click="confirmDelete">Delete Permanently</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useStore } from 'vuex'
import { useRoute, useRouter } from 'vue-router'
import { 
  PlusIcon,
  PencilIcon,
  NoSymbolIcon,
  TrashIcon,
  ArrowPathIcon
} from '@heroicons/vue/24/outline'

import DataTable from '@/components/DataTable.vue'

const store = useStore()
const route = useRoute()
const router = useRouter()

const showModal = ref(false)
const isEditing = ref(false)
const employeeToDelete = ref(null)

const onboardingUserId = computed(() => route.query.onboardingUserId)
const notificationId = computed(() => route.query.notificationId)

const errors = reactive({
  name: '',
  employeeId: '',
  email: '',
  phone: '',
  departmentId: ''
})

const localFilters = reactive({
  status: 'active',
  employmentType: '',
  departmentId: 'all',
  search: ''
})

const formData = ref({
  id: null,
  userId: null,
  employeeId: '',
  name: '',
  email: '',
  phone: '',
  departmentId: '',
  employmentType: 'permanent',
  status: 'active'
})

const columns = [
  { key: 'index', label: '#' },
  { key: 'employee', label: 'Employee' },
  { key: 'employeeId', label: 'Employee ID' },
  { key: 'phone', label: 'Phone Number' },
  { key: 'departmentId', label: 'Department' },
  { key: 'actions', label: 'Actions' }
]

onMounted(async () => {
  store.dispatch('employees/fetchEmployees')
  store.dispatch('settings/fetchDepartments')
})

// Watch for onboarding query changes to handle navigation from anywhere
watch(onboardingUserId, async (newVal) => {
  if (newVal) {
    await fetchOnboardingUser(newVal)
  }
}, { immediate: true })

const fetchOnboardingUser = async (id) => {
  try {
    const res = await fetch(`http://localhost:3000/users/${id}`)
    if (!res.ok) throw new Error('User not found')
    const user = await res.json()
    
    // Prefill form
    openAddModal()
    formData.value.name = user.fullName
    formData.value.email = user.email
    formData.value.userId = user.id
  } catch (e) {
    console.error('Onboarding fetch error:', e)
  }
}

const loading = computed(() => store.state.employees.loading)
const employees = computed(() => store.getters['employees/filteredEmployees'])
const departments = computed(() => store.state.settings.departments)

const isEmployeeIdUnique = (employeeId, currentId) => {
  return !store.state.employees.list.some(e => e.employeeId === employeeId && e.id !== currentId)
}

const applyFilters = () => {
  store.commit('employees/SET_FILTERS', localFilters)
  store.commit('employees/APPLY_FILTERS')
}

const resetFilters = () => {
  localFilters.status = 'active'
  localFilters.employmentType = ''
  localFilters.departmentId = 'all'
  localFilters.search = ''
  store.commit('employees/RESET_FILTERS')
}

const getInitials = (name) => {
  if (!name) return ''
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
}

const getDepartmentName = (id) => {
  const dept = departments.value.find(d => d.id.toString() === id.toString())
  return dept ? dept.name : 'Unknown'
}

const getEmployeeNameById = (id) => {
  const emp = store.state.employees.list.find(e => e.id === id)
  return emp ? emp.name : ''
}

const resetFormErrors = () => {
  errors.name = ''
  errors.employeeId = ''
  errors.email = ''
  errors.phone = ''
  errors.departmentId = ''
}

// Watchers for real-time validation
watch(() => formData.value.name, (val) => {
  errors.name = !val ? 'Name is required' : (val.length < 3 ? 'Name must be at least 3 characters' : '')
})

watch(() => formData.value.employeeId, (val) => {
  if (!val) {
    errors.employeeId = 'Employee ID is required'
  } else if (!isEmployeeIdUnique(val, formData.value.id)) {
    errors.employeeId = 'Employee ID is already assigned to another employee'
  } else {
    errors.employeeId = ''
  }
})

watch(() => formData.value.email, (val) => {
  if (!val) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    errors.email = 'Invalid email format'
  } else {
    errors.email = ''
  }
})

watch(() => formData.value.phone, (val) => {
  errors.phone = !val ? 'Phone number is required' : (!/^\d+$/.test(val) ? 'Phone number must contain only digits' : '')
})

watch(() => formData.value.departmentId, (val) => {
  errors.departmentId = !val ? 'Department is required' : ''
})

const validateAll = () => {
  errors.name = !formData.value.name ? 'Name is required' : (formData.value.name.length < 3 ? 'Name must be at least 3 characters' : '')
  
  if (!formData.value.employeeId) {
    errors.employeeId = 'Employee ID is required'
  } else if (!isEmployeeIdUnique(formData.value.employeeId, formData.value.id)) {
    errors.employeeId = 'Employee ID is already assigned to another employee'
  } else {
    errors.employeeId = ''
  }
  
  if (!formData.value.email) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    errors.email = 'Invalid email format'
  } else {
    errors.email = ''
  }
  
  errors.phone = !formData.value.phone ? 'Phone number is required' : (!/^\d+$/.test(formData.value.phone) ? 'Phone number must contain only digits' : '')
  errors.departmentId = !formData.value.departmentId ? 'Department is required' : ''

  return !errors.name && !errors.employeeId && !errors.email && !errors.phone && !errors.departmentId
}

// Actions
const openAddModal = () => {
  isEditing.value = false
  resetFormErrors()
  formData.value = {
    id: null,
    userId: null,
    employeeId: '',
    name: '',
    email: '',
    phone: '',
    departmentId: '',
    employmentType: 'permanent',
    status: 'active'
  }
  showModal.value = true
}

const openEditModal = (emp) => {
  isEditing.value = true
  resetFormErrors()
  formData.value = { ...emp }
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  if (onboardingUserId.value) {
    router.replace({ name: 'employees-list' }) // Clear query params
  }
}

const handleSave = async () => {
  if (!validateAll()) return

  let res
  if (onboardingUserId.value) {
    res = await store.dispatch('employees/approveOnboarding', {
      userId: onboardingUserId.value,
      employeeData: { ...formData.value },
      notificationId: notificationId.value
    })
  } else if (isEditing.value) {
    res = await store.dispatch('employees/editEmployee', formData.value)
  } else {
    const { id, ...data } = formData.value
    res = await store.dispatch('employees/addEmployee', data)
  }

  if (res?.success !== false) {
    closeModal()
  } else {
    alert(res?.error || 'Failed to save employee')
  }
}

const handleReject = async () => {
  if (!onboardingUserId.value) return
  if (!confirm(`Are you sure you want to reject ${formData.value.name}'s registration?`)) return
  
  const res = await store.dispatch('employees/rejectOnboarding', {
    userId: onboardingUserId.value,
    notificationId: notificationId.value
  })

  if (res.success) {
    closeModal()
  } else {
    alert(res.error)
  }
}

const handleTerminate = async (id) => {
  if (confirm('Are you sure you want to terminate this employee? Personnel will be marked as inactive but retained in records.')) {
    await store.dispatch('employees/terminateEmployee', id)
  }
}

const handleDelete = (id) => {
  employeeToDelete.value = id
}

const confirmDelete = async () => {
  if (employeeToDelete.value) {
    await store.dispatch('employees/deleteEmployee', employeeToDelete.value)
    employeeToDelete.value = null
  }
}

</script>

<style scoped>
/* Page Layout */
.page-container { padding: 24px; }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 24px; font-weight: 700; color: var(--c-text-main); margin: 0; }
.toolbar-wrapper { margin-bottom: 24px; }

/* Section Spacing */
.mt-6 { margin-top: 24px; }
.ml-auto { margin-left: auto; }
.w-full { width: 100%; }
.mb-4 { margin-bottom: 16px; }

/* User Details & Cells */
.user-profile-cell { display: flex; align-items: center; gap: 12px; }
.avatar-initials { 
  flex-direction: column; 
}
.icon-btn-outline:hover { border-color: var(--c-primary); color: var(--c-primary); background-color: #f0f9ff; }
.icon-sm { width: 18px; height: 18px; }
.mr-2 { margin-right: 8px; }

.modal-footer { display: flex; justify-content: flex-end; gap: 12px; }

.form-group label { display: block; font-size: 14px; font-weight: 500; color: #334155; margin-bottom: 6px; }

.is-invalid {
  border-color: #ef4444 !important;
}

.is-invalid:focus {
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.1) !important;
}

.invalid-feedback {
  color: #ef4444;
  font-size: 12px;
  margin-top: 4px;
  display: block;
}

.delete-confirm-modal { max-width: 400px; height: auto; align-self: center; border-radius: 12px; margin: auto; }
.alert-danger { padding: 12px; background-color: #fee2e2; color: #ef4444; border-radius: 6px; font-size: 14px; }
.btn-danger { background-color: #ef4444; color: white; }
</style>
