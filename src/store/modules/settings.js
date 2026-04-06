const API_URL = 'http://localhost:3000';

const state = {
  departments: [],
  shiftSettings: [],
  salarySettings: [],
  loading: false,
  error: null
};

const mutations = {
  SET_LOADING(state, isLoading) {
    state.loading = isLoading;
  },
  SET_DEPARTMENTS(state, departments) {
    state.departments = departments;
  },
  SET_SHIFTS(state, shifts) {
    state.shiftSettings = shifts;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
  ADD_DEPARTMENT(state, department) {
    state.departments.push(department);
  },
  UPDATE_DEPARTMENT(state, updatedDept) {
    const idx = state.departments.findIndex(d => d.id === updatedDept.id);
    if (idx !== -1) {
      state.departments.splice(idx, 1, updatedDept);
    }
  },
  ADD_SHIFT(state, shift) {
    state.shiftSettings.push(shift);
  },
  UPDATE_SHIFT(state, updatedShift) {
    const idx = state.shiftSettings.findIndex(s => s.id === updatedShift.id);
    if (idx !== -1) {
      state.shiftSettings.splice(idx, 1, updatedShift);
    }
  },
  SET_SALARY_SETTINGS(state, settings) {
    state.salarySettings = settings;
  },
  ADD_SALARY_SETTING(state, setting) {
    state.salarySettings.push(setting);
  },
  UPDATE_SALARY_SETTING(state, updatedSetting) {
    const idx = state.salarySettings.findIndex(s => s.id === updatedSetting.id);
    if (idx !== -1) {
      state.salarySettings.splice(idx, 1, updatedSetting);
    }
  }
};

const actions = {
  async fetchDepartments({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/departments`);
      if (!response.ok) throw new Error('Failed to fetch departments');
      const data = await response.json();
      commit('SET_DEPARTMENTS', data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async addDepartment({ commit }, deptData) {
    try {
      const newDept = {
        ...deptData,
        id: Date.now().toString(), // Consistent String ID
        active: true
      };
      const response = await fetch(`${API_URL}/departments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDept)
      });
      if (!response.ok) throw new Error('Failed to add department');
      const data = await response.json();
      commit('ADD_DEPARTMENT', data);
      return data;
    } catch (error) {
      console.error('Add department error:', error);
      throw error;
    }
  },

  async updateDepartment({ commit }, deptData) {
    try {
      const response = await fetch(`${API_URL}/departments/${deptData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deptData)
      });
      if (!response.ok) throw new Error('Failed to update department');
      const data = await response.json();
      commit('UPDATE_DEPARTMENT', data);
      return data;
    } catch (error) {
      console.error('Update department error:', error);
      throw error;
    }
  },

  async toggleDepartmentStatus({ commit }, department) {
    try {
      const updatedDept = { ...department, active: !department.active };
      const response = await fetch(`${API_URL}/departments/${department.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: updatedDept.active })
      });
      if (!response.ok) throw new Error('Failed to toggle status');
      commit('UPDATE_DEPARTMENT', updatedDept);
    } catch (error) {
      console.error('Toggle status error:', error);
    }
  },

  async fetchShifts({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/shiftSettings`);
      if (!response.ok) throw new Error('Failed to fetch shifts');
      const data = await response.json();
      commit('SET_SHIFTS', data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async addShift({ commit }, shiftData) {
    try {
      const newShift = {
        ...shiftData,
        id: Date.now().toString(), // Consistent String ID
        active: true
      };
      const response = await fetch(`${API_URL}/shiftSettings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newShift)
      });
      if (!response.ok) throw new Error('Failed to add shift');
      const data = await response.json();
      commit('ADD_SHIFT', data);
      return data;
    } catch (error) {
      console.error('Add shift error:', error);
      throw error;
    }
  },

  async updateShift({ commit }, shiftData) {
    try {
      const response = await fetch(`${API_URL}/shiftSettings/${shiftData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shiftData)
      });
      if (!response.ok) throw new Error('Failed to update shift');
      const data = await response.json();
      commit('UPDATE_SHIFT', data);
      return data;
    } catch (error) {
      console.error('Update shift error:', error);
      throw error;
    }
  },

  async toggleShiftStatus({ commit }, shift) {
    try {
      const updatedShift = { ...shift, active: !shift.active };
      const response = await fetch(`${API_URL}/shiftSettings/${shift.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: updatedShift.active })
      });
      if (!response.ok) throw new Error('Failed to toggle status');
      commit('UPDATE_SHIFT', updatedShift);
    } catch (error) {
      console.error('Toggle status error:', error);
    }
  },
  
  async fetchSalarySettings({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/salarySettings`);
      if (!response.ok) throw new Error('Failed to fetch salary settings');
      const data = await response.json();
      commit('SET_SALARY_SETTINGS', data);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async addSalarySetting({ commit }, settingData) {
    try {
      const newSetting = {
        ...settingData,
        id: Date.now().toString(),
        active: true
      };
      const response = await fetch(`${API_URL}/salarySettings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSetting)
      });
      if (!response.ok) throw new Error('Failed to add salary setting');
      const data = await response.json();
      commit('ADD_SALARY_SETTING', data);
      return data;
    } catch (error) {
      console.error('Add salary setting error:', error);
      throw error;
    }
  },

  async updateSalarySetting({ commit }, settingData) {
    try {
      const response = await fetch(`${API_URL}/salarySettings/${settingData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settingData)
      });
      if (!response.ok) throw new Error('Failed to update salary setting');
      const data = await response.json();
      commit('UPDATE_SALARY_SETTING', data);
      return data;
    } catch (error) {
      console.error('Update salary setting error:', error);
      throw error;
    }
  },

  async toggleSalaryStatus({ commit }, setting) {
    try {
      const updatedSetting = { ...setting, active: !setting.active };
      const response = await fetch(`${API_URL}/salarySettings/${setting.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: updatedSetting.active })
      });
      if (!response.ok) throw new Error('Failed to toggle status');
      commit('UPDATE_SALARY_SETTING', updatedSetting);
    } catch (error) {
      console.error('Toggle status error:', error);
    }
  }
};

const getters = {
  activeDepartments: (state) => state.departments.filter(d => d.active),
  getDepartmentById: (state) => (id) => state.departments.find(d => d.id === id)
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
