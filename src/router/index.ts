import { createRouter, createWebHistory } from 'vue-router'

import { ROUTE_PATH_DEFAULT } from '@/shared/constants/routes'

import app from './modules/app'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL || ROUTE_PATH_DEFAULT),
  routes: [
    ...app,
    { path: '/:pathMatch(.*)*', redirect: ROUTE_PATH_DEFAULT },
  ],
})

export default router
