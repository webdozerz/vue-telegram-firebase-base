import { useI18n } from 'vue-i18n'
import * as yup from 'yup'

export function createProjectSchema() {
  const { t } = useI18n()

  return yup.object({
    title: yup
      .string()
      .required(t('validation.required'))
      .min(3, t('forms.project.validation.titleMinLength'))
      .max(50, t('validation.max', { max: 50 })),
    description: yup
      .string()
      .required(t('validation.required'))
      .min(10, t('forms.project.validation.descriptionMinLength'))
      .max(1000, t('validation.max', { field: 'description', max: 1000 })),
    language: yup
      .string()
      .required(t('validation.required')),
    demo_url: yup
      .string()
      .nullable()
      .notRequired()
      .transform(value => value === '' ? null : value)
      .test('valid-url', t('validation.url'), (value) => {
        if (!value)
          return true

        // Проверяем наличие протокола
        const hasProtocol = value.startsWith('http://') || value.startsWith('https://')
        const urlToCheck = hasProtocol ? value : `https://${value}`

        try {
          const url = new URL(urlToCheck)
          // Проверяем, что есть hostname (домен)
          // Простые числа или текст без точки не являются валидными доменами
          if (!url.hostname || url.hostname.length === 0) {
            return false
          }
          // Проверяем, что hostname содержит точку (для доменов) или является localhost
          if (!url.hostname.includes('.') && url.hostname !== 'localhost') {
            return false
          }
          return true
        }
        catch {
          return false
        }
      }),
    repo_url: yup
      .string()
      .required(t('validation.required'))
      .test('is-git-url', t('validation.repo_url'), (value) => {
        if (!value)
          return false
        try {
          const url = new URL(value)
          const allowedHosts = ['github.com', 'gitlab.com', 'bitbucket.org']
          return allowedHosts.includes(url.hostname)
        }
        catch {
          return false
        }
      }),
    comments_disabled: yup
      .boolean()
      .notRequired()
      .default(false),
  })
}
