<template>
  <div class="login-page">
    <div class="login-card card">
      <div class="login-header">
        <h2>WorkforceHub Dashboard</h2>
        <p class="text-muted-sm mt-1">Please sign in to continue</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div v-if="error" class="error-msg" role="alert">{{ error }}</div>

        <div class="form-group">
          <label for="email">Email Address</label>
          <input 
            id="email"
            type="email" 
            v-model="email" 
            class="form-control" 
            :class="{ 'is-invalid': errors.email }"
            placeholder="admin@workforce.com"
            required
            aria-required="true"
            :aria-describedby="errors.email ? 'email-error' : null"
            v-focus
          />
          <span v-if="errors.email" id="email-error" class="invalid-feedback">{{ errors.email }}</span>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input 
            id="password"
            type="password" 
            v-model="password" 
            class="form-control" 
            :class="{ 'is-invalid': errors.password }"
            placeholder="Enter password"
            required
            aria-required="true"
            :aria-describedby="errors.password ? 'pass-error' : null"
          />
          <span v-if="errors.password" id="pass-error" class="invalid-feedback">{{ errors.password }}</span>
        </div>

        <button type="submit" class="btn btn-primary login-btn" :disabled="loading">
          <span v-if="loading">Signing in...</span>
          <span v-else>Sign In</span>
        </button>

        <div class="auth-footer mt-4">
          <p>Don't have an account? <router-link to="/register">Register</router-link></p>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useStore } from 'vuex'
import { useRouter } from 'vue-router'

const store = useStore()
const router = useRouter()

const email = ref('admin@workforce.com')
const password = ref('password')
const error = ref('')
const loading = ref(false)

const errors = reactive({
  email: '',
  password: ''
})

// Real-time validation
watch(email, (val) => {
  if (!val) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    errors.email = 'Invalid email format'
  } else {
    errors.email = ''
  }
})

watch(password, (val) => {
  if (!val) {
    errors.password = 'Password is required'
  } else {
    errors.password = ''
  }
})

const validateAll = () => {
  errors.email = !email.value ? 'Email is required' : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? '' : 'Invalid email format')
  errors.password = !password.value ? 'Password is required' : ''
  return !errors.email && !errors.password
}

const handleLogin = async () => {
  if (!validateAll()) return

  error.value = ''
  loading.value = true
  
  const result = await store.dispatch('auth/login', {
    email: email.value,
    password: password.value
  })

  loading.value = false

  if (result.success) {
    const user = store.state.auth.user
    
    // Redirect based on role and status
    if (user?.role === 'admin') {
      router.push({ name: 'home' })
    } else if (user?.status === 'pending') {
      // Pending users can log in, but maybe we show them announcements 
      // or a specific welcoming message. Redirecting to announcements for now.
      router.push({ name: 'announcements' })
    } else if (user?.status === 'rejected') {
      // Logic for rejected users — they can see announcements too 
      // but maybe a banner informs them of the rejection.
      router.push({ name: 'announcements' })
    } else {
      router.push({ name: 'announcements' })
    }
  } else {
    error.value = result.error
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--c-content-bg);
  padding: 24px;
}

.login-card {
  width: 100%;
  max-width: 400px;
  padding: 32px;
}

.login-header {
  text-align: center;
  margin-bottom: 24px;
}

.login-header h2 {
  color: var(--c-text-main);
  font-size: 24px;
  font-weight: 700;
}

.error-msg {
  background-color: #fee2e2;
  color: #ef4444;
  padding: 12px;
  border-radius: 6px;
  font-size: 14px;
  margin-bottom: 16px;
  text-align: center;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-btn {
  margin-top: 8px;
  height: 42px;
  font-size: 15px;
}

.is-invalid {
  border-color: #ef4444 !important;
}

.invalid-feedback {
  color: #ef4444;
  font-size: 12px;
  margin-top: 4px;
  display: block;
}

.auth-footer {
  text-align: center;
  font-size: 14px;
  color: var(--c-text-muted);
}

.auth-footer a {
  color: var(--c-primary);
  font-weight: 600;
}
</style>
