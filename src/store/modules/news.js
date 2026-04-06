const API_URL = 'http://localhost:3000';

const state = {
  items: [],
  loading: false,
};

const mutations = {
  SET_LOADING(state, payload) {
    state.loading = payload;
  },
  SET_ITEMS(state, items) {
    state.items = items;
  },
  UPDATE_ITEM(state, updatedItem) {
    const index = state.items.findIndex(item => item.id === updatedItem.id);
    if (index !== -1) {
      state.items.splice(index, 1, updatedItem);
    }
  },
  REMOVE_ITEM(state, id) {
    state.items = state.items.filter(item => item.id !== id);
  }
};

const actions = {
  async fetchNews({ commit }) {
    commit('SET_LOADING', true);
    try {
      const response = await fetch(`${API_URL}/news`);
      if (!response.ok) throw new Error('Failed to fetch news');
      const data = await response.json();
      
      // Sort news by date descending for newer first
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      commit('SET_ITEMS', data);
    } catch (error) {
      console.error('Error fetching news:', error);
    } finally {
      commit('SET_LOADING', false);
    }
  },

  async toggleLike({ commit, rootGetters, state }, newsId) {
    const item = state.items.find(i => i.id === newsId);
    if (!item) return;

    try {
      // Basic mock setup: If user not logged in, mock userId '1'
      const currentUser = rootGetters['auth/currentUser'];
      const userId = currentUser ? String(currentUser.id) : '1';

      let likedBy = [...(item.likedBy || [])];
      let dislikedBy = [...(item.dislikedBy || [])];

      // If already disliked, remove from dislike
      if (dislikedBy.includes(userId)) {
        dislikedBy = dislikedBy.filter(id => id !== userId);
      }

      // Toggle Like
      if (likedBy.includes(userId)) {
        likedBy = likedBy.filter(id => id !== userId); // Unlike
      } else {
        likedBy.push(userId); // Like
      }

      // Update backend
      const response = await fetch(`${API_URL}/news/${newsId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ likedBy, dislikedBy })
      });

      if (!response.ok) throw new Error('Failed to update like status');
      const updatedItem = await response.json();
      commit('UPDATE_ITEM', updatedItem);
      
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  },

  async toggleDislike({ commit, rootGetters, state }, newsId) {
    const item = state.items.find(i => i.id === newsId);
    if (!item) return;

    try {
      const currentUser = rootGetters['auth/currentUser'];
      const userId = currentUser ? String(currentUser.id) : '1';

      let likedBy = [...(item.likedBy || [])];
      let dislikedBy = [...(item.dislikedBy || [])];

      // If already liked, remove from liked
      if (likedBy.includes(userId)) {
        likedBy = likedBy.filter(id => id !== userId);
      }

      // Toggle Dislike
      if (dislikedBy.includes(userId)) {
        dislikedBy = dislikedBy.filter(id => id !== userId); // Remove dislike
      } else {
        dislikedBy.push(userId); // Add dislike
      }

      // Update backend
      const response = await fetch(`${API_URL}/news/${newsId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ likedBy, dislikedBy })
      });

      if (!response.ok) throw new Error('Failed to update dislike status');
      const updatedItem = await response.json();
      commit('UPDATE_ITEM', updatedItem);
      
    } catch (error) {
      console.error('Error toggling dislike:', error);
    }
  },

  async addComment({ commit, rootGetters, state }, { newsId, text }) {
    const item = state.items.find(i => i.id === newsId);
    if (!item) return;

    try {
      const currentUser = rootGetters['auth/currentUser'];
      const userId = currentUser ? String(currentUser.id) : '1';
      const authorName = currentUser ? currentUser.name || currentUser.username : 'admin';

      const newComment = {
        id: Date.now().toString(),
        userId,
        authorName,
        text,
        timestamp: new Date().toISOString()
      };

      const comments = [...(item.comments || []), newComment];

      const response = await fetch(`${API_URL}/news/${newsId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comments })
      });

      if (!response.ok) throw new Error('Failed to add comment');
      const updatedItem = await response.json();
      commit('UPDATE_ITEM', updatedItem);
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  },

  async addNews({ dispatch, rootGetters }, newsData) {
    try {
      const currentUser = rootGetters['auth/currentUser'];
      const author = currentUser ? currentUser.name || currentUser.username : 'admin';

      const newEntry = {
        ...newsData,
        date: new Date().toISOString().split('T')[0],
        createdBy: author,
        likedBy: [],
        dislikedBy: [],
        comments: []
      };

      const response = await fetch(`${API_URL}/news`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEntry)
      });

      if (!response.ok) throw new Error('Failed to add news');
      await dispatch('fetchNews');
    } catch (error) {
      console.error('Error adding news:', error);
      throw error;
    }
  },

  async updateNews({ commit }, newsData) {
    try {
      const { id, ...data } = newsData;
      const response = await fetch(`${API_URL}/news/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      if (!response.ok) throw new Error('Failed to update news');
      const updatedItem = await response.json();
      commit('UPDATE_ITEM', updatedItem);
    } catch (error) {
      console.error('Error updating news:', error);
      throw error;
    }
  },

  async deleteNews({ commit }, id) {
    try {
      const response = await fetch(`${API_URL}/news/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete news');
      commit('REMOVE_ITEM', id);
    } catch (error) {
      console.error('Error deleting news:', error);
      throw error;
    }
  }
};

const getters = {
  allNews: (state) => state.items,
  isLoading: (state) => state.loading
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
