const API_URL = 'http://localhost:3000';

const state = {
  list: [],
  loading: false,
  error: null
};

const mutations = {
  SET_NOTIFICATIONS(state, notifications) {
    state.list = notifications;
  },
  ADD_NOTIFICATION(state, notification) {
    state.list.unshift(notification);
  },
  UPDATE_NOTIFICATION(state, updated) {
    const idx = state.list.findIndex(n => n.id === updated.id);
    if (idx !== -1) {
      state.list.splice(idx, 1, updated);
    }
  },
  SET_LOADING(state, loading) {
    state.loading = loading;
  }
};

const actions = {
  async fetchNotifications({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/notifications`);
      const data = await response.json();
      // json-server returns array. Sort by newest first.
      const list = Array.isArray(data) ? data : [];
      commit('SET_NOTIFICATIONS', [...list].reverse());
    } catch (e) {
      console.error('Fetch notifications error:', e);
    } finally {
      commit('SET_LOADING', false);
    }
  },
  async createNotification({ commit }, notification) {
    try {
      const response = await fetch(`${API_URL}/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...notification,
          createdAt: new Date().toISOString(),
          read: false
        })
      });
      const data = await response.json();
      commit('ADD_NOTIFICATION', data);
    } catch (e) {
      console.error('Create notification error:', e);
    }
  },
  async markAsRead({ commit }, id) {
    try {
      const response = await fetch(`${API_URL}/notifications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: true })
      });
      const data = await response.json();
      commit('UPDATE_NOTIFICATION', data);
    } catch (e) {
      console.error('Mark as read error:', e);
    }
  }
};

const getters = {
  unreadCount: (state) => state.list.filter(n => !n.read).length,
  recentNotifications: (state) => state.list.slice(0, 5)
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
