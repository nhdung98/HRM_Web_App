<template>
  <div v-if="show" class="modal-overlay" @click="$emit('close')">
    <div class="modal-container" @click.stop>
      <div class="modal-header">
        <div>
          <h2>{{ isEditing ? 'Edit Assignment' : 'New Assignment' }}</h2>
          <p class="text-sm text-muted mt-1">{{ formatDate(date) }} • {{ shift.name }}</p>
        </div>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>

      <div class="modal-body">
        <!-- Search -->
        <div class="mb-6">
          <label class="form-label">Search Employee</label>
          <div class="search-box">
            <MagnifyingGlassIcon class="search-icon w-5 text-gray" />
            <input 
              type="text" 
              class="form-input pl-9 w-full" 
              placeholder="Type name or ID..."
              v-model="searchQuery"
            />
          </div>
        </div>

        <!-- Employee List -->
        <div class="employee-selection-list">
          <div 
            v-for="emp in filteredEmployees" 
            :key="emp.id"
            class="employee-item"
            :class="{ 'selected': selectedEmployeeId === emp.id }"
            @click="selectEmployee(emp)"
          >
            <div class="emp-avatar">
              {{ emp.name.charAt(0) }}
            </div>
            <div class="emp-info">
              <div class="emp-name">{{ emp.name }}</div>
              <div class="emp-id">{{ emp.employeeId }} • {{ getDeptName(emp.departmentId) }}</div>
            </div>
            <div v-if="selectedEmployeeId === emp.id" class="check-icon">
              <CheckCircleIcon class="w-6 h-6 text-primary" />
            </div>
          </div>
          <div v-if="filteredEmployees.length === 0" class="text-center py-8 text-muted">
            No employees found.
          </div>
        </div>
      </div>

      <div class="modal-footer">
        <button 
          v-if="isEditing" 
          type="button" 
          class="btn btn-danger-outline mr-auto"
          @click="handleDelete"
        >
          Remove Staff
        </button>
        <button type="button" class="btn btn-outline bg-white" @click="$emit('close')">Cancel</button>
        <button 
          type="button" 
          class="btn btn-primary" 
          :disabled="!selectedEmployeeId || loading"
          @click="handleSave"
        >
          {{ loading ? 'Saving...' : (isEditing ? 'Update Assignment' : 'Assign Staff') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { 
  MagnifyingGlassIcon,
  CheckCircleIcon
} from '@heroicons/vue/24/outline'

const props = defineProps({
  show: Boolean,
  date: String,
  shift: Object,
  existingAssignment: Object
})

const emit = defineEmits(['close', 'saved'])

const store = useStore()
const searchQuery = ref('')
const selectedEmployeeId = ref(null)
const loading = ref(false)

const isEditing = computed(() => !!props.existingAssignment)
const employees = computed(() => store.state.employees.list || [])
const departments = computed(() => store.state.settings.departments || [])

const filteredEmployees = computed(() => {
  return employees.value.filter(emp => {
    // Only show employees from the same department as the shift
    const isSameDept = emp.departmentId?.toString() === props.shift.departmentId?.toString()
    if (!isSameDept) return false

    const q = searchQuery.value.toLowerCase()
    return emp.name.toLowerCase().includes(q) || emp.employeeId.toLowerCase().includes(q)
  })
})

const getDeptName = (deptId) => {
  const dept = departments.value.find(d => d.id.toString() === deptId.toString())
  return dept ? dept.name : 'Unknown'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: '2-digit' })
}

onMounted(() => {
  if (props.existingAssignment) {
    selectedEmployeeId.value = props.existingAssignment.employeeId
  }
})

const selectEmployee = (emp) => {
  selectedEmployeeId.value = emp.id
}

const handleSave = async () => {
  if (!selectedEmployeeId.value) return
  
  loading.value = true
  try {
    const payload = {
      employeeId: selectedEmployeeId.value,
      date: props.date,
      shiftId: props.shift.id
    }

    if (isEditing.value) {
      await store.dispatch('timetable/updateAssignment', {
        ...payload,
        id: props.existingAssignment.id
      })
    } else {
      await store.dispatch('timetable/addAssignment', payload)
    }
    
    emit('saved')
    emit('close')
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  if (!confirm('Are you sure you want to remove this staff assignment?')) return
  
  loading.value = true
  try {
    await store.dispatch('timetable/removeAssignment', {
      id: props.existingAssignment.id,
      date: props.date
    })
    emit('saved')
    emit('close')
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(2px);
  z-index: 1000;
  display: flex;
  justify-content: flex-end;
}

.modal-container {
  background: white;
  width: 100%;
  max-width: 500px;
  height: 100vh;
  box-shadow: -4px 0 15px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease-out forwards;
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

.modal-header {
  padding: 24px;
  border-bottom: 1px solid var(--c-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--c-text-main);
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #64748b;
  cursor: pointer;
}

.modal-body {
  padding: 24px;
  flex: 1;
  overflow-y: auto;
}

.modal-footer {
  padding: 24px;
  border-top: 1px solid var(--c-border);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  align-items: center;
}

.employee-selection-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.employee-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 1px solid var(--c-border);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.employee-item:hover {
  background-color: #f8fafc;
  border-color: var(--c-primary);
}

.employee-item.selected {
  background-color: #f0f9ff;
  border-color: var(--c-primary);
}

.emp-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #e2e8f0;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-right: 12px;
}

.selected .emp-avatar {
  background-color: var(--c-primary);
  color: white;
}

.emp-info {
  flex: 1;
}

.emp-name {
  font-weight: 500;
  color: var(--c-text-main);
}

.emp-id {
  font-size: 13px;
  color: var(--c-text-muted);
}

.check-icon {
  margin-left: 12px;
}

.btn-danger-outline {
  border: 1px solid #ef4444;
  color: #ef4444;
  background: white;
}

.btn-danger-outline:hover {
  background-color: #fef2f2;
}

.mr-auto { margin-right: auto; }
</style>
