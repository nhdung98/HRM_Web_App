const API_URL = 'http://localhost:3000';

const state = {
  list: [],
  loading: false,
  error: null,
  filters: {
    status: 'active',
    employmentType: '',
    departmentId: 'all',
    search: ''
  },
  activeFilters: {
    status: 'active',
    employmentType: '',
    departmentId: 'all',
    search: ''
  },
  pagination: {
    currentPage: 1,
    itemsPerPage: 5,
    totalItems: 0
  }
};

const mutations = {
  SET_LOADING(state, isLoading) {
    state.loading = isLoading;
  },
  SET_EMPLOYEES(state, employees) {
    state.list = employees;
  },
  SET_ERROR(state, error) {
    state.error = error;
  },
  SET_FILTERS(state, filters) {
    state.filters = { ...state.filters, ...filters };
  },
  APPLY_FILTERS(state) {
    state.activeFilters = { ...state.filters };
    state.pagination.currentPage = 1;
  },
  RESET_FILTERS(state) {
    const defaultFilters = {
      status: 'active',
      employmentType: '',
      departmentId: 'all',
      search: ''
    };
    state.filters = { ...defaultFilters };
    state.activeFilters = { ...defaultFilters };
    state.pagination.currentPage = 1;
  },
  SET_PAGE(state, page) {
    state.pagination.currentPage = page;
  },
  ADD_EMPLOYEE(state, employee) {
    state.list.push(employee);
  },
  UPDATE_EMPLOYEE(state, updatedEmployee) {
    const index = state.list.findIndex(e => e.id === updatedEmployee.id);
    if (index !== -1) {
      state.list[index] = updatedEmployee;
    }
  },
  DELETE_EMPLOYEE(state, employeeId) {
    state.list = state.list.filter(e => e.id !== employeeId);
  }
};

const actions = {
  async fetchEmployees({ commit }) {
    commit('SET_LOADING', true);
    commit('SET_ERROR', null);
    try {
      // Fetch all employees and filter/paginate client-side to be robust against json-server version differences
      const response = await fetch(`${API_URL}/employees`);
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      
      // json-server v1 returns { data: [] } if paginated, but since we didn't pass _page it returns an array
      const list = Array.isArray(data) ? data : data.data || [];
      commit('SET_EMPLOYEES', list);
    } catch (error) {
      commit('SET_ERROR', error.message);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async addEmployee({ commit, state }, employeeData) {
    try {
      // 1. Check for duplicate employeeId in local state
      if (state.list.some(e => e.employeeId === employeeData.employeeId)) {
        return { success: false, error: 'Employee ID is already assigned to another employee' };
      }

      const response = await fetch(`${API_URL}/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      if (!response.ok) throw new Error('Failed to add employee');
      const newEmployee = await response.json();
      commit('ADD_EMPLOYEE', newEmployee);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async editEmployee({ commit, state }, employeeData) {
    try {
      // 1. Check for duplicate employeeId in local state (excluding the employee being edited)
      if (state.list.some(e => e.employeeId === employeeData.employeeId && e.id !== employeeData.id)) {
        return { success: false, error: 'Employee ID is already assigned to another employee' };
      }

      const response = await fetch(`${API_URL}/employees/${employeeData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeData)
      });
      if (!response.ok) throw new Error('Failed to update employee');
      const updatedEmployee = await response.json();
      commit('UPDATE_EMPLOYEE', updatedEmployee);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async terminateEmployee({ commit, state }, employeeId) {
    const employee = state.list.find(e => e.id === employeeId);
    if (!employee) return { success: false, error: 'Employee not found' };
    
    try {
      const response = await fetch(`${API_URL}/employees/${employeeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'terminated' })
      });
      if (!response.ok) throw new Error('Failed to terminate employee');
      const updatedEmployee = await response.json();
      commit('UPDATE_EMPLOYEE', updatedEmployee);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async updateEmployeeDepartment({ commit }, { employeeId, departmentId }) {
    try {
      const response = await fetch(`${API_URL}/employees/${employeeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ departmentId })
      });
      if (!response.ok) throw new Error('Failed to update department');
      const updatedEmployee = await response.json();
      commit('UPDATE_EMPLOYEE', updatedEmployee);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async deleteEmployee({ commit }, employeeId) {
    try {
      const response = await fetch(`${API_URL}/employees/${employeeId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete employee');
      commit('DELETE_EMPLOYEE', employeeId);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async approveOnboarding({ dispatch }, { userId, employeeData, notificationId }) {
    try {
      // 1. Create employee record linked to the user
      const empRes = await dispatch('addEmployee', { 
        ...employeeData, 
        userId
      });
      if (!empRes.success) throw new Error(empRes.error);

      // 2. Update User status to active
      const userRes = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' })
      });
      if (!userRes.ok) throw new Error('Failed to update user status');

      // 3. Mark notification as read
      if (notificationId) {
        await dispatch('notifications/markAsRead', notificationId, { root: true });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Approve onboarding error:', error);
      return { success: false, error: error.message };
    }
  },

  async rejectOnboarding({ dispatch }, { userId, notificationId }) {
    try {
      // 1. Update User status to rejected
      const userRes = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'rejected' })
      });
      if (!userRes.ok) throw new Error('Failed to reject user');

      // 2. Mark notification as read
      if (notificationId) {
        await dispatch('notifications/markAsRead', notificationId, { root: true });
      }
      
      return { success: true };
    } catch (error) {
      console.error('Reject onboarding error:', error);
      return { success: false, error: error.message };
    }
  }
};

const getters = {
  filteredEmployees: (state) => {
    let result = [...state.list];
    
    if (state.activeFilters.status) {
      result = result.filter(e => e.status === state.activeFilters.status);
    }
    if (state.activeFilters.employmentType) {
      result = result.filter(e => e.employmentType === state.activeFilters.employmentType);
    }
    if (state.activeFilters.departmentId && state.activeFilters.departmentId !== 'all') {
      const targetId = state.activeFilters.departmentId.toString();
      result = result.filter(e => e.departmentId?.toString() === targetId);
    }
    if (state.activeFilters.search) {
      const q = state.activeFilters.search.toLowerCase();
      result = result.filter(e => 
        e.name?.toLowerCase().includes(q) || 
        e.employeeId?.toLowerCase().includes(q) || 
        e.phone?.toLowerCase().includes(q)
      );
    }
    
    return result;
  },
  
  paginatedEmployees: (state, getters) => {
    const allFiltered = getters.filteredEmployees;
    const start = (state.pagination.currentPage - 1) * state.pagination.itemsPerPage;
    const end = start + state.pagination.itemsPerPage;
    return allFiltered.slice(start, end);
  },
  
  totalFiltered: (state, getters) => {
    return getters.filteredEmployees.length;
  },

  totalPages: (state, getters) => {
    return Math.ceil(getters.totalFiltered / state.pagination.itemsPerPage) || 1;
  }
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
