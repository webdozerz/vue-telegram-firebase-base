import { useI18n as useVueI18n } from 'vue-i18n'

export const LOCALE_STORAGE_KEY = 'locale'

export default function useI18n() {
  const { locale, t, setLocaleMessage } = useVueI18n()

  const setLocale = (newLocale: string) => {
    locale.value = newLocale
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
    document.documentElement.lang = newLocale
  }

  return {
    locale,
    t,
    setLocale,
    setLocaleMessage,
  }
}
