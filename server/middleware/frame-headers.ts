import { defineEventHandler } from 'h3'

/**
 * Middleware для удаления заголовка X-Frame-Options,
 * который Nitro устанавливает по умолчанию как DENY.
 * Удаляем этот заголовок, так как используем Content-Security-Policy
 * с директивой frame-ancestors для управления встраиванием.
 */
export default defineEventHandler(async (event) => {
  // Удаляем заголовок X-Frame-Options, установленный Nitro по умолчанию
  // Content-Security-Policy с frame-ancestors уже настроен в nuxt.config.ts
  // и имеет приоритет над X-Frame-Options
  // Используем прямой доступ к response для удаления заголовка
  if (event.node.res.headersSent === false) {
    event.node.res.removeHeader('X-Frame-Options')
  }
})
