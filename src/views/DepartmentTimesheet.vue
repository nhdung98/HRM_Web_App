<template>
  <div class="page-container" :class="{ 'loading-overlay': loading }">
    <div class="page-header">
      <h1 class="page-title">Department Timesheet</h1>
    </div>

    <div class="toolbar-wrapper" :class="{ 'allow-overflow': showCalendar }">
      <div class="toolbar-content" :class="{ 'allow-overflow': showCalendar }">
        <div class="filters-wrapper" :class="{ 'allow-overflow': showCalendar }">
          <select
            class="form-select bg-white"
            v-model="selectedDepartmentId"
          >
            <option value="" disabled hidden>Choose department</option>
            <option value="all">All department</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">
              {{ dept.name }}
            </option>
          </select>

          <select class="form-select bg-white" v-model="selectedView">
            <option value="weekly">Weekly View</option>
            <option value="monthly">Monthly View</option>
          </select>

          <div class="calendar-anchor">
            <div class="date-picker-input-group" @click="showCalendar = !showCalendar">
              <input
                type="text"
                class="form-input bg-white cursor-pointer"
                :value="displayPeriod"
                readonly
              />
              <CalendarIcon class="calendar-icon-btn" />
            </div>

            <!-- Calendar Popover (Now anchored to its container) -->
            <div v-if="showCalendar" class="calendar-popover card">
              <div class="calendar-header">
                <div class="nav-controls">
                  <button class="nav-arrow" @click="changePeriod(-1)"><ChevronLeftIcon class="nav-icon" /></button>
                  <span class="current-period">{{ formatHeaderLabel }}</span>
                  <button class="nav-arrow" @click="changePeriod(1)"><ChevronRightIcon class="nav-icon" /></button>
                </div>
              </div>

              <!-- Monthly View Picker (T1-T12) -->
              <div v-if="selectedView === 'monthly'" class="month-grid">
                <button 
                  v-for="(m, idx) in months" 
                  :key="m" 
                  class="month-btn"
                  :class="{ 'active': currentDate.getMonth() === idx && currentDate.getFullYear() === calendarViewDate.getFullYear() }"
                  @click="selectMonth(idx)"
                >
                  {{ m }}
                </button>
              </div>

              <!-- Weekly View Picker (Full Calendar Grid) -->
              <div v-else class="weekly-calendar-grid">
                <!-- Weekday Labels -->
                <div class="weekday-row">
                  <div class="weekday-label empty"></div>
                  <div v-for="day in ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']" :key="day" class="weekday-label">
                    {{ day }}
                  </div>
                </div>
                
                <!-- Calendar Rows -->
                <div class="days-container">
                  <div 
                    v-for="(week, weekIdx) in calendarGrid" 
                    :key="weekIdx" 
                    class="calendar-row"
                    :class="{ 'active-week': isWeekSelected(week[0].date) }"
                    @click="selectDateFromCalendar(week[0].date)"
                  >
                    <!-- Week Number Column -->
                    <div class="week-number">{{ getWeekNumber(week[0].date) }}</div>
                    
                    <!-- Day Columns -->
                    <div 
                      v-for="day in week" 
                      :key="day.date.toISOString()" 
                      class="day-cell"
                      :class="{ 
                        'not-current-month': !day.isCurrentMonth,
                        'today': isToday(day.date)
                      }"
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

          <button class="btn btn-primary" @click="applyFilters">Filter</button>

          <button class="btn-reset" title="Reset Filters" @click="resetFilters">
            <ArrowPathIcon class="icon-sm" />
          </button>
        </div>
      </div>
    </div>

    <div class="legend-container mt-4 pt-4 border-top">
        <div class="legend-item" v-if="isAnyDayLocked">
          <LockClosedIcon class="w-4 text-gray-400" />
          Period Locked
        </div>
        <div class="legend-item">
          <span class="status-badge success"></span>
          On Time
        </div>
        <div class="legend-item">
          <span class="status-badge warning"></span>
          Late / Early Leave
        </div>
        <div class="legend-item">
          <span class="status-badge info"></span>
          Adjusted
        </div>
        <div class="legend-item">
          <span class="status-badge absent"></span>
          Missing (Absent)
        </div>
      </div>

    <!-- Table Container with Horizontal Scroll -->
    <div class="table-scroll-wrapper">
      <DataTable :columns="columns" :data="attendanceData" :itemsPerPage="20">
        <!-- Dynamic slot for each date column -->
        <template v-for="col in columns" :key="col.key" #[`cell-${col.key}`]="{ item }">
          <template v-if="col.key !== 'employee'">
            <div 
              v-if="item[col.key] && item[col.key].status !== 'off'" 
              :class="['status-badge', item[col.key].status, { 'clickable': !item[col.key].isLocked }]"
              @click="openEditModal(item, col.key)"
            >
              <LockClosedIcon v-if="item[col.key].isLocked" class="icon-xs mr-1" />
              <span v-if="item[col.key].time">{{ item[col.key].time }}</span>
              <span v-else-if="item[col.key].status === 'missing'">Missing</span>
              <span v-else-if="item[col.key].status === 'off'">-</span>
            </div>
            <div 
              v-else 
              class="empty-cell"
            >
              <span>-</span>
            </div>
          </template>
        </template>
      </DataTable>
    </div>

    <!-- Edit Attendance Modal -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="modal-card card">
        <div class="modal-header">
          <h3 class="text-lg font-bold">Adjust Attendance</h3>
          <button class="close-btn" @click="showEditModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="editingRecord.isLocked" class="alert alert-warning mb-4">
            <LockClosedIcon class="w-5 mr-2" />
            This record is locked because payroll has been paid.
          </div>
          
          <div class="form-group mb-4">
            <label class="form-label">Employee</label>
            <input type="text" class="form-input w-full bg-light" :value="editingRecord.employeeName" readonly />
          </div>

          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">Date</label>
              <input type="text" class="form-input w-full bg-light" :value="editingRecord.date" readonly />
            </div>
            <div class="form-group">
              <label class="form-label">Shift</label>
              <input type="text" class="form-input w-full bg-light" :value="editingRecord.shiftName" readonly />
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Clock In (Shift: {{ editingRecord.shiftStart }})</label>
              <input 
                type="time" 
                class="form-input w-full" 
                v-model="editForm.clockIn" 
                :disabled="editingRecord.isLocked"
              />
            </div>
            <div class="form-group">
              <label class="form-label">Clock Out (Shift: {{ editingRecord.shiftEnd }})</label>
              <input 
                type="time" 
                class="form-input w-full" 
                v-model="editForm.clockOut" 
                :disabled="editingRecord.isLocked"
              />
            </div>
          </div>
          
          <div class="alert alert-info mt-4">
            <p class="text-xs text-muted">Status will be automatically computed based on shift rules and 15m tolerance.</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="showEditModal = false">Cancel</button>
          <button 
            v-if="!editingRecord.isLocked"
            class="btn btn-primary" 
            @click="saveAttendance"
          >Save Changes</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { 
  PlusIcon, 
  ChevronLeftIcon, 
  ChevronRightIcon, 
  CalendarIcon,
  ArrowPathIcon,
  LockClosedIcon
} from '@heroicons/vue/24/outline'
import DataTable from '@/components/DataTable.vue'
import { 
  getStartOfWeek, 
  getEndOfWeek, 
  getDatesInRange, 
  formatDateISO, 
  formatWeekLabel, 
  formatMonthLabel,
  getDayOfWeekName,
  getWeekNumber
} from '@/utils/date-helpers'

const store = useStore()

// --- Shared State (Sync with Vuex) ---
const departments = computed(() => store.state.attendance.departments)

const selectedDepartmentId = computed({
  get: () => store.state.attendance.filters.departmentId,
  set: (val) => store.dispatch('attendance/updateFilter', { key: 'departmentId', value: val })
})

const selectedView = computed({
  get: () => store.state.attendance.filters.view,
  set: (val) => store.dispatch('attendance/updateFilter', { key: 'view', value: val })
})

const searchKeyword = computed({
  get: () => store.state.attendance.filters.search,
  set: (val) => store.dispatch('attendance/updateFilter', { key: 'search', value: val })
})

const currentDate = computed(() => {
  const d = store.state.attendance.filters.currentDate
  return d instanceof Date ? d : new Date(d)
})

const displayPeriod = computed(() => {
  if (selectedView.value === 'weekly') {
    return formatWeekLabel(currentDate.value)
  }
  return formatMonthLabel(currentDate.value)
})

// --- UI / Local State ---
const showCalendar = ref(false)
const calendarViewDate = ref(new Date(currentDate.value))

// --- Edit Modal State ---
const showEditModal = ref(false)
const editingRecord = ref({})
const editForm = ref({
  clockIn: '',
  clockOut: ''
})

// Sync calendar view when popover opens
watch(showCalendar, (isOpen) => {
  if (isOpen) {
    calendarViewDate.value = new Date(currentDate.value)
  }
})

// --- Data Fetching ---
onMounted(async () => {
  if (store.state.employees.list.length === 0) {
    await store.dispatch('employees/fetchEmployees')
  }
  store.dispatch('payroll/fetchPayroll')
  store.dispatch('attendance/fetchAttendance')
})

const attendanceData = computed(() => store.getters['attendance/transformedAttendance'])
const loading = computed(() => store.state.attendance.loading)
const isAnyDayLocked = computed(() => {
  return attendanceData.value.some(row => 
    Object.values(row).some(cell => cell && cell.isLocked)
  )
})

// --- Dynamic Columns ---
const columns = computed(() => {
  const cols = [
    { key: 'employee', label: 'Employee', align: 'left' }
  ]
  
  let dates = []
  if (selectedView.value === 'weekly') {
    const start = getStartOfWeek(currentDate.value)
    const end = getEndOfWeek(currentDate.value)
    dates = getDatesInRange(start, end)
  } else {
    const start = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth(), 1)
    const end = new Date(currentDate.value.getFullYear(), currentDate.value.getMonth() + 1, 0)
    dates = getDatesInRange(start, end)
  }

  dates.forEach(d => {
    const dayName = getDayOfWeekName(d)
    const dayMonth = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`
    cols.push({
      key: formatDateISO(d),
      label: `${dayName} - ${dayMonth}`,
      align: 'center'
    })
  })

  return cols
})

// --- Calendar Logic ---
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const calendarGrid = computed(() => {
  const year = calendarViewDate.value.getFullYear()
  const month = calendarViewDate.value.getMonth()
  
  // First day of viewing month
  const firstDayOfMonth = new Date(year, month, 1)
  // Monday of the week containing the first day
  const startDay = getStartOfWeek(firstDayOfMonth)
  
  const grid = []
  let currentDay = new Date(startDay)
  
  // Generate 6 weeks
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

const isWeekSelected = (weekStartDate) => {
  const selectedStart = getStartOfWeek(currentDate.value)
  return formatDateISO(weekStartDate) === formatDateISO(selectedStart)
}

const isToday = (date) => {
  const today = new Date()
  return date.getDate() === today.getDate() && 
         date.getMonth() === today.getMonth() && 
         date.getFullYear() === today.getFullYear()
}

const formatHeaderLabel = computed(() => {
  if (selectedView.value === 'monthly') {
    return calendarViewDate.value.getFullYear()
  }
  return formatMonthLabel(calendarViewDate.value)
})

const changePeriod = (delta) => {
  const newDate = new Date(calendarViewDate.value)
  if (selectedView.value === 'monthly') {
    newDate.setFullYear(newDate.getFullYear() + delta)
  } else {
    newDate.setMonth(newDate.getMonth() + delta)
  }
  calendarViewDate.value = newDate
}

const selectMonth = (index) => {
  const newDate = new Date(calendarViewDate.value.getFullYear(), index, 1)
  store.dispatch('attendance/updateFilter', { key: 'currentDate', value: newDate })
  showCalendar.value = false
}

const selectDateFromCalendar = (date) => {
  store.dispatch('attendance/updateFilter', { key: 'currentDate', value: date })
  showCalendar.value = false
}

const applyFilters = () => {
  store.dispatch('attendance/fetchAttendance')
  showCalendar.value = false
}

const resetFilters = () => {
  selectedDepartmentId.value = 'all'
  selectedView.value = 'weekly'
  calendarViewDate.value = new Date()
  store.dispatch('attendance/updateFilter', { key: 'currentDate', value: new Date() })
  store.dispatch('attendance/fetchAttendance')
  showCalendar.value = false
}

// --- Editing Logic ---
const openEditModal = (row, dateStr) => {
  const cell = row[dateStr]
  if (!cell || cell.status === 'off') return

  editingRecord.value = {
    ...cell.raw,
    employeeName: row.employee,
    isLocked: cell.isLocked,
    shiftName: cell.shiftInfo.name,
    shiftStart: cell.shiftInfo.startTime,
    shiftEnd: cell.shiftInfo.endTime
  }
  
  editForm.value = {
    clockIn: cell.raw ? cell.raw.clockIn : '',
    clockOut: cell.raw ? cell.raw.clockOut : ''
  }
  
  showEditModal.value = true
}

const saveAttendance = async () => {
  const updatedRecord = {
    ...editingRecord.value,
    clockIn: editForm.value.clockIn,
    clockOut: editForm.value.clockOut
  }
  
  // Cleanup UI-only fields
  delete updatedRecord.employeeName
  delete updatedRecord.isLocked
  delete updatedRecord.shiftName
  delete updatedRecord.shiftStart
  delete updatedRecord.shiftEnd
  
  await store.dispatch('attendance/updateAttendanceRecord', updatedRecord)
  showEditModal.value = false
}
</script>

<<style scoped>
.page-container { padding: 24px; }
.border-top { border-top: 1px solid #f1f5f9; }
.mt-4 { margin-top: 16px; }
.pt-4 { padding-top: 16px; }
.mt-3 { margin-top: 12px; }
.pt-3 { padding-top: 12px; }
.mb-4 { margin-bottom: 16px; }
.mr-1 { margin-right: 4px; }
.mr-2 { margin-right: 8px; }

.legend-container { display: flex; gap: 24px; align-items: center; flex-wrap: wrap; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #64748b; font-weight: 500; }
.legend-item .status-badge { width: 12px; height: 12px; padding: 0; min-height: 12px; }

.clickable { cursor: pointer; transition: transform 0.1s; }
.clickable:hover { transform: scale(1.02); }

/* CALENDAR POPOVER */
.calendar-anchor { position: relative; }
.date-picker-input-group { position: relative; display: flex; align-items: center; }
.calendar-icon-btn { position: absolute; right: 12px; width: 18px; color: #64748b; cursor: pointer; }
.calendar-popover {
  position: absolute; top: calc(100% + 8px); left: 0; width: 320px;
  background: white; z-index: 1000; padding: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
  border-radius: 12px; border: 1px solid #e2e8f0;
}
.allow-overflow { overflow: visible !important; z-index: 100; }
.calendar-header { margin-bottom: 12px; padding-bottom: 8px; }
.nav-controls { display: flex; justify-content: space-between; align-items: center; }
.nav-arrow { background: none; border: none; padding: 6px; cursor: pointer; border-radius: 6px; display: flex; align-items: center; justify-content: center; }
.nav-arrow:hover { background: #f1f5f9; }
.nav-icon { width: 18px; color: #64748b; }
.current-period { font-weight: 700; color: #1e293b; font-size: 15px; }

.weekly-calendar-grid { display: flex; flex-direction: column; }
.weekday-row { display: grid; grid-template-columns: 32px repeat(7, 1fr); margin-bottom: 4px; }
.weekday-label { text-align: center; font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase; }
.days-container { display: flex; flex-direction: column; }
.calendar-row { display: grid; grid-template-columns: 32px repeat(7, 1fr); padding: 2px 0; border-radius: 6px; transition: all 0.2s; cursor: pointer; }
.calendar-row:hover { background-color: #f1f5f9; }
.calendar-row.active-week { background-color: #e0f2fe; }
.week-number { display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; color: #cbd5e1; border-right: 1px solid #f1f5f9; }
.day-cell { height: 32px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; color: #334155; }
.not-current-month { color: #cbd5e1; }
.today { font-weight: 800; color: var(--c-primary); position: relative; }
.today::after { content: ''; position: absolute; bottom: 4px; width: 4px; height: 4px; background-color: var(--c-primary); border-radius: 50%; }
.calendar-row.active-week .day-cell { color: #0369a1; font-weight: 600; }
.calendar-row.active-week .week-number { color: #0369a1; font-weight: 700; }

.month-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.month-btn { padding: 10px 4px; background: transparent; border: 1px solid transparent; border-radius: 8px; color: #64748b; font-weight: 600; font-size: 13px; transition: all 0.2s; cursor: pointer; }
.month-btn:hover { background-color: #f8fafc; color: var(--c-primary); }
.month-btn.active { background-color: var(--c-primary); color: white; }

.table-scroll-wrapper { background: white; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; position: relative; }
:deep(.data-table th:first-child), :deep(.data-table td:first-child) { 
  position: sticky; left: 0; z-index: 20; background-color: white; min-width: 200px; 
  border-right: 2px solid #f1f5f9; 
}
:deep(.data-table th:first-child) { z-index: 30; background-color: #f8fafc; }
.empty-cell { color: #cbd5e1; font-size: 12px; display: flex; align-items: center; justify-content: center; }
.loading-overlay { opacity: 0.7; pointer-events: none; }
.cursor-pointer { cursor: pointer; }

/* MODAL unique styles */
.modal-card { width: 100%; max-width: 450px; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1); }
.bg-light { background-color: #f8fafc !important; }
.grid { display: grid; }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.gap-4 { gap: 16px; }
.alert-warning { background: #fffbeb; border: 1px solid #fef3c7; color: #92400e; padding: 12px; border-radius: 8px; display: flex; align-items: center; font-size: 13px; }
.text-lg { font-size: 18px; font-weight: 700; }
</style>