import type { App } from 'vue'
import { createI18n } from 'vue-i18n'

import type { MessageSchema, SupportedLocale } from './config'
import {
  datetimeFormats,
  getDefaultLocale,
  messages,
  numberFormats,
} from './config'

const i18n = createI18n<{
  message: MessageSchema
  datetime: Record<string, Intl.DateTimeFormatOptions>
  number: Record<string, Intl.NumberFormatOptions>
}, SupportedLocale>({
  legacy: false,
  locale: getDefaultLocale(),
  fallbackLocale: 'ru',
  messages,
  datetimeFormats,
  numberFormats,
})

export default {
  install: (app: App) => {
    app.use(i18n)
  },
}

export { i18n }
