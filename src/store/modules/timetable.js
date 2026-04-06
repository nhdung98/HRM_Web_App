const API_URL = 'http://localhost:3000';

const state = {
  timetable: [],
  payrollPeriods: [],
  loading: false,
  error: null
};

const mutations = {
  SET_LOADING(state, isLoading) {
    state.loading = isLoading;
  },
  SET_TIMETABLE(state, timetable) {
    state.timetable = timetable;
  },
  SET_PAYROLL_PERIODS(state, periods) {
    state.payrollPeriods = periods;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
  ADD_ASSIGNMENT(state, assignment) {
    state.timetable.push(assignment);
  },
  UPDATE_ASSIGNMENT(state, updated) {
    const idx = state.timetable.findIndex(t => t.id === updated.id);
    if (idx !== -1) {
      state.timetable.splice(idx, 1, updated);
    }
  },
  REMOVE_ASSIGNMENT(state, id) {
    state.timetable = state.timetable.filter(t => t.id !== id);
  }
};

// --- [LIVE DEMO] ---
const checkLocked = async (date) => {
  const resp = await fetch(`${API_URL}/payrollPeriods`);
  const periods = await resp.json();
  const month = date.substring(0, 7);
  const isActuallyLocked = periods.find(p => p.month === month)?.status === 'paid';
  if (isActuallyLocked) {
    throw new Error('This period is locked due to paid payroll.');
  }
};
// --------------------------

const actions = {
  async fetchTimetable({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/timetable`);
      if (!response.ok) throw new Error('Failed to fetch timetable');
      const data = await response.json();
      commit('SET_TIMETABLE', data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async fetchPayrollPeriods({ commit }) {
    try {
      const response = await fetch(`${API_URL}/payrollPeriods`);
      if (!response.ok) throw new Error('Failed to fetch payroll periods');
      const data = await response.json();
      commit('SET_PAYROLL_PERIODS', data);
    } catch (error) {
      console.error('Fetch payroll periods error:', error);
    }
  },

  async addAssignment({ commit }, payload) {
    // --- [LIVE DEMO] ---
    await checkLocked(payload.date);
    // --------------------

    try {
      const response = await fetch(`${API_URL}/timetable`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          id: Date.now().toString()
        })
      });
      if (!response.ok) throw new Error('Failed to add assignment');
      const data = await response.json();
      commit('ADD_ASSIGNMENT', data);
      return data;
    } catch (error) {
      console.error('Add assignment error:', error);
      throw error;
    }
  },

  async updateAssignment({ commit }, payload) {
    // --- [LIVE DEMO] ---
    await checkLocked(payload.date);
    // --------------------

    try {
      const response = await fetch(`${API_URL}/timetable/${payload.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Failed to update assignment');
      const data = await response.json();
      commit('UPDATE_ASSIGNMENT', data);
      return data;
    } catch (error) {
      console.error('Update assignment error:', error);
      throw error;
    }
  },

  async removeAssignment({ commit }, { id, date }) {
    // --- [LIVE DEMO] ---
    await checkLocked(date);
    // --------------------

    try {
      const response = await fetch(`${API_URL}/timetable/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to remove assignment');
      commit('REMOVE_ASSIGNMENT', id);
    } catch (error) {
      console.error('Remove assignment error:', error);
      throw error;
    }
  }
};

const getters = {
  isLocked: (state) => (date) => {
    if (!date) return false;
    const month = date.substring(0, 7); // "YYYY-MM"
    const period = state.payrollPeriods.find(p => p.month === month);
    return period ? period.status === 'paid' : false;
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
