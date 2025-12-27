import type { App } from 'vue'
import type { Composer } from 'vue-i18n'
import { configure } from 'vee-validate'
import * as yup from 'yup'

import { i18n } from '@/plugins/i18n'

export default {
  install: (_app: App) => {
    configure({
      validateOnBlur: true,
      validateOnChange: true,
      validateOnInput: false,
      validateOnModelUpdate: true,
    })

    const t = (i18n.global as unknown as Composer).t

    yup.setLocale({
      mixed: {
        required: () => t('validation.required'),
      },
      string: {
        min: ({ min }) => t('validation.min', { min }),
        max: ({ max }) => t('validation.max', { max }),
      },
    })
  },
}
