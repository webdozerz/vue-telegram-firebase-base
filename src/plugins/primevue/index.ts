import type { App } from 'vue'
import Aura from '@primeuix/themes/aura'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'

const PrimeVueComponents = {
  install: (app: App) => {
    app.use(PrimeVue, {
      theme: {
        preset: Aura,
      },
    })
    app.use(ToastService)
  },
}

export default PrimeVueComponents
