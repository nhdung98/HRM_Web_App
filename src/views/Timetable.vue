<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Weekly Timetable</h1>
    </div>

    <!-- Toolbar -->
    <div class="toolbar-wrapper" :class="{ 'allow-overflow': showCalendar }">
      <div class="toolbar-content" :class="{ 'allow-overflow': showCalendar }">
        <div class="filters-wrapper" :class="{ 'allow-overflow': showCalendar }">
          <div class="calendar-anchor">
            <div class="date-picker-input-group" @click="showCalendar = !showCalendar">
              <input
                type="text"
                class="form-input bg-white cursor-pointer"
                style="min-width: 240px; height: 42px;"
                :value="displayPeriod"
                readonly
              />
              <CalendarIcon class="calendar-icon-btn" />
            </div>

            <!-- Calendar Popover (Matches DepartmentTimesheet Weekly View) -->
            <div v-if="showCalendar" class="calendar-popover card">
              <div class="calendar-header">
                <div class="nav-controls">
                  <button class="nav-arrow" @click="changePeriod(-1)"><ChevronLeftIcon class="nav-icon" /></button>
                  <span class="current-period">{{ formatHeaderLabel }}</span>
                  <button class="nav-arrow" @click="changePeriod(1)"><ChevronRightIcon class="nav-icon" /></button>
                </div>
              </div>

              <div class="weekly-calendar-grid">
                <div class="weekday-row">
                  <div class="weekday-label empty"></div>
                  <div v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day" class="weekday-label">
                    {{ day }}
                  </div>
                </div>
                
                <div class="days-container">
                  <div 
                    v-for="(week, weekIdx) in calendarGrid" 
                    :key="weekIdx" 
                    class="calendar-row"
                    :class="{ 'active-week': isWeekSelected(week[0].date) }"
                  >
                    <div class="week-number">{{ getWeekNumber(week[0].date) }}</div>
                    <div 
                      v-for="day in week" 
                      :key="day.date.toISOString()" 
                      class="day-cell"
                      :class="{ 
                        'not-current-month': !day.isCurrentMonth,
                        'today': isTodayInCalendar(day.date)
                      }"
                      @click="selectDateFromCalendar(day.date)"
                    >
                      {{ day.date.getDate() }}
                    </div>
                  </div>
                </div>
              </div>

              <div class="calendar-footer pt-3 mt-3 border-top text-center">
                <button class="btn btn-outline btn-sm w-full" @click="showCalendar = false">Cancel</button>
              </div>
            </div>
          </div>

          <button class="btn btn-outline ml-2 bg-white flex-center" style="height: 42px;" @click="goToToday">
            <CalendarIcon class="w-4 mr-2 text-gray" />
            Today
          </button>

          <!-- Department Filter -->
          <select class="form-select bg-white filter-select" v-model="selectedDept">
            <option value="all">All Departments</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">
              {{ dept.name }}
            </option>
          </select>

          <!-- Standardized Filter Button (Matches DepartmentTimesheet) -->
          <button class="btn btn-primary ml-2" @click="refreshData">Filter</button>

          <!-- Standardized Reset Button (Dark Gray) -->
          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" :class="{ 'spin': loading }" />
          </button>
        </div>

        <div class="actions-group ml-auto">
          <div v-if="isAnyLocked" class="status-badge-standard paid">
            <LockClosedIcon class="w-4 mr-1" />
            <span>PAYROLL LOCKED</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Timetable Grid -->
    <div class="mt-6 grid-wrapper">
      <div class="timetable-grid" :style="{ gridTemplateColumns: `200px repeat(7, 1fr)` }">
        <!-- Grid Header -->
        <div class="grid-header-cell empty"></div>
        <div 
          v-for="date in weekDates" 
          :key="date.iso" 
          class="grid-header-cell"
          :class="{ 'today': isToday(date.iso), 'locked': isLocked(date.iso) }"
        >
          <div class="day-name">{{ date.weekday }}</div>
          <div class="day-date">{{ date.display }}</div>
          <div v-if="isLocked(date.iso)" class="lock-badge" title="Payroll Paid">
            <LockClosedIcon class="w-3" />
          </div>
        </div>

        <!-- Shift Rows Grouped by Department -->
        <template v-for="dept in groupedShifts" :key="dept.id">
          <!-- Department Row (Subheader) -->
          <div class="dept-separator" :style="{ gridColumn: 'span 8' }">
            {{ dept.name }}
          </div>

          <div 
            v-for="shift in dept.shifts" 
            :key="shift.id"
            style="display: contents"
          >
            <!-- Shift Info Column -->
            <div class="shift-label-column">
              <div class="shift-title">{{ shift.name }}</div>
              <div class="shift-subtitle">{{ shift.startTime }} - {{ shift.endTime }}</div>
            </div>

            <!-- Day Cells -->
            <div 
              v-for="date in weekDates" 
              :key="date.iso" 
              class="calendar-day-cell"
              :class="{ 'is-locked-day': isLocked(date.iso) }"
            >
              <div class="pill-stack">
                <div 
                  v-for="assign in getAssignments(shift.id, date.iso)" 
                  :key="assign.id"
                  class="name-pill"
                  @click="openEditModal(shift, date.iso, assign)"
                >
                  {{ getEmployeeName(assign.employeeId) }}
                </div>

                <!-- Admin Plus Button -->
                <button 
                  v-if="!isLocked(date.iso) && isAdmin"
                  class="placeholder-pill"
                  @click="openAddModal(shift, date.iso)"
                >
                  <PlusIcon style="width: 12px; height: 12px;" :stroke-width="3" />
                </button>
              </div>
            </div>
          </div>
        </template>
      </div>

      <div v-if="groupedShifts.length === 0" class="empty-state">
        No active shifts found for the selected department.
      </div>
    </div>

    <!-- Assignment Modal -->
    <AssignmentModal
      :show="showModal"
      :date="modalDate"
      :shift="modalShift"
      :existingAssignment="modalAssignment"
      @close="showModal = false"
      @saved="refreshData"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from 'vuex'
import { 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  CalendarIcon,
  ArrowPathIcon,
  PlusIcon,
  LockClosedIcon
} from '@heroicons/vue/24/outline'
import { 
  getStartOfWeek, 
  getEndOfWeek, 
  getDatesInRange, 
  formatDateISO, 
  formatWeekLabel, 
  formatMonthLabel,
  getWeekNumber
} from '@/utils/date-helpers'
import AssignmentModal from '@/components/AssignmentModal.vue'

const store = useStore()

// State
const currentWeekStart = ref(null)
const selectedDept = ref('all')
const showModal = ref(false)
const modalDate = ref('')
const modalShift = ref(null)
const modalAssignment = ref(null)

const showCalendar = ref(false)
const calendarViewDate = ref(new Date())

// Init week to current Mon
const initWeek = () => {
  const d = new Date()
  currentWeekStart.value = getStartOfWeek(d)
}

// Sync calendar view when popover opens
import { watch } from 'vue'
watch(showCalendar, (isOpen) => {
  if (isOpen) {
    calendarViewDate.value = new Date(currentWeekStart.value)
  }
})

// Store Data
const departments = computed(() => store.state.settings.departments || [])
const shifts = computed(() => store.state.settings.shiftSettings || [])
const timetable = computed(() => store.state.timetable.timetable || [])
const employees = computed(() => store.state.employees.list || [])
const loading = computed(() => store.state.timetable.loading)
const isAdmin = computed(() => store.getters['auth/isAdmin'])

// Computed
const weekDates = computed(() => {
  if (!currentWeekStart.value) return []
  const dates = []
  const start = new Date(currentWeekStart.value)
  for (let i = 0; i < 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    // Robust local ISO string to avoid 1-day offset
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const iso = `${year}-${month}-${day}`

    dates.push({
      iso,
      display: d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit' }),
      weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
    })
  }
  return dates
})

const displayPeriod = computed(() => {
  if (!currentWeekStart.value) return ''
  return formatWeekLabel(currentWeekStart.value)
})

const calendarGrid = computed(() => {
  const year = calendarViewDate.value.getFullYear()
  const month = calendarViewDate.value.getMonth()
  const firstDayOfMonth = new Date(year, month, 1)
  const startDay = getStartOfWeek(firstDayOfMonth)
  
  const grid = []
  let currentDay = new Date(startDay)
  
  for (let i = 0; i < 6; i++) {
    const week = []
    for (let j = 0; j < 7; j++) {
      week.push({
        date: new Date(currentDay),
        isCurrentMonth: currentDay.getMonth() === month
      })
      currentDay.setDate(currentDay.getDate() + 1)
    }
    grid.push(week)
  }
  return grid
})

const groupedShifts = computed(() => {
  const depts = departments.value.filter(d => d.active)
  
  return depts
    .map(d => ({
      id: d.id,
      name: d.name,
      shifts: shifts.value.filter(s => 
        s.active && 
        s.departmentId.toString() === d.id.toString() &&
        (selectedDept.value === 'all' || selectedDept.value.toString() === d.id.toString())
      )
    }))
    .filter(d => d.shifts.length > 0)
})

const isAnyLocked = computed(() => {
  return weekDates.value.some(d => isLocked(d.iso))
})

// Methods
const formatHeaderLabel = computed(() => {
  return formatMonthLabel(calendarViewDate.value)
})

const changePeriod = (delta) => {
  const newDate = new Date(calendarViewDate.value)
  newDate.setMonth(newDate.getMonth() + delta)
  calendarViewDate.value = newDate
}

const selectDateFromCalendar = (date) => {
  currentWeekStart.value = getStartOfWeek(date)
  showCalendar.value = false
}

const isWeekSelected = (weekStartDate) => {
  if (!currentWeekStart.value) return false
  return formatDateISO(weekStartDate) === formatDateISO(currentWeekStart.value)
}

const isToday = (iso) => {
  const today = formatDateISO(new Date())
  return iso === today
}

const isTodayInCalendar = (date) => {
  const today = new Date()
  return date.getDate() === today.getDate() && 
         date.getMonth() === today.getMonth() && 
         date.getFullYear() === today.getFullYear()
}

const isLocked = (date) => store.getters['timetable/isLocked'](date)

const getAssignments = (shiftId, date) => {
  if (!timetable.value) return []
  return timetable.value.filter(t => 
    t.shiftId.toString() === shiftId.toString() && 
    t.date === date
  )
}

const getEmployeeName = (id) => {
  if (!employees.value) return 'Loading...'
  const emp = employees.value.find(e => e.id.toString() === id.toString())
  return emp ? emp.name : 'Unknown'
}

const refreshData = () => {
  store.dispatch('timetable/fetchTimetable')
}

const resetFilters = () => {
  selectedDept.value = 'all'
  initWeek()
  store.dispatch('timetable/fetchTimetable')
  showCalendar.value = false
}

const openAddModal = (shift, date) => {
  if (isLocked(date)) return
  modalShift.value = shift
  modalDate.value = date
  modalAssignment.value = null
  showModal.value = true
}

const openEditModal = (shift, date, assignment) => {
  if (isLocked(date)) return
  modalShift.value = shift
  modalDate.value = date
  modalAssignment.value = assignment
  showModal.value = true
}

onMounted(() => {
  initWeek()
  // Fetch all necessary dependencies to ensure grid renders even on direct page load
  store.dispatch('employees/fetchEmployees')
  store.dispatch('settings/fetchDepartments')
  store.dispatch('settings/fetchShifts')
  
  // --- [LIVE DEMO: UI FIX] ---
  store.dispatch('timetable/fetchPayrollPeriods') 
  
  refreshData()
})
</script> 

<style scoped>
.page-container { padding: 24px; }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 24px; font-weight: 700; color: var(--c-text-main); margin: 0; }

.toolbar-wrapper { margin-bottom: 24px; }
.toolbar-content { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; }

.filters-container { position: relative; min-height: 42px; }
.filters-dropdown-box { display: flex; flex-direction: column; }
.filters-row-1 { display: flex; align-items: center; gap: 12px; }

.form-select, .form-input {
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 8px 12px;
  font-size: 14px;
  color: #334155;
  outline: none;
  background-color: white;
  transition: all 0.2s;
}

.form-select:focus, .form-input:focus {
  border-color: var(--c-primary);
  box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.2);
}

/* CALENDAR POPOVER (Ported from DepartmentTimesheet) */
.calendar-anchor { position: relative; }

.date-picker-input-group {
  position: relative;
  display: flex;
  align-items: center;
}

.calendar-icon-btn {
  position: absolute;
  right: 12px;
  width: 18px;
  color: #64748b;
  cursor: pointer;
}

.calendar-popover {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  width: 320px;
  background: white;
  z-index: 1000;
  padding: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.allow-overflow { overflow: visible !important; z-index: 100; }

.calendar-header {
  margin-bottom: 12px;
  padding-bottom: 8px;
}

.nav-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-arrow {
  background: none;
  border: none;
  padding: 6px;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.nav-arrow:hover { background: #f1f5f9; }
.nav-icon { width: 18px; color: #64748b; }

.current-period {
  font-weight: 700;
  color: #1e293b;
  font-size: 15px;
}

.weekly-calendar-grid {
  display: flex;
  flex-direction: column;
}

.weekday-row {
  display: grid;
  grid-template-columns: 32px repeat(7, 1fr);
  margin-bottom: 4px;
}

.weekday-label {
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
}

.days-container {
  display: flex;
  flex-direction: column;
}

.calendar-row {
  display: grid;
  grid-template-columns: 32px repeat(7, 1fr);
  padding: 2px 0;
  border-radius: 6px;
  transition: all 0.2s;
  cursor: pointer;
}

.calendar-row:hover { background-color: #f1f5f9; }
.calendar-row.active-week { background-color: #e0f2fe; }

.week-number {
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
  color: #cbd5e1;
  border-right: 1px solid #f1f5f9;
}

.day-cell {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 500;
  color: #334155;
}

.not-current-month { color: #cbd5e1; }
.today { font-weight: 800; color: var(--c-primary); position: relative; }
.today::after {
  content: '';
  position: absolute;
  bottom: 4px;
  width: 4px;
  height: 4px;
  background-color: var(--c-primary);
  border-radius: 50%;
}

.calendar-row.active-week .day-cell { color: #0369a1; font-weight: 600; }
.calendar-row.active-week .week-number { color: #0369a1; font-weight: 700; }

.calendar-footer {
  border-top: 1px solid #f1f5f9;
  padding-top: 12px;
  margin-top: 12px;
}

.nav-btn-standard {
  padding: 0 10px;
  height: 100%;
  border: none;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}
.nav-btn-standard:hover { background-color: #f8fafc; color: var(--c-primary); }

.filter-select { height: 42px; min-width: 180px; }

.reload-btn {
  background-color: #64748b;
  color: white;
  padding: 8px 10px;
  height: 42px;
  border-radius: 6px;
}
.reload-btn:hover { background-color: #475569; }

.status-badge-standard {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.status-badge-standard.paid {
  background-color: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fee2e2;
}

/* Grid Styling - Match Table aesthetics */
.grid-wrapper {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.timetable-grid {
  display: grid;
  background-color: #e2e8f0; /* table border color */
  gap: 1px;
}

.grid-header-cell {
  background: #f8fafc; /* standard header bg */
  padding: 16px 12px;
  text-align: center;
  position: relative;
  border-bottom: 2px solid #e2e8f0;
}

.grid-header-cell.today {
  background: #f0f9ff;
}

.day-name {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
}

.day-date {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin-top: 4px;
}

.dept-separator {
  background: #f1f5f9;
  padding: 10px 16px;
  font-weight: 700;
  font-size: 12px;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-align: left;
}

.shift-label-column {
  background: white;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-right: 1px solid #f1f5f9;
}

.shift-title {
  font-weight: 700;
  color: #0f172a;
  font-size: 14px;
}

.shift-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.calendar-day-cell {
  background: white;
  padding: 12px;
  min-height: 110px;
  position: relative;
  transition: background-color 0.2s;
}

.calendar-day-cell:hover {
  background-color: #fbfcfe;
}

.is-locked-day {
  background-color: #fcfcfc;
}

.pill-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.name-pill {
  background-color: #dcfce7; /* soft green */
  color: #166534;
  padding: 6px 14px;
  border-radius: 9999px; /* Pill shape */
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  text-align: center;
  border: 1px solid #bbf7d0;
}

.name-pill:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  filter: brightness(0.98);
}

.placeholder-pill {
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  color: #94a3b8;
  height: 38px;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  margin-top: 4px;
  cursor: pointer;
}

.placeholder-pill:hover {
  border-color: var(--c-primary);
  color: var(--c-primary);
  background-color: #f0f9ff;
  border-style: solid;
}

.lock-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  color: #94a3b8;
}

.ml-2 { margin-left: 8px; }
.ml-3 { margin-left: 12px; }
.mr-1 { margin-right: 4px; }
.mt-6 { margin-top: 24px; }
.ml-auto { margin-left: auto; }
.spin { animation: spin 1s linear infinite; }
@keyframes spin { 100% { transform: rotate(360deg); } }
</style>
