<template>
  <div class="register-page">
    <div class="register-card card">
      <div class="register-header">
        <h2>Create Account</h2>
        <p class="text-muted-sm mt-1">Join the WorkforceHub team</p>
      </div>

      <form @submit.prevent="handleRegister" class="register-form" novalidate>
        <div v-if="error" class="error-msg" role="alert">{{ error }}</div>

        <div class="form-group">
          <label for="fullName">Full Name</label>
          <input 
            id="fullName"
            type="text" 
            v-model="form.fullName" 
            class="form-control" 
            :class="{ 'is-invalid': errors.fullName }"
            placeholder="John Doe"
            required
            aria-required="true"
            :aria-describedby="errors.fullName ? 'name-error' : null"
            v-focus
          />
          <span v-if="errors.fullName" id="name-error" class="invalid-feedback">{{ errors.fullName }}</span>
        </div>

        <div class="form-group">
          <label for="email">Email</label>
          <input 
            id="email"
            type="email" 
            v-model="form.email" 
            class="form-control" 
            :class="{ 'is-invalid': errors.email }"
            placeholder="john@example.com"
            required
            aria-required="true"
            :aria-describedby="errors.email ? 'email-error' : null"
          />
          <span v-if="errors.email" id="email-error" class="invalid-feedback">{{ errors.email }}</span>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input 
            id="password"
            type="password" 
            v-model="form.password" 
            class="form-control" 
            :class="{ 'is-invalid': errors.password }"
            placeholder="Min 6 characters"
            required
            aria-required="true"
            :aria-describedby="errors.password ? 'password-error' : null"
          />
          <span v-if="errors.password" id="password-error" class="invalid-feedback">{{ errors.password }}</span>
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input 
            id="confirmPassword"
            type="password" 
            v-model="form.confirmPassword" 
            class="form-control" 
            :class="{ 'is-invalid': errors.confirmPassword }"
            placeholder="Repeat your password"
            required
            aria-required="true"
            :aria-describedby="errors.confirmPassword ? 'confirm-error' : null"
          />
          <span v-if="errors.confirmPassword" id="confirm-error" class="invalid-feedback">{{ errors.confirmPassword }}</span>
        </div>

        <button type="submit" class="btn btn-primary register-btn" :disabled="loading">
          <span v-if="loading">Creating account...</span>
          <span v-else>Register</span>
        </button>

        <div class="auth-footer mt-4">
          <p>Already have an account? <router-link to="/login">Sign In</router-link></p>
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

const form = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const errors = reactive({
  fullName: '',
  email: '',
  password: '',
  confirmPassword: ''
})

const error = ref('')
const loading = ref(false)

// Real-time validation logic
watch(() => form.fullName, (val) => {
  if (!val) {
    errors.fullName = 'Full name is required'
  } else if (/\d/.test(val)) {
    errors.fullName = 'Name must not contain numbers'
  } else {
    errors.fullName = ''
  }
})

watch(() => form.email, (val) => {
  if (!val) {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    errors.email = 'Invalid email format'
  } else {
    errors.email = ''
  }
})

watch(() => form.password, (val) => {
  if (!val) {
    errors.password = 'Password is required'
  } else if (val.length < 6) {
    errors.password = 'Password must be at least 6 characters'
  } else {
    errors.password = ''
  }
  // Also re-validate confirmation if it was already typed
  if (form.confirmPassword) {
    errors.confirmPassword = val === form.confirmPassword ? '' : 'Passwords do not match'
  }
})

watch(() => form.confirmPassword, (val) => {
  if (!val) {
    errors.confirmPassword = 'Please confirm your password'
  } else if (val !== form.password) {
    errors.confirmPassword = 'Passwords do not match'
  } else {
    errors.confirmPassword = ''
  }
})

const validateAll = () => {
  // Trigger all watchers once by performing a final check
  let isFullNameValid = !!form.fullName && !/\d/.test(form.fullName)
  let isEmailValid = !!form.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
  let isPasswordValid = !!form.password && form.password.length >= 6
  let isConfirmValid = form.password === form.confirmPassword && !!form.confirmPassword

  if (!isFullNameValid) errors.fullName = !form.fullName ? 'Full name is required' : 'Name must not contain numbers'
  if (!isEmailValid) errors.email = !form.email ? 'Email is required' : 'Invalid email format'
  if (!isPasswordValid) errors.password = !form.password ? 'Password is required' : 'Password must be at least 6 characters'
  if (!isConfirmValid) errors.confirmPassword = !form.confirmPassword ? 'Please confirm your password' : 'Passwords do not match'

  return isFullNameValid && isEmailValid && isPasswordValid && isConfirmValid
}

const handleRegister = async () => {
  if (!validateAll()) return

  error.value = ''
  loading.value = true
  
  const result = await store.dispatch('auth/register', {
    fullName: form.fullName,
    email: form.email,
    password: form.password
  })

  loading.value = false

  if (result.success) {
    const user = store.state.auth.user
    const redirectName = user?.role === 'admin' ? 'home' : 'announcements'
    router.push({ name: redirectName })
  } else {
    error.value = result.error
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--c-content-bg);
  padding: 24px;
}

.register-card {
  width: 100%;
  max-width: 450px;
  padding: 32px;
}

.register-header {
  text-align: center;
  margin-bottom: 24px;
}

.register-header h2 {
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

.register-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.register-btn {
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
