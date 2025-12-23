import type { App } from 'vue'
import Aura from '@primeuix/themes/aura'
import PrimeVue from 'primevue/config'
import Toast from 'primevue/toast'
import ToastService from 'primevue/toastservice'

const PrimeVueComponents = {
  Toast,
}

export default {
  install: (app: App) => {
    app.use(PrimeVue, {
      theme: {
        preset: Aura,
      },
    })
    app.use(ToastService)

    Object.entries(PrimeVueComponents).forEach(([name, component]) => {
      app.component(name, component)
    })
  },
}
