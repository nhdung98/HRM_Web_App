import { createRouter, createWebHistory } from 'vue-router'
import store from '../store'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'root',
      redirect: to => {
        const isAuthenticated = store.getters['auth/isAuthenticated']
        const user = store.state.auth.user
        if (!isAuthenticated) return '/announcements'
        return user?.role === 'admin' ? '/home' : '/announcements'
      }
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Login.vue'),
      meta: { title: 'Login', layout: 'blank' }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/Register.vue'),
      meta: { title: 'Register', layout: 'blank' }
    },
    {
      path: '/home',
      name: 'home',
      component: () => import('@/views/Home.vue'),
      meta: { title: 'Home', requiresAuth: true }
    },
    {
      path: '/employees',
      redirect: '/employees/list'
    },
    {
      path: '/employees/list',
      name: 'employees-list',
      component: () => import('@/views/EmployeeList.vue'),
      meta: { title: 'Employee List', requiresAuth: true, requiresAdmin: true }
    },
    {
      path: '/timetable',
      name: 'Timetable',
      component: () => import('../views/Timetable.vue'),
      meta: { title: 'Weekly Timetable', requiresAuth: true }
    },
    {
      path: '/attendance',
      redirect: '/attendance/department'
    },
    {
      "path": "/attendance/department",
      "name": "attendance-department",
      "component": () => import("@/views/DepartmentTimesheet.vue"),
      "meta": { "title": "Department Timesheet", "requiresAuth": true }
    },
    {
      "path": "/salary",
      name: 'salary',
      component: () => import('@/views/SalaryPayroll.vue'),
      meta: { title: 'Payroll', requiresAuth: true }
    },
    {
      path: '/announcements',
      name: 'announcements',
      component: () => import('@/views/News.vue'),
      meta: { title: 'Announcements' }
    },
    {
      path: '/settings',
      redirect: '/settings/departments',
      meta: { requiresAdmin: true }
    },
    {
      path: '/settings/departments',
      name: 'settings-departments',
      component: () => import('@/views/settings/DepartmentSettings.vue'),
      meta: { title: 'Department Settings', requiresAdmin: true }
    },
    {
      path: '/settings/shifts',
      name: 'settings-shifts',
      component: () => import('@/views/settings/ShiftSettings.vue'),
      meta: { title: 'Shift Settings', requiresAdmin: true }
    },
    {
      path: '/settings/salary',
      name: 'settings-salary',
      component: () => import('@/views/settings/SalarySettings.vue'),
      meta: { title: 'Salary Settings', requiresAdmin: true }
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/About.vue'),
      meta: { title: 'About WorkforceHub' }
    }
  ]
})

router.beforeEach((to, from, next) => {
  const isAuthenticated = store.getters['auth/isAuthenticated']
  const user = store.state.auth.user
  const isAdmin = user?.role === 'admin'
  const isEmployee = user?.role === 'employee'

  // Define public accessibility
  const publicPages = ['login', 'register', 'announcements']
  const isPublic = publicPages.includes(to.name)
  
  // 1. Unauthenticated users: Can only access public pages
  if (!isAuthenticated && !isPublic) {
    return next({ name: 'login' })
  }

  // 2. Authenticated users (Staff or Admin)
  if (isAuthenticated) {
    // If logged in, prevent access to login/register
    if (to.name === 'login' || to.name === 'register') {
      return next({ name: isAdmin ? 'home' : 'announcements' })
    }

    // Employee Restriction: Can ONLY access Announcements and About
    const employeeAllowedPages = ['announcements', 'about']
    if (isEmployee && !employeeAllowedPages.includes(to.name)) {
      return next({ name: 'announcements' })
    }

    // Admin pages restriction (fallback if meta.requiresAdmin is set)
    if (to.meta.requiresAdmin && !isAdmin) {
      return next({ name: 'announcements' })
    }
  }

  // Set document title
  document.title = to.meta.title ? `${to.meta.title} - Workforcehub Dashboard` : 'Workforcehub Dashboard'
  next()
})

export default router
