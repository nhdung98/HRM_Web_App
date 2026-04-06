const API_URL = 'http://localhost:3000';

const state = {
  periods: [], // Array of { id, month, status }
  loading: false
};

const mutations = {
  SET_LOADING(state, isLoading) {
    state.loading = isLoading;
  },
  SET_PERIODS(state, periods) {
    state.periods = periods;
  },
  UPDATE_PERIOD(state, updatedPeriod) {
    const idx = state.periods.findIndex(p => p.id === updatedPeriod.id);
    if (idx !== -1) {
      state.periods.splice(idx, 1, updatedPeriod);
    } else {
      state.periods.push(updatedPeriod);
    }
  }
};

const actions = {
  async fetchPayroll({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/payrollPeriods`);
      if (!response.ok) throw new Error('Failed to fetch payroll periods');
      const data = await response.json();
      commit('SET_PERIODS', data);
    } catch (error) {
      console.error('Fetch payroll error:', error);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async markAsPaid({ commit }, month) {
    try {
      const periodId = month; // Monthly ID format like '2026-03'
      const response = await fetch(`${API_URL}/payrollPeriods/${periodId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'paid' })
      });
      
      if (!response.ok) {
        // If the period record doesn't exist yet, we create it
        if (response.status === 404) {
          const createResponse = await fetch(`${API_URL}/payrollPeriods`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: periodId, month, status: 'paid' })
          });
          if (createResponse.ok) {
            const newData = await createResponse.json();
            commit('UPDATE_PERIOD', newData);
          }
        }
      } else {
        const data = await response.json();
        commit('UPDATE_PERIOD', data);
      }
    } catch (error) {
      console.error('Update payroll error:', error);
    }
  }
};

const getters = {
  isLocked: (state) => (dateOrMonth) => {
    let monthStr;
    if (dateOrMonth instanceof Date) {
      monthStr = dateOrMonth.toISOString().substring(0, 7); // 'YYYY-MM'
    } else {
      monthStr = `${dateOrMonth}`.substring(0, 7);
    }
    
    const period = state.periods.find(p => p.month === monthStr);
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
