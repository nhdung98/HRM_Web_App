<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">Announcements & News</h1>
    </div>

    <!-- Unified Filters Box -->
    <div class="toolbar-wrapper">
      <div class="toolbar-content flex justify-between items-start">
        <div class="filters-wrapper filters-grid">
          <!-- Item 1: Category -->
          <div class="filter-item">
            <select v-model="filters.category" class="form-select bg-white w-full">
              <option value="">All Categories</option>
              <option value="Announcements">Announcements</option>
              <option value="Events">Events</option>
              <option value="Updates">Updates</option>
            </select>
          </div>

          <!-- Item 2: From Date -->
          <div class="filter-item date-range-group">
            <span class="range-label">From:</span>
            <input 
              v-model="filters.fromDate" 
              type="date" 
              class="form-input bg-white" 
              :class="{ 'range-error': !isDateRangeValid }"
            />
          </div>

          <!-- Item 3: To Date -->
          <div class="filter-item date-range-group">
            <span class="range-label">To:</span>
            <input 
              v-model="filters.toDate" 
              type="date" 
              class="form-input bg-white" 
              :class="{ 'range-error': !isDateRangeValid }"
            />
          </div>

          <!-- Item 4: Search -->
          <div class="filter-item search-box">
            <input 
              v-model="filters.searchtext" 
              type="text" 
              placeholder="Search title..." 
              class="form-input bg-white w-full" 
            />
          </div>

          <!-- Item 5: Sort -->
          <div class="filter-item">
            <select v-model="filters.sortOrder" class="form-select bg-white w-full">
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>

          <!-- Item 6: Buttons -->
          <div class="filter-item filter-actions">
            <button class="btn btn-primary" @click="reloadNews" :disabled="!isDateRangeValid">Filter</button>
            <button class="btn-reset" title="Reset Filters" @click="resetFilters">
              <ArrowPathIcon class="icon-sm" :class="{'spin': loading}" />
            </button>
          </div>
        </div>

        <!-- Add New Action (Admin Only) -->
        <div v-if="isAdmin" class="actions-group">
          <button class="btn btn-primary" @click="showAddModal = true">
            <PlusIcon class="btn-icon" />
            Add New
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <p>Loading news...</p>
    </div>

    <!-- News List -->
    <div v-else-if="paginatedNews.length > 0" class="announcements-list">
      <div v-for="item in paginatedNews" :key="item.id" class="announcement-card card">
        <div class="ann-header">
          <div class="sender-info">
            <div class="avatar-initials">
              {{ getInitials(item.createdBy) }}
            </div>
            <div>
              <h4 class="sender-name">{{ item.createdBy }}</h4>
              <div class="ann-meta">
                <span class="category">{{ item.category }}</span>
                <span class="dot-separator">•</span>
                <span class="date">{{ formatDate(item.date) }}</span>
                <span class="dot-separator">•</span>
                <span class="audience">Public</span>
              </div>
            </div>
          </div>
          
          <!-- Actions (Admin Only) -->
          <div v-if="isAdmin" class="action-buttons-cell">
            <button class="icon-btn-outline" title="Edit post" @click="openEditModal(item)">
              <PencilSquareIcon class="icon-sm" />
            </button>
            <button class="icon-btn-outline" title="Delete post" @click="handleDeleteNews(item.id)">
              <TrashIcon class="icon-sm text-rose-500" />
            </button>
          </div>
        </div>

        <div class="ann-content">
          <h3 class="ann-title">{{ item.title }}</h3>
          <p class="ann-body">{{ item.content }}</p>
        </div>

        <div class="ann-footer">
          <div class="reactions-group">
            <button 
              class="reaction-item" 
              :class="{ 'active-like': isLikedByMe(item), 'opacity-50 cursor-not-allowed': !canInteract }"
              @click="canInteract ? toggleLike(item.id) : null"
              :title="!canInteract ? (isAuthenticated ? 'Awaiting admin approval to interact' : 'Login to like') : ''"
            >
              <HandThumbUpIcon class="reaction-icon" />
              <span class="reaction-label">{{ item.likedBy?.length || 0 }} Likes</span>
            </button>
            
            <button 
              class="reaction-item"
              :class="{ 'active-dislike': isDislikedByMe(item), 'opacity-50 cursor-not-allowed': !canInteract }"
              @click="canInteract ? toggleDislike(item.id) : null"
              :title="!canInteract ? (isAuthenticated ? 'Awaiting admin approval to interact' : 'Login to dislike') : ''"
            >
              <HandThumbDownIcon class="reaction-icon" />
              <span class="reaction-label">{{ item.dislikedBy?.length || 0 }} Dislikes</span>
            </button>
            
            <button class="reaction-item" @click="toggleComments(item.id)">
              <ChatBubbleLeftIcon class="reaction-icon" />
              <span class="reaction-label">{{ item.comments?.length || 0 }} Comments</span>
            </button>
          </div>
        </div>

        <!-- Comments Section -->
        <div v-if="activeCommentsId === item.id" class="comments-section transition-all duration-300">
           <div class="comments-list" :class="{ 'empty': !item.comments || item.comments.length === 0 }">
             <div v-if="!item.comments || item.comments.length === 0" class="no-comments">
               No comments yet. Be the first to share your thoughts.
             </div>
             <div v-for="(comment, cIdx) in item.comments" :key="cIdx" class="comment-item">
               <div class="comment-header">
                 <span class="font-semibold">{{ comment.authorName }}</span>
                 <span class="comment-date">{{ formatDate(comment.timestamp) }}</span>
               </div>
               <p class="comment-text">{{ comment.text }}</p>
             </div>
           </div>

           <div v-if="canInteract" class="comment-input-area mt-4">
             <input 
               v-model="newComment" 
               type="text" 
               placeholder="Write a comment..." 
               class="form-input flex-1 mr-2" 
               @keyup.enter="addComment(item.id)"
             />
             <button class="btn btn-primary" @click="addComment(item.id)">Post</button>
           </div>
           
           <div v-else class="alert alert-info mt-4 py-2 px-3 text-sm text-center">
             <span v-if="!isAuthenticated">Please <router-link to="/login" class="font-bold underline">login</router-link> to join the conversation.</span>
             <span v-else>Your account is awaiting <strong>admin approval</strong>. Once active, you can comment and vote.</span>
           </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 0" class="pagination-wrapper mt-6 pb-6">
        <div class="pagination-info">
          Showing {{ paginationStart + 1 }} to {{ Math.min(paginationEnd, filteredNews.length) }} of {{ filteredNews.length }} entries
        </div>
        <div class="pagination-controls">
          <button 
            class="page-btn" 
            :disabled="currentPage === 1"
            @click="currentPage--"
          >Previous</button>
          
          <button 
            v-for="p in totalPages" 
            :key="p"
            :class="['page-btn', { 'active': currentPage === p }]"
            @click="currentPage = p"
          >{{ p }}</button>
          
          <button 
            class="page-btn" 
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >Next</button>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="empty-state">
      <p>No announcements found matching your criteria.</p>
    </div>

    <!-- Slide-over Modal -->
    <div v-if="showAddModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-container">
        <div class="modal-header">
          <h2>{{ isEditMode ? 'Edit Announcement' : 'Create New Announcement' }}</h2>
          <button class="close-btn" @click="closeModal">
            <XMarkIcon class="w-6 h-6" />
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group mb-4">
            <label for="newsCategory" class="form-label">Category</label>
            <select id="newsCategory" v-model="addForm.category" class="form-select w-full">
              <option value="Announcements">Announcements</option>
              <option value="Events">Events</option>
              <option value="Updates">Updates</option>
            </select>
          </div>
          <div class="form-group mb-4">
            <label for="newsTitle" class="form-label">Title</label>
            <input 
              id="newsTitle"
              v-model="addForm.title" 
              type="text" 
              class="form-input w-full" 
              placeholder="Enter announcement title"
              required
            />
          </div>
          <div class="form-group mb-4">
            <label for="newsContent" class="form-label">Content</label>
            <textarea 
              id="newsContent"
              v-model="addForm.content" 
              class="form-input w-full" 
              rows="6" 
              placeholder="Enter details..."
              required
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-outline" @click="closeModal">Cancel</button>
          <button 
            class="btn btn-primary" 
            :disabled="!isFormValid || loading" 
            @click="handleSubmit"
          >
            {{ loading ? 'Saving...' : (isEditMode ? 'Update Announcement' : 'Create Announcement') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { 
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  ChatBubbleLeftIcon,
  PlusIcon,
  XMarkIcon,
  PencilSquareIcon,
  TrashIcon
} from '@heroicons/vue/24/outline'
import { ref, computed, onMounted, watch } from 'vue'
import { useStore } from 'vuex'

const store = useStore()

// Local States
const filters = ref({
  category: '',
  fromDate: '',
  toDate: '',
  searchtext: '',
  sortOrder: 'newest'
})

const currentPage = ref(1)
const itemsPerPage = 5
const activeCommentsId = ref(null)
const newComment = ref('')

// Add News Modal Logic
const showAddModal = ref(false)
const isEditMode = ref(false)
const editingId = ref(null)

const addForm = ref({
  category: 'Announcements',
  title: '',
  content: ''
})

const isFormValid = computed(() => {
  return addForm.value.title.trim() && addForm.value.content.trim()
})

// Data from Store
const newsItems = computed(() => store.state.news.items || [])
const loading = computed(() => store.state.news.loading)
const user = computed(() => store.state.auth.user)
const isAdmin = computed(() => store.getters['auth/isAdmin'])
const userId = computed(() => user.value ? String(user.value.id) : null)
const isAuthenticated = computed(() => store.getters['auth/isAuthenticated'])
const userStatus = computed(() => store.getters['auth/userStatus'])
const canInteract = computed(() => isAuthenticated.value && userStatus.value === 'active')

const isDateRangeValid = computed(() => {
  if (filters.value.fromDate && filters.value.toDate) {
    return filters.value.fromDate <= filters.value.toDate
  }
  return true
})

// Dynamic Filtering & Sorting Logic
const filteredNews = computed(() => {
  if (!isDateRangeValid.value) return []

  const result = newsItems.value.filter(item => {
    // Category match
    const matchesCategory = !filters.value.category || item.category === filters.value.category

    // Date range match
    let matchesDate = true
    if (filters.value.fromDate && filters.value.toDate) {
      matchesDate = item.date >= filters.value.fromDate && item.date <= filters.value.toDate
    } else if (filters.value.fromDate) {
      matchesDate = item.date >= filters.value.fromDate
    } else if (filters.value.toDate) {
      matchesDate = item.date <= filters.value.toDate
    }

    // Search text match
    const matchesSearch = !filters.value.searchtext || 
                         item.title.toLowerCase().includes(filters.value.searchtext.toLowerCase()) ||
                         item.content.toLowerCase().includes(filters.value.searchtext.toLowerCase())
    
    return matchesCategory && matchesDate && matchesSearch
  })

  // Apply sorting
  return result.sort((a,b) => {
    const dateA = new Date(a.date)
    const dateB = new Date(b.date)
    return filters.value.sortOrder === 'newest' ? dateB - dateA : dateA - dateB
  })
})

// Watch filters to reset page
watch(filters, () => {
  currentPage.value = 1
}, { deep: true })

// Pagination
const totalPages = computed(() => Math.ceil(filteredNews.value.length / itemsPerPage) || 0)
const paginationStart = computed(() => (currentPage.value - 1) * itemsPerPage)
const paginationEnd = computed(() => paginationStart.value + itemsPerPage)

const paginatedNews = computed(() => {
  return filteredNews.value.slice(paginationStart.value, paginationEnd.value)
})

onMounted(() => {
  store.dispatch('news/fetchNews')
})

const reloadNews = () => {
  currentPage.value = 1
  store.dispatch('news/fetchNews')
}

const resetFilters = () => {
  filters.value = { category: '', fromDate: '', toDate: '', searchtext: '', sortOrder: 'newest' }
  currentPage.value = 1
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const getInitials = (name) => {
  if (!name) return '?'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
}

// Interactions
const toggleLike = (id) => {
  store.dispatch('news/toggleLike', id)
}

const toggleDislike = (id) => {
  store.dispatch('news/toggleDislike', id)
}

const toggleComments = (id) => {
  if (activeCommentsId.value === id) {
    activeCommentsId.value = null
  } else {
    activeCommentsId.value = id
    newComment.value = ''
  }
}

const addComment = async (newsId) => {
  if (!newComment.value.trim()) return
  
  await store.dispatch('news/addComment', {
    newsId,
    text: newComment.value
  })
  newComment.value = ''
}

const openEditModal = (item) => {
  isEditMode.value = true
  editingId.value = item.id
  addForm.value = {
    category: item.category,
    title: item.title,
    content: item.content
  }
  showAddModal.value = true
}

const closeModal = () => {
  showAddModal.value = false
  isEditMode.value = false
  editingId.value = null
  addForm.value = { category: 'Announcements', title: '', content: '' }
}

const handleSubmit = async () => {
  if (!isFormValid.value) return
  
  try {
    if (isEditMode.value) {
      await store.dispatch('news/updateNews', {
        id: editingId.value,
        ...addForm.value
      })
    } else {
      await store.dispatch('news/addNews', addForm.value)
    }
    closeModal()
  } catch (err) {
    alert(`Failed to ${isEditMode.value ? 'update' : 'create'} announcement.`)
  }
}

const handleDeleteNews = async (id) => {
  if (confirm('Are you sure you want to delete this announcement? This action cannot be undone.')) {
    try {
      await store.dispatch('news/deleteNews', id)
      // If we are on a page that just became empty, move to previous page
      if (paginatedNews.value.length === 0 && currentPage.value > 1) {
        currentPage.value--
      }
    } catch (err) {
      alert('Failed to delete announcement.')
    }
  }
}

const isLikedByMe = (item) => userId.value ? item.likedBy?.includes(userId.value) : false
const isDislikedByMe = (item) => userId.value ? item.dislikedBy?.includes(userId.value) : false
</script>

<style scoped>
.page-container { padding: 24px; }

.announcements-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Unified Grid Layout for Filters */
.filters-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  width: 100%;
  max-width:60%; /* Limit size for better proportion */
}

.filter-item {
  display: flex;
  align-items: center;
  width: 100%;
}

.filter-actions {
  grid-column: span 1;
  justify-content: flex-start;
  gap: 12px;
}

.flex { display: flex; }
.justify-between { justify-content: space-between; }
.items-center { align-items: center; }
.w-full { width: 100%; }

.actions-group {
  flex-shrink: 0;
}

/* Card Styling */
.announcement-card {
  padding: 0; 
  overflow: hidden;
  border: 1px solid #e2e8f0;
  transition: transform 0.2s, box-shadow 0.2s;
}
.announcement-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
}

.ann-header {
  padding: 20px 20px 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.sender-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.avatar-initials {
  width: 44px;
  height: 44px;
  background-color: var(--c-primary-light);
  color: var(--c-primary);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}

.sender-name {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin: 0;
}

.ann-header-actions {
  position: relative;
}

.action-buttons-cell {
  display: flex;
  gap: 8px;
}

.ann-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #64748b;
  margin-top: 2px;
}

.category {
  color: var(--c-primary);
  font-weight: 600;
}

.dot-separator {
  color: #cbd5e1;
}

.ann-content {
  padding: 16px 20px;
}

.ann-title {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
}

.ann-body {
  font-size: 15px;
  line-height: 1.6;
  color: #475569;
  margin: 0;
}

/* Footer & Reactions */
.ann-footer {
  padding: 12px 20px;
  border-top: 1px solid #f1f5f9;
  background-color: #f8fafc;
}

.reactions-group {
  display: flex;
  align-items: center;
  gap: 24px;
}

.reaction-item {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  color: #64748b;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s;
}

.reaction-item:hover {
  background-color: #f1f5f9;
  color: #334155;
}

.reaction-icon {
  width: 18px;
  height: 18px;
}

.active-like {
  color: #059669;
}
.active-like:hover {
  background-color: #ecfdf5;
}

.active-dislike {
  color: #e11d48;
}
.active-dislike:hover {
  background-color: #fff1f2;
}

/* Comments Section */
.comments-section {
  padding: 20px;
  background-color: white;
  border-top: 1px solid #f1f5f9;
}

.comments-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comment-item {
  background-color: #f8fafc;
  padding: 12px 16px;
  border-radius: 8px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.comment-date {
  font-size: 12px;
  color: #94a3b8;
}

.comment-text {
  font-size: 14px;
  color: #334155;
  margin: 0;
}

.comment-input-area {
  display: flex;
  align-items: center;
  margin-top: 16px;
  gap: 12px;
}

.no-comments {
  text-align: center;
  padding: 12px;
  color: #94a3b8;
  font-style: italic;
  font-size: 14px;
}
/* Toolbar - Date Range Filtering */
.date-range-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.range-label {
  font-size: 13px;
  font-weight: 600;
  color: #64748b;
  white-space: nowrap;
}

.range-error {
  border-color: #f43f5e !important; /* Rose-500 red */
  background-color: #fff1f2 !important;
}

.range-error:focus {
  box-shadow: 0 0 0 3px rgba(244, 63, 94, 0.2) !important;
}
</style>
