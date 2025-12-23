import type { RouteRecordRaw } from 'vue-router'

import { ROUTE_PATH_DEFAULT } from '@/shared/constants'

const routes: RouteRecordRaw[] = [
  {
    path: ROUTE_PATH_DEFAULT,
    name: 'QHome',
    component: () => import('@/pages/home/QHome.vue'),
    meta: {
      layout: 'LayoutMain',
    },
  },
]

export default routes
