import { 
  getStartOfWeek, 
  getEndOfWeek, 
  formatDateISO, 
  getDatesInRange 
} from '@/utils/date-helpers';

const API_URL = 'http://localhost:3000';

// Helper to calculate status based on clock times and shift settings
const getAttendanceStatus = (attendance, shift) => {
  if (!attendance) return 'missing';
  
  const { clockIn, clockOut } = attendance;
  const { startTime, endTime, allowedLateMinutes, allowedEarlyLeaveMinutes } = shift;

  // Convert HH:mm to minutes from midnight
  const toMins = (str) => {
    const [h, m] = str.split(':').map(Number);
    return h * 60 + m;
  };

  const clockInMins = toMins(clockIn);
  const clockOutMins = toMins(clockOut);
  const shiftStartMins = toMins(startTime);
  const shiftEndMins = toMins(endTime);

  // Adjusted: Exactly on the shift time (manually corrected)
  if (clockIn === startTime && clockOut === endTime) return 'adjusted';

  const isLate = clockInMins > (shiftStartMins + allowedLateMinutes);
  const isEarlyLeave = clockOutMins < (shiftEndMins - allowedEarlyLeaveMinutes);

  if (isLate || isEarlyLeave) return 'late';
  
  return 'on-time';
};

const state = {
  attendanceRecords: [],
  timetable: [],
  shiftSettings: [],
  departments: [],
  loading: false,
  filters: {
    departmentId: 'all',      // Default to "All department"
    search: '',
    currentDate: new Date(),
    view: 'weekly'
  }
};

const mutations = {
  SET_LOADING(state, isLoading) {
    state.loading = isLoading;
  },
  SET_RECORDS(state, { attendance, timetable, shiftSettings, departments }) {
    state.attendanceRecords = attendance;
    state.timetable = timetable;
    state.shiftSettings = shiftSettings;
    state.departments = departments;
  },
  SET_FILTER(state, { key, value }) {
    if (key in state.filters) {
      state.filters[key] = value;
    }
  }
};

const actions = {
  async fetchAttendance({ commit, state }) {
    commit('SET_LOADING', true);
    try {
      const date = state.filters.currentDate;
      let start, end;

      if (state.filters.view === 'weekly') {
        start = getStartOfWeek(date);
        end = getEndOfWeek(date);
      } else {
        start = new Date(date.getFullYear(), date.getMonth(), 1);
        end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      }

      const startStr = formatDateISO(start);
      const endStr = formatDateISO(end);

      // Fetch all required collections
      const [attRes, ttRes, shiftRes, deptRes] = await Promise.all([
        fetch(`${API_URL}/attendance?date_gte=${startStr}&date_lte=${endStr}`),
        fetch(`${API_URL}/timetable?date_gte=${startStr}&date_lte=${endStr}`),
        fetch(`${API_URL}/shiftSettings`),
        fetch(`${API_URL}/departments`)
      ]);

      const attendance = await attRes.json();
      const timetable = await ttRes.json();
      const shiftSettings = await shiftRes.json();
      const departments = await deptRes.json();
      
      commit('SET_RECORDS', { attendance, timetable, shiftSettings, departments });
    } catch (error) {
      console.error('Fetch attendance error:', error);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  updateFilter({ commit, dispatch }, payload) {
    commit('SET_FILTER', payload);
    if (['currentDate', 'view', 'departmentId'].includes(payload.key)) {
      dispatch('fetchAttendance');
    }
  },

  async updateAttendanceRecord({ commit, dispatch }, record) {
    try {
      // If record has no ID, it's a new check-in (POST), otherwise PUT
      const method = record.id ? 'PUT' : 'POST';
      const url = record.id ? `${API_URL}/attendance/${record.id}` : `${API_URL}/attendance`;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (!response.ok) throw new Error('Failed to update attendance');
      dispatch('fetchAttendance');
    } catch (error) {
      console.error('Update attendance error:', error);
    }
  }
};

const getters = {
  transformedAttendance: (state, getters, rootState, rootGetters) => {
    const { attendanceRecords, timetable, shiftSettings, filters } = state;
    const employees = rootState.employees.list;
    const date = filters.currentDate;

    // 1. Filter employees by department and search
    let targetEmployees = employees.filter(emp => {
      const matchDept = filters.departmentId === 'all' || emp.departmentId === Number(filters.departmentId);
      const matchSearch = emp.name.toLowerCase().includes(filters.search.toLowerCase());
      return matchDept && matchSearch;
    });

    // 2. Determine columns/dates
    let columns = [];
    if (filters.view === 'weekly') {
      const start = getStartOfWeek(date);
      const end = getEndOfWeek(date);
      columns = getDatesInRange(start, end);
    } else {
      const start = new Date(date.getFullYear(), date.getMonth(), 1);
      const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      columns = getDatesInRange(start, end);
    }

    // 3. Map to employee rows
    return targetEmployees.map(emp => {
      const row = { 
        id: emp.id, 
        employee: emp.name,
        employeeId: emp.employeeId
      };
      
      columns.forEach(d => {
        const dateStr = formatDateISO(d);
        const isLocked = rootGetters['payroll/isLocked'](d);

        // Find timetable entry for this employee on this date
        const ttEntry = timetable.find(t => t.employeeId === emp.id && t.date === dateStr);
        
        if (ttEntry) {
          const shift = shiftSettings.find(s => s.id === ttEntry.shiftId);
          const attRecord = attendanceRecords.find(a => a.timetableId === ttEntry.id);
          
          const status = getAttendanceStatus(attRecord, shift);
          
          row[dateStr] = {
            id: attRecord?.id || null,
            time: attRecord ? `${attRecord.clockIn} - ${attRecord.clockOut}` : null,
            status: status,
            isLocked: isLocked,
            timetableId: ttEntry.id,
            shiftInfo: shift,
            raw: attRecord || { employeeId: emp.id, timetableId: ttEntry.id, date: dateStr, clockIn: '', clockOut: '' }
          };
        } else {
          // No shift scheduled
          row[dateStr] = {
            status: 'off',
            isLocked: isLocked
          };
        }
      });
      
      return row;
    });
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
