import type { App } from 'vue'

import LayoutMain from './LayoutMain.vue'

export default {
  install: (app: App) => {
    app.component('LayoutMain', LayoutMain)
  },
}
