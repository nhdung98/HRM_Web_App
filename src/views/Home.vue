<template>
  <div class="home-page">
    <div class="welcome-section card">
      <h1>Welcome to WorkforceHub Dashboard</h1>
      <p class="text-muted">
        Manage your team, track timekeeping, and streamline HR processes all in one intuitive platform. 
        Empower your workforce with better communication and efficient tools.
      </p>
      <div class="images-container">
        <img src="@/assets/office_workspace.png" alt="Office Workspace" class="welcome-img" />
        <img src="@/assets/team_collaboration.png" alt="Team Collaboration" class="welcome-img" />
      </div>
    </div>

    <div class="summary-grid">
      <SummaryCard 
        v-for="(stat, index) in stats" 
        :key="index"
        :title="stat.title"
        :value="stat.value"
        :icon="stat.icon"
        :color="stat.color"
      />
    </div>

    <div class="panels-grid">
      <div class="panel card">
        <div class="panel-header">
          <h2>Today's Timekeeping</h2>
          <span class="text-muted" style="font-size:12px;">{{ latestDateLabel }}</span>
        </div>

        <div class="panel-body tk-list">
          <p v-if="!timekeepingEntries.length" class="text-muted">No timekeeping data available.</p>

          <div v-for="entry in timekeepingEntries" :key="entry.id" class="tk-row">
            <div class="tk-left">
              <span class="tk-name">{{ entry.name }}</span>
              <span class="tk-dept text-muted">{{ entry.department }}</span>
            </div>
            <div class="tk-right">
              <span class="tk-time">{{ entry.clockIn }} – {{ entry.clockOut || '—' }}</span>
              <span :class="['tk-status', entry.late ? 'late' : 'ontm']">
                {{ entry.late ? 'Late' : 'On time' }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Announcements -->
      <div class="panel card">
        <div class="panel-header">
          <h2>Recent Announcements</h2>
          <button class="text-btn" @click="router.push({ name: 'announcements' })">View All</button>
        </div>
        <div class="panel-body news-list">
          <p v-if="!latestNews.length" class="text-muted">No recent announcements.</p>
          <div v-for="item in latestNews" :key="item.id" class="news-card">
            <div class="news-meta">
              <span class="news-category">{{ item.category }}</span>
              <span class="news-date text-muted">{{ formatNewsDate(item.date) }}</span>
            </div>
            <div class="news-title">{{ item.title }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'
import SummaryCard from '@/components/SummaryCard.vue'
import {
  UsersIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  BanknotesIcon
} from '@heroicons/vue/24/outline'

const store  = useStore()
const router = useRouter()

// ── Local-time ISO (avoids UTC shift in UTC+ timezones) ─────────────────────
const localISO = (d = new Date()) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
const todayISO  = localISO()
const thisMonth = todayISO.slice(0, 7)

// ── Helpers ──────────────────────────────────────────────────────────────────
const toMins = (str) => { const [h, m] = str.split(':').map(Number); return h * 60 + m }
const formatCurrency = (n) => Math.round(n).toLocaleString('vi-VN') + ' ₫'

const formatNewsDate = (iso) => {
  const [y, m, d] = iso.split('-')
  return `${d}/${m}/${y}`
}

// ── Store slices ─────────────────────────────────────────────────────────────
const employees      = computed(() => store.state.employees.list        || [])
const timetable      = computed(() => store.state.timetable.timetable   || [])
const shiftSettings  = computed(() => store.state.settings.shiftSettings || [])
const salarySettings = computed(() => store.state.settings.salarySettings || [])
const departments    = computed(() => store.state.settings.departments   || [])

// ── Attendance & News refs ───────────────────────────────────────────────────
const latestAttendance = ref([])
const latestNews       = ref([])

// Latest date that has timetable entries
const latestDate = computed(() => {
  const dates = timetable.value.map(t => t.date).sort()
  return dates[dates.length - 1] || todayISO
})

const latestDateLabel = computed(() => {
  const [y, m, d] = latestDate.value.split('-')
  return `${d}/${m}/${y}`
})

// Re-fetch attendance whenever latestDate resolves
watch(latestDate, async (date) => {
  try {
    const res = await fetch(`http://localhost:3000/attendance?date=${date}`)
    if (res.ok) latestAttendance.value = await res.json()
  } catch (e) { console.error(e) }
}, { immediate: true })

onMounted(async () => {
  if (employees.value.length === 0) store.dispatch('employees/fetchEmployees')
  store.dispatch('settings/fetchDepartments')
  store.dispatch('settings/fetchShifts')
  store.dispatch('settings/fetchSalarySettings')
  store.dispatch('timetable/fetchTimetable')
  // Fetch 2 latest news items (sort client-side — json-server v1 query params unreliable)
  try {
    const res = await fetch('http://localhost:3000/news')
    if (res.ok) {
      const all = await res.json()
      latestNews.value = all
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 2)
    }
  } catch (e) { console.error(e) }
})

// ── Timekeeping list for the panel ───────────────────────────────────────────
const timekeepingEntries = computed(() => {
  return latestAttendance.value.map(att => {
    const tt   = timetable.value.find(t => t.id === att.timetableId)
    const emp  = employees.value.find(e => String(e.id) === String(att.employeeId))
    const dept = departments.value.find(d => String(d.id) === String(emp?.departmentId))
    const shift = tt ? shiftSettings.value.find(s => String(s.id) === String(tt.shiftId)) : null
    const late = shift
      ? toMins(att.clockIn) > toMins(shift.startTime) + (shift.allowedLateMinutes ?? 15)
      : false
    return {
      id:         att.id,
      name:       emp?.name || 'Unknown',
      department: dept?.name || '—',
      clockIn:    att.clockIn,
      clockOut:   att.clockOut || null,
      late,
    }
  })
})

// ── Stat: Total Employees ────────────────────────────────────────────────────
const totalEmployees = computed(() =>
  employees.value.filter(e => e.status === 'active').length
)

// ── Stat: Total Shifts (latest date) ─────────────────────────────────────────
const totalShiftsToday = computed(() =>
  timetable.value.filter(t => t.date === latestDate.value).length
)

// ── Stat: Late Today (counts same date as the timekeeping panel) ─────────────
const lateToday = computed(() => {
  let count = 0
  timetable.value.filter(t => t.date === latestDate.value).forEach(tt => {
    const shift = shiftSettings.value.find(s => String(s.id) === String(tt.shiftId))
    if (!shift) return
    const att = latestAttendance.value.find(a => a.timetableId === tt.id)
    if (!att) return
    if (toMins(att.clockIn) > toMins(shift.startTime) + (shift.allowedLateMinutes ?? 15)) count++
  })
  return count
})

// ── Stat: Est. Salary ────────────────────────────────────────────────────────
const estSalary = computed(() => {
  const monthTT = timetable.value.filter(t => t.date.startsWith(thisMonth))
  let total = 0
  employees.value.forEach(emp => {
    const ss = salarySettings.value.find(
      s => String(s.departmentId) === String(emp.departmentId) && s.active
    )
    if (!ss) return
    const mins = monthTT
      .filter(t => String(t.employeeId) === String(emp.id))
      .reduce((acc, t) => {
        const sh = shiftSettings.value.find(s => String(s.id) === String(t.shiftId))
        return acc + (sh ? toMins(sh.endTime) - toMins(sh.startTime) : 0)
      }, 0)
    total += (mins / 60) * ss.hourlyWage
  })
  return formatCurrency(total)
})

// ── Stats array ───────────────────────────────────────────────────────────────
const stats = computed(() => [
  { title: 'Total Employees',                    value: totalEmployees.value.toLocaleString(),   icon: UsersIcon,               color: 'primary' },
  { title: `Total Shifts (${latestDateLabel.value})`, value: totalShiftsToday.value.toString(),   icon: DocumentTextIcon,        color: 'warning'    },
  { title: `Late (${latestDateLabel.value})`,    value: lateToday.value.toString(),              icon: ExclamationTriangleIcon,  color: 'danger'  },
  { title: `Est. Salary (${thisMonth})`,         value: estSalary.value,                         icon: BanknotesIcon,           color: 'success' },
])
</script>

<style scoped>
.home-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.welcome-section {
  padding: 32px;
  background: var(--c-surface);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome-section h1 {
  font-size: 28px;
  color: var(--c-text);
  margin: 0;
}

.welcome-section p {
  font-size: 16px;
  max-width: 800px;
  line-height: 1.5;
}

.images-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-top: 16px;
}

.welcome-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  transition: transform var(--transition-normal);
}

.welcome-img:hover {
  transform: translateY(-4px);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}

.panels-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 24px;
}

@media (max-width: 1024px) {
  .panels-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Timekeeping list (minimal additions) ── */
.tk-list {
  overflow-y: auto;
  max-height: 420px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 0;
}

.tk-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 24px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.12s;
}
.tk-row:last-child { border-bottom: none; }
.tk-row:hover { background: #f8fafc; }

.tk-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.tk-name { font-size: 14px; font-weight: 500; color: var(--c-text-main); }
.tk-dept { font-size: 12px; }

.tk-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
.tk-time   { font-size: 13px; font-weight: 500; color: var(--c-text-main); }
.tk-status { font-size: 12px; font-weight: 500; }
.tk-status.ontm { color: #16a34a; }
.tk-status.late { color: #d97706; }

/* ── News cards ───────────────────────────────────── */
.news-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 8px 0;
}

.news-card {
  padding: 14px 24px;
  border-bottom: 1px solid #f1f5f9;
  transition: background 0.12s;
  cursor: default;
}
.news-card:last-child { border-bottom: none; }
.news-card:hover { background: #f8fafc; }

.news-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
}

.news-category {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--c-primary);
  background: var(--c-primary-light);
  padding: 2px 8px;
  border-radius: 99px;
}

.news-date { font-size: 12px; }

.news-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--c-text-main);
  line-height: 1.4;
}

</style>
