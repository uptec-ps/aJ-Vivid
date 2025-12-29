import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import '../assets/css/style.css'
import '../assets/css/vivid.css'

// Import views
import Dashboard from './views/dashboard.vue'
import Installer from './views/installer.vue'
import Login from './views/login.vue'
import Settings from './views/settings.vue'
import Testing from './views/testing.vue'
import Uploads from './views/uploads.vue'
import Debug from './views/debug.vue'
import Downloads from './views/downloads.vue'
import Server from './views/server.vue'
import Shares from './views/shares.vue'

// Define routes
const routes = [
  {
    path: '/',
    redirect: '/dashboard'
  },
  {
    path: '/installer',
    name: 'Installer',
    component: Installer
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/debug',
    name: 'Debug',
    component: Debug
  },
  {
    path: '/downloads',
    name: 'Downloads',
    component: Downloads
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings
  },
  {
    path: '/testing',
    name: 'Testing',
    component: Testing
  },
  {
    path: '/uploads',
    name: 'Uploads',
    component: Uploads
  },
  {
    path: '/server',
    name: 'Server',
    component: Server
  },
  {
    path: '/shares',
    name: 'Shares',
    component: Shares
  }
]

// Create router
const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(createPinia())

// Route Guard für Authentifizierung - nach Pinia Setup
app.use(router)

// Kein Route Guard - Authentifizierung wird in App.vue gehandhabt

app.mount('#app')
