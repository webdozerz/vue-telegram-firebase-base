import en from '@/locales/en.json'
import ru from '@/locales/ru.json'

export type MessageSchema = typeof ru

export type SupportedLocale = 'ru' | 'en'

// Типы для форматирования дат и чисел на основе Intl API
type DateTimeFormatOptions = Intl.DateTimeFormatOptions
type NumberFormatOptions = Intl.NumberFormatOptions

type DateTimeFormats = Record<
  SupportedLocale,
  Record<string, DateTimeFormatOptions>
>
type NumberFormats = Record<SupportedLocale, Record<string, NumberFormatOptions>>

export function getTextDirection(_locale: string): 'rtl' | 'ltr' {
  return 'ltr'
}

/**
 * Маппинг локалей в BCP 47 формат для корректного форматирования дат и чисел
 */
export function getBCP47Locale(locale: SupportedLocale): string {
  const mapping: Record<SupportedLocale, string> = {
    ru: 'ru-RU',
    en: 'en-US',
  }
  return mapping[locale]
}

export const getDefaultLocale = (): string => {
  return 'ru'
}

export const messages = {
  ru,
  en,
}

/**
 * Конфигурация форматов дат и времени для всех локалей
 */
export const datetimeFormats: DateTimeFormats = {
  ru: {
    short: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    },
    medium: {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
    long: {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
    datetime: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    },
    time: {
      hour: '2-digit',
      minute: '2-digit',
    },
  },
  en: {
    short: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    },
    medium: {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
    long: {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    },
    datetime: {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    },
    time: {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    },
  },
}

/**
 * Конфигурация форматов чисел для всех локалей
 */
export const numberFormats: NumberFormats = {
  ru: {
    decimal: {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    currency: {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    percent: {
      style: 'percent',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  },
  en: {
    decimal: {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    currency: {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
    percent: {
      style: 'percent',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    },
  },
}
