import type { App } from 'vue'
import Aura from '@primeuix/themes/aura'
import PrimeVue from 'primevue/config'
import ConfirmationService from 'primevue/confirmationservice'
import ConfirmDialog from 'primevue/confirmdialog'
import Toast from 'primevue/toast'
import ToastService from 'primevue/toastservice'

const PrimeVueComponents = {
  Toast,
  ConfirmDialog,
}

export default {
  install: (app: App) => {
    app.use(PrimeVue, {
      theme: {
        preset: Aura,
      },
    })
    app.use(ToastService)
    app.use(ConfirmationService)

    Object.entries(PrimeVueComponents).forEach(([name, component]) => {
      app.component(name, component)
    })
  },
}
