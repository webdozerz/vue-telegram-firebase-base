/* eslint-disable node/prefer-global/process */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { Markup, Telegraf } from 'telegraf'

const botToken = process.env.TELEGRAM_BOT_TOKEN

if (!botToken) {
  console.error('[TelegramWebhook] ❌ TELEGRAM_BOT_TOKEN не установлен')
}

// Инициализация бота
const bot = new Telegraf(botToken!)

// Обработка команды /start
bot.start((ctx) => {
  const userName = ctx.from.first_name || 'пользователь'
  const welcomeMessage = `Привет, ${userName}! 👋

Добро пожаловать в PetHub!

Здесь ты можешь:
• Просматривать проекты разработчиков
• Оценивать и комментировать работы
• Добавлять проекты в избранное
• Искать интересные проекты

Открой приложение, чтобы начать! 🚀`

  ctx.reply(welcomeMessage, {
    reply_markup: Markup.inlineKeyboard([
      Markup.button.webApp('🚀 Открыть PetHub', 'https://pphub.vercel.app/'),
    ]).reply_markup,
  })
})

// Обработка ошибок бота
bot.catch((err, ctx) => {
  console.error('[TelegramWebhook] ❌ Ошибка в обработчике:', {
    error: err instanceof Error ? err.message : String(err),
    update: ctx.update,
  })
})

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('[TelegramWebhook] 📥 Входящий запрос:', {
    method: req.method,
    url: req.url,
    hasBody: !!req.body,
  })

  // Проверка токена
  if (!botToken) {
    console.error('[TelegramWebhook] ❌ TELEGRAM_BOT_TOKEN не установлен')
    return res.status(500).json({ error: 'Bot token not configured' })
  }

  // Обработка только POST запросов
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Обрабатываем update напрямую для serverless окружения
    await bot.handleUpdate(req.body)
    return res.status(200).json({ ok: true })
  }
  catch (error) {
    console.error('[TelegramWebhook] ❌ Ошибка при обработке webhook:', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
    return res.status(500).json({ error: 'Internal server error' })
  }
}
