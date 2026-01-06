import type { RouteRecordRaw } from 'vue-router'

import { adminGuard } from '@/router/middlewares/adminGuard'
import { ROUTE_PATH_ADMIN, ROUTE_PATH_ADMIN_CREATE_PROJECT, ROUTE_PATH_ADMIN_PROJECTS, ROUTE_PATH_DEFAULT } from '@/shared/constants'

const routes: RouteRecordRaw[] = [
  {
    path: ROUTE_PATH_DEFAULT,
    name: 'QProjects',
    component: () => import('@/pages/projects/QProjects.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
  {
    path: '/projects/:id',
    name: 'QProjectDetail',
    component: () => import('@/pages/projects/QProjectDetail.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
  {
    path: '/users/:id',
    name: 'QUserDetail',
    component: () => import('@/pages/users/QUserDetail.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
  {
    path: '/profile',
    name: 'QProfile',
    component: () => import('@/pages/profile/QProfile.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
  {
    path: '/search',
    name: 'QSearch',
    component: () => import('@/pages/search/QSearch.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
  {
    path: ROUTE_PATH_ADMIN,
    redirect: ROUTE_PATH_ADMIN_PROJECTS,
  },
  {
    path: ROUTE_PATH_ADMIN_PROJECTS,
    name: 'QAdminProjects',
    component: () => import('@/pages/admin/QAdminProjects.vue'),
    meta: {
      layout: 'LayoutMain',
      requiresAdmin: true,
    },
    beforeEnter: adminGuard,
  },
  {
    path: ROUTE_PATH_ADMIN_CREATE_PROJECT,
    name: 'QAdminCreateProject',
    component: () => import('@/pages/admin/QAdminCreateProject.vue'),
    meta: {
      layout: 'LayoutMain',
      requiresAdmin: true,
    },
    beforeEnter: adminGuard,
  },
]

export default routes
