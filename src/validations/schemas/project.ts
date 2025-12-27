import * as yup from 'yup'

import useI18n from '@/shared/composables/useI18n'

export function createProjectSchema() {
  const { t } = useI18n()

  return yup.object({
    title: yup
      .string()
      .required(t('validation.required'))
      .min(3, t('forms.project.validation.titleMinLength')),
    description: yup
      .string()
      .required(t('validation.required'))
      .min(10, t('forms.project.validation.descriptionMinLength')),
    language: yup
      .string()
      .required(t('validation.required')),
    tags: yup
      .array()
      .of(yup.string())
      .default([]),
    demo_url: yup
      .string()
      .nullable()
      .transform(value => value === '' ? null : value)
      .test('url', t('validation.url'), function (value) {
        if (!value || value.length === 0) {
          return true // Пустое значение допустимо для опционального поля
        }
        return yup.string().url().isValidSync(value)
      }),
    repo_url: yup
      .string()
      .nullable()
      .transform(value => value === '' ? null : value)
      .test('url', t('validation.url'), function (value) {
        if (!value || value.length === 0) {
          return true // Пустое значение допустимо для опционального поля
        }
        return yup.string().url().isValidSync(value)
      }),
  })
}
