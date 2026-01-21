import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/room/:id',
    name: 'Room',
    component: () => import('@/views/Room.vue')
  },
  {
    path: '/room/:id/upload',
    name: 'VideoUpload',
    component: () => import('@/views/VideoUpload.vue')
  },
  {
    path: '/room/:roomId/replay/:id?',
    name: 'Replay',
    component: () => import('@/views/Replay.vue')
  },
  {
    path: '/recommendation',
    name: 'Recommendation',
    component: () => import('@/views/Recommendation.vue')
  },
  {
    path: '/ai-recommendation',
    name: 'AIRecommendation',
    component: () => import('@/views/AIRecommendation.vue')
  },
  {
    path: '/translation',
    name: 'Translation',
    component: () => import('@/views/Translation.vue')
  },
  {
    path: '/room/:roomId/analytics',
    name: 'Analytics',
    component: () => import('@/views/Analytics.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  
  if (to.path !== '/login' && to.path !== '/register' && !token) {
    next('/login');
  } else if ((to.path === '/login' || to.path === '/register') && token) {
    next('/home');
  } else {
    next();
  }
});

export default router;
