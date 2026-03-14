import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/admin/login'
  },
  // 管理端路由
  {
    path: '/admin',
    name: 'Admin',
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'login',
        name: 'AdminLogin',
        component: () => import('../admin/views/Login.vue')
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('../admin/views/Dashboard.vue')
      },
      {
        path: 'user',
        name: 'AdminUser',
        component: () => import('../admin/views/User.vue')
      },
      {
        path: 'community',
        name: 'AdminCommunity',
        component: () => import('../admin/views/Community.vue')
      },
      {
        path: 'event',
        name: 'AdminEvent',
        component: () => import('../admin/views/Event.vue')
      },
      {
        path: 'notification',
        name: 'AdminNotification',
        component: () => import('../admin/views/Notification.vue')
      },
      {
        path: 'notice',
        name: 'AdminNotice',
        component: () => import('../admin/views/Notice.vue')
      },

    ]
  },
  // 用户端路由
  {
    path: '/user',
    name: 'User',
    redirect: '/user/home',
    children: [
      {
        path: 'login',
        name: 'UserLogin',
        component: () => import('../user/views/Login.vue')
      },
      {
        path: 'home',
        name: 'UserHome',
        component: () => import('../user/views/Home.vue')
      },
      {
        path: 'event',
        name: 'UserEvent',
        component: () => import('../user/views/Event.vue')
      },
      {
        path: 'notification',
        name: 'UserNotification',
        component: () => import('../user/views/Notification.vue')
      },
      {
        path: 'profile',
        name: 'UserProfile',
        component: () => import('../user/views/Profile.vue')
      },
      {
        path: 'interaction',
        name: 'UserInteraction',
        component: () => import('../user/views/Interaction.vue')
      },

    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router