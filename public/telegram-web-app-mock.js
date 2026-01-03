/**
 * Telegram WebApp Mock для локальной разработки
 * Эмулирует Telegram WebApp API для тестирования без реального Telegram окружения
 */

(function () {
  'use strict'

  // Ключ для localStorage
  const STORAGE_KEY = 'telegram_webapp_initdata'
  const STORAGE_KEY_UNSAFE = 'telegram_webapp_initdata_unsafe'

  /**
   * Проверяет, является ли initData полным (содержит обязательные поля)
   */
  function isInitDataComplete(initData) {
    if (!initData || typeof initData !== 'string') {
      return false
    }

    try {
      const urlParams = new URLSearchParams(initData)
      // Проверяем наличие обязательных полей для валидного initData
      const hasHash = urlParams.has('hash')
      const hasUser = urlParams.has('user')
      const hasAuthDate = urlParams.has('auth_date')

      // Минимум должны быть hash и user для полного initData
      return hasHash && hasUser && hasAuthDate
    }
    catch (error) {
      console.warn('[TelegramMock] Ошибка при проверке полноты initData:', error)
      return false
    }
  }

  /**
   * Парсит initData из query параметров или localStorage
   */
  function getInitData() {
    // Проверяем localStorage сначала (приоритет сохраненному значению)
    const initDataFromStorage = localStorage.getItem(STORAGE_KEY)
    const isStorageComplete = isInitDataComplete(initDataFromStorage)

    // Проверяем query параметры
    const urlParams = new URLSearchParams(window.location.search)
    const initDataFromUrl = urlParams.get('initData')
    const isUrlComplete = isInitDataComplete(initDataFromUrl)

    // Если в localStorage есть полное значение, используем его
    if (isStorageComplete) {
      console.log('[TelegramMock] ✅ Используется полный initData из localStorage')
      return initDataFromStorage
    }

    // Если в query параметрах есть полное значение, используем его и сохраняем
    if (initDataFromUrl && isUrlComplete) {
      console.log('[TelegramMock] ✅ Используется полный initData из query параметров, сохраняем в localStorage')
      localStorage.setItem(STORAGE_KEY, initDataFromUrl)
      return initDataFromUrl
    }

    // Если в query параметрах есть значение (даже неполное), но в localStorage нет полного
    if (initDataFromUrl && !isStorageComplete) {
      console.warn('[TelegramMock] ⚠️ initData из query параметров неполный, но используем его (localStorage пуст или неполный)')
      // Не сохраняем неполное значение в localStorage, чтобы не перезаписать полное
      return initDataFromUrl
    }

    // Если в localStorage есть значение (даже неполное), используем его
    if (initDataFromStorage) {
      console.warn('[TelegramMock] ⚠️ Используется initData из localStorage (может быть неполным)')
      return initDataFromStorage
    }

    return null
  }

  /**
   * Парсит initData и возвращает объект initDataUnsafe
   */
  function parseInitDataUnsafe(initData) {
    if (!initData) {
      return {}
    }

    try {
      const urlParams = new URLSearchParams(initData)
      const userParam = urlParams.get('user')
      const authDateParam = urlParams.get('auth_date')
      const queryIdParam = urlParams.get('query_id')
      const hashParam = urlParams.get('hash')

      const result = {
        hash: hashParam || undefined,
        auth_date: authDateParam ? Number.parseInt(authDateParam, 10) : undefined,
        query_id: queryIdParam || undefined,
      }

      if (userParam) {
        try {
          result.user = JSON.parse(decodeURIComponent(userParam))
        }
        catch (e) {
          console.warn('[TelegramMock] Ошибка парсинга user:', e)
        }
      }

      return result
    }
    catch (error) {
      console.error('[TelegramMock] Ошибка парсинга initData:', error)
      return {}
    }
  }

  /**
   * Создает мок MainButton
   */
  function createMainButton() {
    const state = {
      text: 'CONTINUE',
      color: '#2481cc',
      textColor: '#ffffff',
      isVisible: false,
      isActive: true,
      isProgressVisible: false,
      onClickCallback: null,
    }

    return {
      get text() { return state.text },
      set text(value) { state.text = value },
      get color() { return state.color },
      set color(value) { state.color = value },
      get textColor() { return state.textColor },
      set textColor(value) { state.textColor = value },
      get isVisible() { return state.isVisible },
      get isActive() { return state.isActive },
      get isProgressVisible() { return state.isProgressVisible },
      setText(text) {
        state.text = text
        return this
      },
      onClick(callback) {
        state.onClickCallback = callback
        return this
      },
      show() {
        state.isVisible = true
        return this
      },
      hide() {
        state.isVisible = false
        return this
      },
      enable() {
        state.isActive = true
        return this
      },
      disable() {
        state.isActive = false
        return this
      },
      showProgress(leaveActive) {
        state.isProgressVisible = true
        if (!leaveActive) {
          state.isActive = false
        }
        return this
      },
      hideProgress() {
        state.isProgressVisible = false
        state.isActive = true
        return this
      },
      setParams(params) {
        if (params.text !== undefined)
          state.text = params.text
        if (params.color !== undefined)
          state.color = params.color
        if (params.text_color !== undefined)
          state.textColor = params.text_color
        if (params.is_active !== undefined)
          state.isActive = params.is_active
        if (params.is_visible !== undefined)
          state.isVisible = params.is_visible
        return this
      },
      _triggerClick() {
        if (state.onClickCallback) {
          state.onClickCallback()
        }
      },
    }
  }

  /**
   * Создает мок WebApp
   */
  function createWebApp() {
    const initData = getInitData()
    const initDataUnsafe = parseInitDataUnsafe(initData)

    // Сохраняем initDataUnsafe в localStorage для использования vue-tg
    if (initDataUnsafe && Object.keys(initDataUnsafe).length > 0) {
      localStorage.setItem(STORAGE_KEY_UNSAFE, JSON.stringify(initDataUnsafe))
    }

    const eventHandlers = {}
    const mainButton = createMainButton()

    // Привязываем клик по MainButton к обработчику события
    mainButton.onClick(function () {
      if (eventHandlers.mainButtonClicked) {
        eventHandlers.mainButtonClicked.forEach(handler => handler())
      }
    })

    const webApp = {
      initData: initData || '',
      initDataUnsafe,
      colorScheme: 'light',
      themeParams: {
        bg_color: '#ffffff',
        text_color: '#000000',
        hint_color: '#999999',
        link_color: '#2481cc',
        button_color: '#2481cc',
        button_text_color: '#ffffff',
      },
      isExpanded: true,
      viewportHeight: window.innerHeight,
      viewportStableHeight: window.innerHeight,
      MainButton: mainButton,
      onEvent(eventType, eventHandler) {
        if (!eventHandlers[eventType]) {
          eventHandlers[eventType] = []
        }
        eventHandlers[eventType].push(eventHandler)
      },
      offEvent(eventType, eventHandler) {
        if (eventHandlers[eventType]) {
          const index = eventHandlers[eventType].indexOf(eventHandler)
          if (index > -1) {
            eventHandlers[eventType].splice(index, 1)
          }
        }
      },
      sendData(data) {
        console.log('[TelegramMock] sendData:', data)
      },
      ready() {
        console.log('[TelegramMock] WebApp ready() вызван')
      },
      expand() {
        console.log('[TelegramMock] WebApp expand() вызван')
        webApp.isExpanded = true
      },
      close() {
        console.log('[TelegramMock] WebApp close() вызван')
      },
      requestFullscreen() {
        console.log('[TelegramMock] requestFullscreen() вызван')
      },
      disableVerticalSwipes() {
        console.log('[TelegramMock] disableVerticalSwipes() вызван')
      },
    }

    // Обновляем viewport при изменении размера окна
    function updateViewport() {
      webApp.viewportHeight = window.innerHeight
      webApp.viewportStableHeight = window.innerHeight
      if (eventHandlers.viewportChanged) {
        eventHandlers.viewportChanged.forEach(handler => handler())
      }
    }

    window.addEventListener('resize', updateViewport)

    return webApp
  }

  /**
   * Проверяет, является ли текущее окружение локальной разработкой
   * Мок должен работать только в локальной разработке, не в проде
   */
  function isLocalDevelopment() {
    if (typeof window === 'undefined') {
      return false
    }

    const hostname = window.location.hostname

    // Разрешаем только для localhost и 127.0.0.1
    const isLocalhost = hostname === 'localhost'
      || hostname === '127.0.0.1'
      || hostname === '[::1]'
      || hostname.startsWith('192.168.')
      || hostname.startsWith('10.')
      || hostname.startsWith('172.16.')

    // Также проверяем, что это не продакшн домен (можно добавить проверку на ваш домен)
    const isProductionDomain = hostname.includes('vercel.app')
      || hostname.includes('netlify.app')
      || hostname.includes('github.io')
      || hostname.includes('firebaseapp.com')
      || hostname.includes('web.app')

    return isLocalhost && !isProductionDomain
  }

  // Инициализируем мок только если:
  // 1. Это локальная разработка
  // 2. Telegram WebApp еще не загружен
  if (typeof window !== 'undefined' && isLocalDevelopment() && !window.Telegram) {
    console.log('[TelegramMock] Инициализация мока Telegram WebApp для локальной разработки')

    const webApp = createWebApp()

    window.Telegram = {
      WebApp: webApp,
    }

    console.log('[TelegramMock] Telegram WebApp мок создан:', {
      hasInitData: !!webApp.initData,
      initDataLength: webApp.initData.length,
      hasUser: !!webApp.initDataUnsafe.user,
      userId: webApp.initDataUnsafe.user?.id,
    })

    // Показываем подсказку в консоли
    if (!webApp.initData) {
      console.warn('[TelegramMock] ⚠️ initData не найден. Добавьте ?initData=<ваш_initData> в URL или установите через localStorage.setItem("telegram_webapp_initdata", "<ваш_initData>")')
    }
  }
  else if (typeof window !== 'undefined' && !isLocalDevelopment()) {
    // В проде просто молчим - не логируем ничего
  }
  else if (window.Telegram && window.Telegram.WebApp) {
    console.log('[TelegramMock] Telegram WebApp уже загружен, мок не используется')
  }
})()
