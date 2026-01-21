import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'
import ReceiptsView from '@/views/ReceiptsView.vue'
import ReportsView from '@/views/ReportsView.vue'
import ChatView from '@/views/ChatView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView
    },
    {
      path: '/receipts',
      name: 'receipts',
      component: ReceiptsView
    },
    {
      path: '/reports',
      name: 'reports',
      component: ReportsView
    },
    {
      path: '/chat',
      name: 'chat',
      component: ChatView
    }
  ],
})

export default router
