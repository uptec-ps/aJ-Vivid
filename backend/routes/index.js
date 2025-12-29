import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/dashboard.vue'
import Downloads from '../views/downloads.vue'
import Uploads from '../views/uploads.vue'
import Testing from '../views/testing.vue'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/downloads',
    name: 'Downloads',
    component: Downloads
  },
  {
    path: '/uploads',
    name: 'Uploads',
    component: Uploads
  },
  {
    path: '/testing',
    name: 'Testing',
    component: Testing
  }
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router