<template>
  <div class="employees-page">
    <div class="page-header">
      <h1 class="page-title">Employees</h1>
    </div>

    <div class="toolbar-container" style="display: flex; gap: 16px; align-items: flex-start; margin-bottom: 24px;">
      <!-- Set show-search false to completely control ordering inside the filter slot -->
      <PageToolbar :showSearch="false" style="flex: 1; margin-bottom: 0;">
      <template #filters>
        <div style="display: flex; flex-direction: column; gap: 12px; flex: 1;">
          <!-- Primary Row -->
          <div class="filter-group" style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <select class="filter-select">
              <option value="">All Departments</option>
              <option value="hr">HR & Admin</option>
              <option value="engineering">Engineering</option>
              <option value="sales">Sales</option>
            </select>
            
            <div class="search-box">
              <MagnifyingGlassIcon class="search-icon" />
              <input type="text" placeholder="Search employee by name" class="search-input" />
            </div>
            
            <div class="badge-overlay-container">
              <button class="icon-btn-outline" @click="showExpandedFilters = !showExpandedFilters">
                <EllipsisHorizontalIcon class="icon-sm" />
              </button>
              <span class="badge-overlay">5</span>
            </div>

            <button class="btn btn-primary">Filter</button>
            
            <button class="icon-btn-outline bg-gray" title="Reset filters">
              <ArrowPathIcon class="icon-sm" />
            </button>
          </div>

          <!-- Expanded Filters -->
          <div v-if="showExpandedFilters" class="expanded-filters filter-group" style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap;">
            <select class="filter-select">
              <option value="">Working</option>
              <option value="all">All Statuses</option>
            </select>
            <select class="filter-select">
              <option value="">All Job Titles</option>
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
            </select>
            <select class="filter-select">
              <option value="">All Levels</option>
              <option value="senior">Senior</option>
              <option value="junior">Junior</option>
            </select>
            <select class="filter-select">
              <option value="">All Employee Types</option>
              <option value="ft">Full Time</option>
              <option value="pt">Part Time</option>
            </select>
            <select class="filter-select">
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </template>

      </PageToolbar>

      <!-- Separate Add New Button -->
      <button class="btn btn-primary" style="height: 42px;" @click="showAddModal = true">
        <PlusIcon class="btn-icon" />
        Add New
      </button>
    </div>

    <DataTable :columns="columns" :data="employees">
      <!-- Custom Cell formatting for Employee Info (Avatar + Name + Email) -->
      <template #cell-employeeInfo="{ item }">
        <div class="user-profile-cell">
          <img :src="item.avatar" alt="Avatar" class="avatar-img" />
          <div class="user-details">
            <span class="user-name">{{ item.name }}</span>
            <span class="user-email text-muted">{{ item.email }}</span>
          </div>
        </div>
      </template>

      <!-- Custom Actions formatting -->
      <template #cell-actions="{ item }">
        <div class="action-buttons relative-container">
          <button class="icon-btn-outline" title="Go to employee details">
            <IdentificationIcon class="icon-sm" />
          </button>
          
          <button class="icon-btn-outline" title="More Options" @click.stop="toggleDropdown(item.id)">
            <ChevronDownIcon class="icon-sm" />
          </button>

          <!-- Dropdown context menu -->
          <div v-if="activeDropdownId === item.id" class="dropdown-menu card" @click.stop>
            <button class="dropdown-item" @click="handleAction('Change salary/ Employee type')">
              Change salary/ Employee type
            </button>
            <button class="dropdown-item" @click="handleAction('Change position')">
              Change position
            </button>
          </div>
        </div>
      </template>
    </DataTable>

    <!-- Slide-over for Add Employee -->
    <div v-if="showAddModal" class="slide-over-overlay" @click="showAddModal = false">
      <div class="slide-over-panel" @click.stop>
        <div class="slide-over-header">
          <h2 class="slide-over-title">Add New Employee</h2>
          <button class="close-btn" @click="showAddModal = false">
            <XMarkIcon class="icon-sm" />
          </button>
        </div>
        
        <div class="slide-over-body">
          <form class="employee-form" @submit.prevent="showAddModal = false">
            <div class="form-group">
              <label>Full Name</label>
              <input type="text" class="form-control" placeholder="e.g. John Doe" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" class="form-control" placeholder="e.g. john@company.com" />
            </div>
            <div class="form-group">
              <label>Phone</label>
              <input type="tel" class="form-control" placeholder="e.g. +1 234 567 8900" />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select class="form-control">
                <option value="">Select Department</option>
                <option value="hr">HR & Admin</option>
                <option value="engineering">Engineering</option>
                <option value="sales">Sales</option>
              </select>
            </div>
          </form>
        </div>

        <div class="slide-over-footer">
          <button class="btn btn-secondary" @click="showAddModal = false">Cancel</button>
          <button class="btn btn-primary" @click="showAddModal = false">Save Employee</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { 
  PlusIcon, 
  XMarkIcon,
  MagnifyingGlassIcon,
  EllipsisHorizontalIcon,
  ArrowPathIcon,
  DocumentIcon,
  IdentificationIcon,
  ChevronDownIcon
} from '@heroicons/vue/24/outline'

import PageToolbar from '@/components/PageToolbar.vue'
import DataTable from '@/components/DataTable.vue'

const showAddModal = ref(false)
const showExpandedFilters = ref(false)
const activeDropdownId = ref(null)

const columns = [
  { key: 'id', label: '#' },
  { key: 'employeeInfo', label: 'Employee Name' },
  { key: 'empId', label: 'Employee Code' },
  { key: 'phone', label: 'Phone Number' },
  { key: 'branch', label: 'Branch' },
  { key: 'department', label: 'Department' },
  { key: 'actions', label: 'Actions' }
]

const employees = ref([
  { id: 1, empId: 'EMP-001', name: 'Alice Smith', email: 'alice.smith@company.com', avatar: 'https://i.pravatar.cc/150?img=1', phone: '+1 234 567 8900', branch: 'Headquarters', department: 'Engineering' },
  { id: 2, empId: 'EMP-002', name: 'Bob Jones', email: 'bob.jones@company.com', avatar: 'https://i.pravatar.cc/150?img=2', phone: '+1 234 567 8901', branch: 'North Branch', department: 'Sales' },
  { id: 3, empId: 'EMP-003', name: 'Charlie Brown', email: 'charlie.b@company.com', avatar: 'https://i.pravatar.cc/150?img=3', phone: '+1 234 567 8902', branch: 'Headquarters', department: 'Marketing' },
  { id: 4, empId: 'EMP-004', name: 'Diana Prince', email: 'diana.p@company.com', avatar: 'https://i.pravatar.cc/150?img=4', phone: '+1 234 567 8903', branch: 'East Coast', department: 'HR & Admin' },
  { id: 5, empId: 'EMP-005', name: 'Evan Wright', email: 'evan.w@company.com', avatar: 'https://i.pravatar.cc/150?img=5', phone: '+1 234 567 8904', branch: 'Headquarters', department: 'Engineering' },
])

const toggleDropdown = (id) => {
  activeDropdownId.value = activeDropdownId.value === id ? null : id
}

const handleAction = (action) => {
  console.log('Action triggered:', action)
  activeDropdownId.value = null
}

const handleClickOutside = () => {
  activeDropdownId.value = null
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.mx-1 { margin-left: 4px; margin-right: 4px; }
.mx-2 { margin-left: 8px; margin-right: 8px; }
.mt-3 { margin-top: 12px; }

.bg-gray {
  background-color: #f1f5f9;
  border-color: #cbd5e1;
  color: #64748b;
}
.bg-gray:hover {
  background-color: #e2e8f0;
}

/* User Profile Cell Styling */
.user-profile-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar-img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 600;
  color: var(--c-text-main);
  font-size: 14px;
}

.user-email {
  font-size: 12px;
  margin-top: 2px;
}

/* Dropdown specific */
.relative-container {
  position: relative;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 4px;
  background: white;
  min-width: 220px;
  border-radius: 8px;
  padding: 8px 0;
  z-index: 20;
  box-shadow: var(--shadow-lg);
}

.dropdown-item {
  display: block;
  width: 100%;
  text-align: left;
  background: transparent;
  border: none;
  padding: 10px 16px;
  font-size: 14px;
  color: var(--c-text-main);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.dropdown-item:hover {
  background-color: #f1f5f9;
  color: var(--c-primary);
}

/* Slide-over styles */
.slide-over-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.4);
  z-index: 50;
  display: flex;
  justify-content: flex-end;
  animation: fadeIn 0.3s ease-in-out;
}

.slide-over-panel {
  width: 100%;
  max-width: 480px;
  background-color: white;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-shadow: -4px 0 24px rgba(0,0,0,0.1);
  animation: slideIn 0.3s ease-in-out;
}

.slide-over-header {
  padding: 24px;
  border-bottom: 1px solid var(--c-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.slide-over-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--c-text-main);
}

.close-btn {
  background: transparent;
  border: none;
  color: var(--c-text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all var(--transition-fast);
}

.close-btn:hover {
  background-color: #f1f5f9;
  color: var(--c-danger);
}

.slide-over-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.employee-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.slide-over-footer {
  padding: 24px;
  border-top: 1px solid var(--c-border);
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f8fafc;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

@media (max-width: 640px) {
  .slide-over-panel {
    max-width: 100vw;
  }
}
</style>
