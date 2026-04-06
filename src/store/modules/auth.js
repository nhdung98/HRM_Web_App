const API_URL = 'http://localhost:3000';

const state = {
  user: JSON.parse(localStorage.getItem('auth_user') || 'null'),
  isAuthenticated: !!localStorage.getItem('auth_user')
};

const mutations = {
  SET_USER(state, user) {
    state.user = user;
    state.isAuthenticated = !!user;
    if (user) {
      localStorage.setItem('auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('auth_user');
    }
  },
  UPDATE_USER_STATUS(state, status) {
    if (state.user) {
      state.user.status = status;
      localStorage.setItem('auth_user', JSON.stringify(state.user));
    }
  }
};

const actions = {
  async login({ commit }, { email, password }) {
    try {
      const response = await fetch(`${API_URL}/users?email=${email}`);
      if (!response.ok) throw new Error('Network response was not ok');
      const users = await response.json();
      
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        // Exclude password from stored user details
        const { password: _, ...userInfo } = user;
        commit('SET_USER', userInfo);
        return { success: true };
      } else {
        return { success: false, error: 'Invalid email or password' };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'Failed to connect to authentication server' };
    }
  },
  
  async register({ commit, dispatch }, userData) {
    try {
      // 1. Check if user already exists
      const checkRes = await fetch(`${API_URL}/users?email=${userData.email}`);
      const existing = await checkRes.json();
      
      if (existing.length > 0) {
        const user = existing[0];
        if (user.status === 'rejected') {
          // If rejected, delete the old one to allow re-registration per user request
          await fetch(`${API_URL}/users/${user.id}`, { method: 'DELETE' });
        } else {
          return { success: false, error: 'An account with this email already exists.' };
        }
      }

      // 2. Create the user
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...userData,
          role: 'employee',
          status: 'pending'
        })
      });
      if (!response.ok) throw new Error('Registration failed');
      const newUser = await response.json();

      // 3. Create Admin Notification for onboarding
      await dispatch('notifications/createNotification', {
        type: 'employee_onboarding',
        userId: newUser.id,
        fullName: newUser.fullName,
        email: newUser.email,
        message: `Onboarding requested for: ${newUser.fullName}`
      }, { root: true });
      
      // Auto-login after registration
      const { password: _, ...userInfo } = newUser;
      commit('SET_USER', userInfo);
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: 'Registration failed. Please try again later.' };
    }
  },
  
  logout({ commit }) {
    commit('SET_USER', null);
  }
};

const getters = {
  isAuthenticated: (state) => state.isAuthenticated,
  currentUser: (state) => state.user,
  isAdmin: (state) => state.user?.role === 'admin',
  isEmployee: (state) => state.user?.role === 'employee',
  userStatus: (state) => state.user?.status || 'pending'
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
