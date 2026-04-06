<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">About WorkforceHub</h1>
    </div>

    <!-- About Section -->
    <div class="about-hero card mb-6">
      <div class="hero-content">
        <div class="hero-text">
          <h2>Your Complete HR Solution</h2>
          <p class="about-intro">
            WorkforceHub is a modern, comprehensive employee management and HR platform 
            designed to streamline your workplace operations. From managing detailed 
            employee records to tracking timekeeping and payroll, we provide the tools 
            HR staff and managers need to operate efficiently and effectively.
          </p>
        </div>
        <div class="hero-badge">
          <InformationCircleIcon class="hero-icon" />
        </div>
      </div>
    </div>

    <div class="grid-layout">
      <!-- Personalization Section -->
      <div class="card personalization-card">
        <div class="card-header">
          <h3>Personalize Your Experience</h3>
        </div>
        <div class="card-body">
          <div class="welcome-banner" :class="{ 'has-name': fullName.trim() }">
            <h4 class="welcome-text">{{ welcomeMessage }}</h4>
          </div>
          
          <div class="form-grid">
            <div class="form-group">
              <label for="firstName">First Name</label>
              <input 
                id="firstName" 
                v-model="firstName" 
                type="text" 
                placeholder="Enter your first name" 
                class="form-control"
              />
            </div>
            <div class="form-group">
              <label for="lastName">Last Name</label>
              <input 
                id="lastName" 
                v-model="lastName" 
                type="text" 
                placeholder="Enter your last name" 
                class="form-control"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Work Style Preference Section -->
      <div class="card preference-card">
        <div class="card-header">
          <h3>Work Style Preference</h3>
        </div>
        <div class="card-body">
          <p class="preference-intro">How do you prefer to work? Select a style to see how we accommodate you.</p>
          
          <div class="radio-group">
            <label class="radio-label" :class="{ 'active': workStyle === 'ocean' }">
              <input type="radio" v-model="workStyle" value="ocean" name="workStyle" />
              <span class="custom-radio"></span>
              <span class="label-text">Ocean (Flexible)</span>
            </label>
            
            <label class="radio-label" :class="{ 'active': workStyle === 'mountain' }">
              <input type="radio" v-model="workStyle" value="mountain" name="workStyle" />
              <span class="custom-radio"></span>
              <span class="label-text">Mountain (Structured)</span>
            </label>
          </div>

          <div class="style-display mt-6">
            <transition name="fade" mode="out-in">
              <div :key="workStyle" class="style-content">
                <div class="image-wrapper">
                  <img :src="styleAssets.image" :alt="workStyle" class="style-image" />
                </div>
                <div class="style-info">
                  <h4 class="style-title">{{ styleAssets.title }}</h4>
                  <p class="style-description">{{ styleAssets.description }}</p>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>
    </div>

    <!-- Bootstrap Scoped Section: System Highlights -->
    <div class="bs-scope mt-5 pt-4">
      <div class="container px-0">
        <div class="text-center mb-5">
          <h2 class="display-6 fw-bold">System Highlights</h2>
          <p class="lead text-secondary">A quick look at the core strengths of WorkforceHub</p>
        </div>
        
        <div class="row g-4">
          <!-- Card 1 -->
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm p-3">
              <div class="card-body text-center">
                <div class="mb-3">
                  <div class="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-calendar-check" viewBox="0 0 16 16">
                      <path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z"/>
                      <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/>
                    </svg>
                  </div>
                </div>
                <h5 class="card-title mb-2 fw-bold">Smart Scheduling</h5>
                <p class="card-text text-secondary">Easily assign shifts and manage schedules. Payroll locking prevents changes once a period is finalized.</p>
              </div>
            </div>
          </div>

          <!-- Card 2 -->
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm p-3">
              <div class="card-body text-center">
                <div class="mb-3">
                  <div class="bg-success bg-opacity-10 text-success rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-shield-check" viewBox="0 0 16 16">
                      <path d="M8 0c-.69 0-1.843.265-2.928.56-1.11.3-2.229.655-2.887.87a1.54 1.54 0 0 0-1.044 1.262c-.596 4.477.787 7.795 2.465 9.99a11.775 11.775 0 0 0 2.517 2.453c.386.273.744.482 1.048.625.28.132.581.24.829.24s.548-.108.829-.24a7.158 7.158 0 0 0 1.048-.625 11.777 11.777 0 0 0 2.517-2.453c1.678-2.195 2.461-5.513 2.465-9.99a1.541 1.541 0 0 0-1.044-1.263 62.467 62.467 0 0 0-2.887-.87C9.843.266 8.69 0 8 0zm2.157 6.154a.5.5 0 0 1 .708.708L7.5 10.207 6.146 8.854a.5.5 0 1 1 .708-.708L7.5 8.793l2.646-2.647z"/>
                    </svg>
                  </div>
                </div>
                <h5 class="card-title mb-2 fw-bold">Role-Based Access</h5>
                <p class="card-text text-secondary">Admins and staff see different features. Sensitive HR functions are only available to authorized users.</p>
              </div>
            </div>
          </div>

          <!-- Card 3 -->
          <div class="col-12 col-md-6 col-lg-4">
            <div class="card h-100 border-0 shadow-sm p-3">
              <div class="card-body text-center">
                <div class="mb-3">
                  <div class="bg-info bg-opacity-10 text-info rounded-circle d-inline-flex align-items-center justify-content-center" style="width: 60px; height: 60px;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-graph-up-arrow" viewBox="0 0 16 16">
                      <path fill-rule="evenodd" d="M0 0h1v15h15v1H0V0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5z"/>
                    </svg>
                  </div>
                </div>
                <h5 class="card-title mb-2 fw-bold">Centralized Data</h5>
                <p class="card-text text-secondary">All employee, attendance, and payroll data are managed in one system for better organization and control.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { InformationCircleIcon } from '@heroicons/vue/24/outline'

// Personalization State
const firstName = ref('')
const lastName = ref('')

const fullName = computed(() => {
  const first = firstName.value.trim()
  const last = lastName.value.trim()
  if (first && last) return `${first} ${last}`
  if (first) return first
  if (last) return last
  return ''
})

const welcomeMessage = computed(() => {
  if (fullName.value) {
    return `Welcome, ${fullName.value}, to WorkforceHub.`
  }
  return 'Welcome to WorkforceHub. We\'re glad to have you here!'
})

// Work Style Preference State
const workStyle = ref('ocean')

const styleAssets = computed(() => {
  if (workStyle.value === 'ocean') {
    return {
      title: 'Flexible & Remote',
      description: 'The Ocean style represents our commitment to modern, flexible work arrangements. Whether you\'re working from home or a beach-side cafe, WorkforceHub keeps you connected with cloud-based tools and seamless communication.',
      image: new URL('../assets/ocean_flexible.png', import.meta.url).href
    }
  } else {
    return {
      title: 'Structured & Focused',
      description: 'The Mountain style is for those who thrive in a consistent, office-based environment. WorkforceHub provides structured scheduling, resource allocation, and collaborative office tools to help your team peak in productivity.',
      image: new URL('../assets/mountain_structured.png', import.meta.url).href
    }
  }
})
</script>

<style scoped>
/* Scoped Bootstrap Integration (Isolation Layer) */
@import "bootstrap/dist/css/bootstrap.min.css";

.bs-scope {
  font-family: inherit;
}

.page-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.mb-6 {
  margin-bottom: 24px;
}

.about-hero {
  background: linear-gradient(135deg, var(--c-primary) 0%, #1e40af 100%);
  color: white;
  padding: 40px;
  border: none;
}

.hero-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 40px;
}

.hero-text h2 {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 16px;
  color: white;
}

.about-intro {
  font-size: 18px;
  line-height: 1.6;
  opacity: 0.9;
  max-width: 700px;
}

.hero-badge {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 24px;
  border-radius: 50%;
  backdrop-filter: blur(4px);
}

.hero-icon {
  width: 64px;
  height: 64px;
}

.grid-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--c-border);
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--c-text-main);
  margin: 0;
}

.card-body {
  padding: 24px;
}

/* Personalization Styles */
.welcome-banner {
  background-color: var(--c-primary-light);
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 24px;
  border: 1px solid rgba(29, 78, 216, 0.1);
  transition: all var(--transition-normal);
}

.welcome-banner.has-name {
  background-color: #dcfce7;
  border-color: #bbf7d0;
}

.welcome-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--c-primary);
  text-align: center;
  margin: 0;
}

.has-name .welcome-text {
  color: #166534;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

/* Preference Styles */
.preference-intro {
  font-size: 15px;
  color: var(--c-text-muted);
  margin-bottom: 20px;
}

.radio-group {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}

.radio-label {
  flex: 1;
  display: flex;
  align-items: center;
  padding: 12px 16px;
  border: 2px solid var(--c-border);
  border-radius: 10px;
  cursor: pointer;
  transition: all var(--transition-fast);
  position: relative;
}

.radio-label:hover {
  background-color: var(--c-primary-light);
}

.radio-label.active {
  border-color: var(--c-primary);
  background-color: var(--c-primary-light);
}

.radio-label input {
  position: absolute;
  opacity: 0;
}

.custom-radio {
  width: 20px;
  height: 20px;
  border: 2px solid #cbd5e1;
  border-radius: 50%;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
}

.active .custom-radio {
  border-color: var(--c-primary);
}

.active .custom-radio::after {
  content: '';
  width: 10px;
  height: 10px;
  background-color: var(--c-primary);
  border-radius: 50%;
}

.label-text {
  font-weight: 600;
  font-size: 14px;
  color: var(--c-text-main);
}

.style-display {
  min-height: 380px;
}

.style-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.image-wrapper {
  width: 100%;
  height: 200px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.style-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.style-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--c-text-main);
  margin-bottom: 8px;
}

.style-description {
  font-size: 15px;
  line-height: 1.6;
  color: var(--c-text-muted);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (max-width: 1024px) {
  .hero-content {
    flex-direction: column;
    text-align: center;
    gap: 24px;
  }
}

@media (max-width: 768px) {
  .grid-layout {
    grid-template-columns: 1fr;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
