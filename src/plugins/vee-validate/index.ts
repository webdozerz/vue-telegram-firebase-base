import type { App } from 'vue'
import { configure } from 'vee-validate'

export default {
  install: (_app: App) => {
    configure({
      validateOnBlur: true,
      validateOnChange: true,
      validateOnInput: false,
      validateOnModelUpdate: true,
    })
  },
}
