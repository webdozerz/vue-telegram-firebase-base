import type { App } from 'vue'
import { configure } from 'vee-validate'
import * as yup from 'yup'

import useI18n from '@/shared/composables/useI18n'

const { t } = useI18n()

export default {
  install: (_app: App) => {
    configure({
      validateOnBlur: true,
      validateOnChange: true,
      validateOnInput: false,
      validateOnModelUpdate: true,
    })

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
