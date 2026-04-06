<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Monthly Salary</h1>
    </div>

    <div class="toolbar-wrapper">
      <div class="toolbar-content">
        <div class="filters-wrapper">
          <select class="form-select bg-white" v-model="selectedMonth">
            <option value="2026-01">January 2026</option>
            <option value="2026-02">February 2026</option>
            <option value="2026-03">March 2026</option>
            <option value="2026-04">April 2026</option>
          </select>
          <select class="form-select bg-white">
            <option>Active Status</option>
            <option>Resigned</option>
          </select>
          <select class="form-select bg-white" v-model="selectedDepartmentId">
            <option :value="null">All departments</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
          </select>
          <div class="search-box">
            <input type="text" placeholder="Search employee" class="form-input bg-white" />
          </div>
          
          <button class="btn btn-primary" @click="fetchData">Filter</button>
          
          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" />
          </button>
          
          <div v-if="currentPayrollStatus === 'paid'" class="status-badge paid ml-3">
            <CheckCircleIcon class="w-4 mr-1" />
            Paid & Locked
          </div>
          <div v-else class="status-badge unpaid ml-3">
            <ExclamationCircleIcon class="w-4 mr-1" />
            Draft / Unpaid
          </div>
        </div>
      </div>
    </div>

    <div class="card overflow-hidden">
      <!-- ... (table content - no changes needed to loop logic) ... -->
      <div class="table-responsive">
        <table class="data-table table-fixed-header">
          <thead>
            <tr>
              <th class="col-sticky-1">#</th>
              <th class="col-sticky-2 col-sticky-shadow">Staff Name</th>
              <th>Department</th>
              <th>Hourly Rate</th>
              <th>Shifts</th>
              <th>Hours</th>
              <th>Work Days</th>
              <th>Actual Salary</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in payrollData" :key="item.id">
              <td class="col-sticky-1">{{ index + 1 }}</td>
              <td class="col-sticky-2 col-sticky-shadow">
                <div class="stacked-cell">
                  <a href="#" class="primary-link">{{ item.name }}</a>
                  <span class="text-muted-sm">{{ item.code }}</span>
                </div>
              </td>
              <td>{{ item.department }}</td>
              <td>{{ item.hourlyRate }}</td>
              <td>{{ item.shifts }}</td>
              <td>{{ item.hours }}</td>
              <td>{{ item.workDays }}</td>
              <td class="font-medium text-main">{{ item.actualSalary }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import {
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/vue/24/outline'

const store = useStore()
const selectedMonth = ref('2026-03')
const selectedDepartmentId = ref(null)

// Use settings store for departments (always fully loaded, not date-filtered)
const departments = computed(() => store.state.settings.departments || [])
const salarySettings = computed(() => store.state.settings.salarySettings || [])
const shiftSettings  = computed(() => store.state.settings.shiftSettings  || [])
const timetable      = computed(() => store.state.timetable.timetable      || [])

const currentPayrollStatus = computed(() =>
  store.getters['payroll/isLocked'](selectedMonth.value) ? 'paid' : 'unpaid'
)

onMounted(() => {
  store.dispatch('settings/fetchDepartments')
  store.dispatch('settings/fetchShifts')
  store.dispatch('settings/fetchSalarySettings')
  store.dispatch('timetable/fetchTimetable')
  store.dispatch('payroll/fetchPayroll')
  if (store.state.employees.list.length === 0) {
    store.dispatch('employees/fetchEmployees')
  }
})

const fetchData = () => {
  store.dispatch('timetable/fetchTimetable')
  store.dispatch('payroll/fetchPayroll')
}

const resetFilters = () => {
  selectedMonth.value = '2026-03'
  selectedDepartmentId.value = null
  fetchData()
}

// Helper: parse "HH:MM" → total minutes
const toMins = (str) => {
  const [h, m] = str.split(':').map(Number)
  return h * 60 + m
}

// Helper: format number → locale string (e.g. 150000 → "150,000")
const fmt = (n) => Math.round(n).toLocaleString('en-US')

const payrollData = computed(() => {
  const employees  = store.state.employees.list
  const month      = selectedMonth.value   // e.g. "2026-03"

  return employees
    .filter(emp => {
      if (!selectedDepartmentId.value) return true
      return String(emp.departmentId) === String(selectedDepartmentId.value)
    })
    .map(emp => {
      // ── Department ──────────────────────────────────────────────
      const dept = departments.value.find(
        d => String(d.id) === String(emp.departmentId)
      )
      const deptName = dept ? dept.name : '—'

      // ── Hourly rate from salarySettings ─────────────────────────
      const salarySetting = salarySettings.value.find(
        s => String(s.departmentId) === String(emp.departmentId) && s.active
      )
      const hourlyRate = salarySetting ? salarySetting.hourlyWage : 0

      // ── Timetable entries for this employee in the selected month ─
      const empTimetable = timetable.value.filter(
        t => String(t.employeeId) === String(emp.id) &&
             t.date.startsWith(month)
      )

      // ── Shifts count ─────────────────────────────────────────────
      const shiftsCount = empTimetable.length

      // ── Work days (distinct dates) ───────────────────────────────
      const workDays = new Set(empTimetable.map(t => t.date)).size

      // ── Total hours from actual shift durations ──────────────────
      let totalMins = 0
      empTimetable.forEach(t => {
        const shift = shiftSettings.value.find(
          s => String(s.id) === String(t.shiftId)
        )
        if (shift) {
          totalMins += toMins(shift.endTime) - toMins(shift.startTime)
        }
      })
      const totalHours = +(totalMins / 60).toFixed(1)

      // ── Actual salary ────────────────────────────────────────────
      const actualSalary = totalHours * hourlyRate

      return {
        id:          emp.id,
        name:        emp.name,
        code:        emp.employeeId,
        department:  deptName,
        hourlyRate:  hourlyRate ? fmt(hourlyRate) + ' ₫' : '—',
        shifts:      shiftsCount,
        hours:       totalHours,
        workDays,
        actualSalary: actualSalary ? fmt(actualSalary) + ' ₫' : '—',
      }
    })
})
</script>

<style scoped>
.page-container { padding: 24px; }
.toolbar-wrapper { margin-bottom: 24px; }
.bg-white { background-color: white !important; }

.btn-outline {
  border: 1px solid #cbd5e1;
  color: #64748b;
  background-color: transparent;
}
.btn-outline:hover { background-color: #f8fafc; color: #0f172a; }


.table-responsive {
  max-width: 100%;
  overflow-x: auto;
  max-height: calc(100vh - 220px);
}

.stacked-cell { display: flex; flex-direction: column; gap: 2px; }

.status-badge .w-4 { width: 16px; height: 16px; }
.ml-3 { margin-left: 12px; }
.mr-1 { margin-right: 4px; }
.btn-icon { margin-right: 6px; }
</style>
