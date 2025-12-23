import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    layout: 'LayoutMain'
  }
}

export interface RouteParams {
  id: string
}
