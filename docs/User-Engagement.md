# Стратегия ежедневной вовлеченности пользователей

## Обзор

Данный документ описывает стратегию и функциональность для привлечения пользователей и обеспечения их ежедневной активности в платформе PPHub.

## Текущее состояние проекта

### Реализованный функционал

- ✅ Просмотр проектов (недавние, топ-10)
- ✅ Создание и управление проектами
- ✅ Система рейтингов (звезды)
- ✅ Избранное (favorites)
- ✅ Профили пользователей
- ✅ Поиск с фильтрами
- ✅ Интеграция с Telegram

### В БД, но не реализовано

- ⚠️ Комментарии к проектам
- ⚠️ Лайки (вместо рейтинга)
- ⚠️ Просмотры проектов
- ⚠️ Статистика активности

---

## 1. Геймификация и достижения

### 1.1 Система достижений (Achievements)

Система достижений мотивирует пользователей выполнять различные действия и получать награды за прогресс.

#### Структура данных

```typescript
// Коллекция: achievements/{achievementId}
interface IAchievement {
  id: string
  title: string
  description: string
  icon: string // название иконки или URL
  category: 'projects' | 'ratings' | 'social' | 'streak' | 'explorer'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  condition: {
    type: 'projects_count' | 'ratings_given' | 'days_streak' | 'comments_count' | 'favorites_count' | 'views_count'
    value: number
  }
  reward: {
    xp: number
  }
  createdAt: Timestamp
}

// Коллекция: users/{userId}/achievements/{achievementId}
interface IUserAchievement {
  achievementId: string
  unlockedAt: Timestamp
  progress?: number // для прогрессивных достижений (0-100)
  // Денормализация для быстрого доступа:
  title: string
  icon: string
  rarity: string
}
```

#### Примеры достижений

**Категория: Проекты**
- **"Первый шаг"** (common) - Создать первый проект
  - Условие: `projects_count >= 1`
  - Награда: 50 XP
  
- **"Плодовитый автор"** (rare) - Создать 10 проектов
  - Условие: `projects_count >= 10`
  - Награда: 200 XP
  
- **"Мастер проектов"** (epic) - Создать 50 проектов
  - Условие: `projects_count >= 50`
  - Награда: 1000 XP

**Категория: Рейтинги**
- **"Критик"** (common) - Поставить 10 оценок
  - Условие: `ratings_given >= 10`
  - Награда: 100 XP
  
- **"Эксперт"** (rare) - Поставить 50 оценок
  - Условие: `ratings_given >= 50`
  - Награда: 500 XP

**Категория: Социальное**
- **"Коллекционер"** (common) - Добавить 10 проектов в избранное
  - Условие: `favorites_count >= 10`
  - Награда: 75 XP
  
- **"Социальный"** (rare) - Оставить 20 комментариев
  - Условие: `comments_count >= 20`
  - Награда: 300 XP

**Категория: Стрики**
- **"Неделя активности"** (rare) - 7 дней подряд активности
  - Условие: `days_streak >= 7`
  - Награда: 250 XP
  
- **"Месяц активности"** (epic) - 30 дней подряд активности
  - Условие: `days_streak >= 30`
  - Награда: 2000 XP
  
- **"Легенда"** (legendary) - 100 дней подряд активности
  - Условие: `days_streak >= 100`
  - Награда: 10000 XP

**Категория: Исследователь**
- **"Исследователь"** (common) - Просмотреть 50 проектов
  - Условие: `views_count >= 50`
  - Награда: 100 XP
  
- **"Путешественник"** (rare) - Просмотреть 500 проектов
  - Условие: `views_count >= 500`
  - Награда: 750 XP

#### Реализация

**Cloud Function для проверки достижений:**

```typescript
// functions/src/checkAchievements.ts
export const checkUserAchievements = functions.firestore
  .document('users/{userId}')
  .onUpdate(async (change, context) => {
    const userId = context.params.userId
    const before = change.before.data()
    const after = change.after.data()
    
    // Получаем все достижения
    const achievementsSnapshot = await admin.firestore()
      .collection('achievements')
      .get()
    
    // Проверяем каждое достижение
    for (const achievementDoc of achievementsSnapshot.docs) {
      const achievement = achievementDoc.data()
      const condition = achievement.condition
      
      // Проверяем условие
      const userValue = after[condition.type] || 0
      if (userValue >= condition.value) {
        // Проверяем, не разблокировано ли уже
        const userAchievementRef = admin.firestore()
          .collection('users')
          .doc(userId)
          .collection('achievements')
          .doc(achievementDoc.id)
        
        const userAchievement = await userAchievementRef.get()
        
        if (!userAchievement.exists) {
          // Разблокируем достижение
          await userAchievementRef.set({
            achievementId: achievementDoc.id,
            unlockedAt: admin.firestore.FieldValue.serverTimestamp(),
            title: achievement.title,
            icon: achievement.icon,
            rarity: achievement.rarity,
          })
          
          // Начисляем XP
          await grantXP(userId, achievement.reward.xp)
          
          // Отправляем уведомление
          await sendAchievementNotification(userId, achievement)
        }
      }
    }
  })
```

---

### 1.2 Система уровней и опыта (XP System)

Система опыта и уровней создает прогрессию для пользователей и мотивирует их к активности.

#### Структура данных

```typescript
// Расширение users/{userId}
interface IUserStats {
  // ... существующие поля
  level: number // текущий уровень
  xp: number // текущий опыт
  totalXp: number // общий накопленный опыт
  xpToNextLevel: number // XP до следующего уровня
}

// Формула расчета уровня:
// level = floor(sqrt(totalXp / 100))
// xpToNextLevel = ((level + 1) ^ 2 * 100) - totalXp
```

#### Начисление XP за действия

```typescript
const XP_REWARDS = {
  CREATE_PROJECT: 10,
  RATE_PROJECT: 5,
  COMMENT: 3,
  ADD_FAVORITE: 2,
  VIEW_PROJECT: 1,
  COMPLETE_DAILY_QUEST: 25,
  MAINTAIN_STREAK: 5, // бонус за поддержание стрика
}
```

#### Cloud Function для начисления XP

```typescript
// functions/src/grantXP.ts
export async function grantXP(userId: string, amount: number) {
  const userRef = admin.firestore().collection('users').doc(userId)
  
  return admin.firestore().runTransaction(async (transaction) => {
    const userDoc = await transaction.get(userRef)
    const userData = userDoc.data()
    
    const currentTotalXp = userData?.totalXp || 0
    const currentLevel = userData?.level || 1
    const newTotalXp = currentTotalXp + amount
    
    // Вычисляем новый уровень
    const newLevel = Math.floor(Math.sqrt(newTotalXp / 100))
    const xpToNextLevel = ((newLevel + 1) ** 2 * 100) - newTotalXp
    
    // Обновляем данные пользователя
    transaction.update(userRef, {
      totalXp: newTotalXp,
      level: newLevel,
      xpToNextLevel: xpToNextLevel,
    })
    
    // Если уровень повысился, отправляем уведомление
    if (newLevel > currentLevel) {
      await sendLevelUpNotification(userId, newLevel)
    }
  })
}
```

---

## 2. Система стриков (Daily Streaks)

Система ежедневных стриков мотивирует пользователей заходить в приложение каждый день.

### 2.1 Структура данных

```typescript
// Расширение users/{userId}
interface IUserStreak {
  currentStreak: number // текущая серия дней
  longestStreak: number // максимальная серия за все время
  lastActiveDate: Timestamp // дата последней активности
  streakFreezeUsed: number // количество использованных "заморозок"
  streakFreezeAvailable: number // доступные заморозки
}

// Действия, которые считаются активностью:
// - Открытие приложения (отслеживается через Cloud Function)
// - Просмотр проекта
// - Оценка проекта
// - Комментарий
// - Добавление в избранное
```

### 2.2 Cloud Function для обновления стрика

```typescript
// functions/src/updateStreak.ts
export async function updateUserStreak(userId: string) {
  const userRef = admin.firestore().collection('users').doc(userId)
  const now = admin.firestore.Timestamp.now()
  
  return admin.firestore().runTransaction(async (transaction) => {
    const userDoc = await transaction.get(userRef)
    const userData = userDoc.data()
    
    const lastActiveDate = userData?.lastActiveDate?.toDate()
    const currentStreak = userData?.currentStreak || 0
    const longestStreak = userData?.longestStreak || 0
    
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const lastActive = lastActiveDate ? new Date(lastActiveDate) : null
    if (lastActive) {
      lastActive.setHours(0, 0, 0, 0)
    }
    
    const daysDiff = lastActive 
      ? Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24))
      : 999
    
    let newStreak = currentStreak
    
    if (daysDiff === 0) {
      // Уже активен сегодня, ничего не меняем
      return
    } else if (daysDiff === 1) {
      // Продолжаем стрик
      newStreak = currentStreak + 1
    } else {
      // Стрик прерван
      newStreak = 1
    }
    
    const newLongestStreak = Math.max(longestStreak, newStreak)
    
    transaction.update(userRef, {
      currentStreak: newStreak,
      longestStreak: newLongestStreak,
      lastActiveDate: now,
    })
    
    // Начисляем бонус XP за поддержание стрика
    if (newStreak > 1) {
      await grantXP(userId, XP_REWARDS.MAINTAIN_STREAK)
    }
    
    // Отправляем уведомление о риске потерять стрик (если не активен сегодня)
    if (daysDiff > 1 && currentStreak > 0) {
      await sendStreakWarningNotification(userId, currentStreak)
    }
  })
}
```

### 2.3 Scheduled Function для проверки стриков

```typescript
// functions/src/checkStreaks.ts
export const checkStreaksDaily = functions.pubsub
  .schedule('0 23 * * *') // Каждый день в 23:00 UTC
  .timeZone('UTC')
  .onRun(async (context) => {
    const usersSnapshot = await admin.firestore()
      .collection('users')
      .get()
    
    const batch = admin.firestore().batch()
    let batchCount = 0
    
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data()
      const lastActiveDate = userData?.lastActiveDate?.toDate()
      const currentStreak = userData?.currentStreak || 0
      
      if (!lastActiveDate || currentStreak === 0) continue
      
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const lastActive = new Date(lastActiveDate)
      lastActive.setHours(0, 0, 0, 0)
      
      const daysDiff = Math.floor((today.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24))
      
      // Если пользователь не был активен сегодня и стрик > 0, отправляем предупреждение
      if (daysDiff === 0 && currentStreak > 0) {
        // Пользователь активен сегодня, все хорошо
        continue
      }
      
      if (daysDiff >= 1 && currentStreak > 0) {
        // Отправляем уведомление о риске потерять стрик
        await sendStreakWarningNotification(userDoc.id, currentStreak)
      }
    }
    
    return null
  })
```

### 2.4 Визуализация стриков

**Календарь активности (как GitHub Contributions):**

```typescript
interface IActivityCalendar {
  year: number
  months: Array<{
    month: number
    days: Array<{
      date: Date
      activityLevel: 0 | 1 | 2 | 3 | 4 // 0 = нет активности, 4 = высокая активность
      actionsCount: number
    }>
  }>
}
```

---

## 3. Ежедневные задания (Daily Quests)

Ежедневные задания дают пользователям конкретные цели на день и мотивируют к активности.

### 3.1 Структура данных

```typescript
// Коллекция: daily_quests/{questId}
interface IDailyQuest {
  id: string
  title: string
  description: string
  icon: string
  type: 'view_projects' | 'rate_project' | 'add_favorite' | 'comment' | 'create_project' | 'explore_language'
  target: number // например, просмотреть 5 проектов
  reward: {
    xp: number
  }
  difficulty: 'easy' | 'medium' | 'hard'
  createdAt: Timestamp
}

// Коллекция: users/{userId}/daily_quests/{date}
interface IUserDailyQuests {
  date: string // формат: YYYY-MM-DD
  quests: Array<{
    questId: string
    progress: number
    completed: boolean
    completedAt?: Timestamp
  }>
  resetAt: Timestamp // время сброса (следующий день в 00:00 UTC)
}
```

### 3.2 Примеры ежедневных заданий

**Легкие задания:**
- **"Исследователь"** - Просмотреть 5 проектов
  - Награда: 25 XP
  
- **"Оценщик"** - Поставить 3 оценки
  - Награда: 30 XP
  
- **"Коллекционер"** - Добавить 2 проекта в избранное
  - Награда: 20 XP

**Средние задания:**
- **"Комментатор"** - Оставить комментарий к проекту
  - Награда: 50 XP
  
- **"Эксплорер"** - Просмотреть проекты на 3 разных языках программирования
  - Награда: 75 XP

**Сложные задания:**
- **"Создатель"** - Создать новый проект
  - Награда: 100 XP
  
- **"Активный критик"** - Поставить 10 оценок
  - Награда: 150 XP

### 3.3 Cloud Function для генерации ежедневных заданий

```typescript
// functions/src/generateDailyQuests.ts
export const generateDailyQuests = functions.pubsub
  .schedule('0 0 * * *') // Каждый день в 00:00 UTC
  .timeZone('UTC')
  .onRun(async (context) => {
    const usersSnapshot = await admin.firestore()
      .collection('users')
      .get()
    
    const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD
    
    // Получаем все доступные задания
    const questsSnapshot = await admin.firestore()
      .collection('daily_quests')
      .get()
    
    const availableQuests = questsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }))
    
    // Генерируем задания для каждого пользователя
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id
      
      // Выбираем случайные задания (3 легких, 2 средних, 1 сложное)
      const easyQuests = availableQuests.filter(q => q.difficulty === 'easy')
      const mediumQuests = availableQuests.filter(q => q.difficulty === 'medium')
      const hardQuests = availableQuests.filter(q => q.difficulty === 'hard')
      
      const selectedQuests = [
        ...getRandomItems(easyQuests, 3),
        ...getRandomItems(mediumQuests, 2),
        ...getRandomItems(hardQuests, 1),
      ]
      
      const userQuests = selectedQuests.map(quest => ({
        questId: quest.id,
        progress: 0,
        completed: false,
      }))
      
      await admin.firestore()
        .collection('users')
        .doc(userId)
        .collection('daily_quests')
        .doc(today)
        .set({
          date: today,
          quests: userQuests,
          resetAt: admin.firestore.Timestamp.fromDate(
            new Date(Date.now() + 24 * 60 * 60 * 1000)
          ),
        })
    }
    
    return null
  })

function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = [...array].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, Math.min(count, shuffled.length))
}
```

### 3.4 Cloud Function для обновления прогресса заданий

```typescript
// functions/src/updateQuestProgress.ts
export async function updateQuestProgress(
  userId: string,
  actionType: string,
  increment: number = 1
) {
  const today = new Date().toISOString().split('T')[0]
  const userQuestsRef = admin.firestore()
    .collection('users')
    .doc(userId)
    .collection('daily_quests')
    .doc(today)
  
  const userQuestsDoc = await userQuestsRef.get()
  
  if (!userQuestsDoc.exists) {
    // Если заданий нет, создаем их
    await generateDailyQuestsForUser(userId)
    return
  }
  
  const userQuests = userQuestsDoc.data()
  const quests = userQuests.quests || []
  
  const batch = admin.firestore().batch()
  let hasUpdates = false
  
  for (let i = 0; i < quests.length; i++) {
    const quest = quests[i]
    
    if (quest.completed) continue
    
    // Получаем информацию о задании
    const questDoc = await admin.firestore()
      .collection('daily_quests')
      .doc(quest.questId)
      .get()
    
    if (!questDoc.exists) continue
    
    const questData = questDoc.data()
    
    // Проверяем, соответствует ли действие типу задания
    if (questData.type !== actionType) continue
    
    // Обновляем прогресс
    const newProgress = Math.min(quest.progress + increment, questData.target)
    const isCompleted = newProgress >= questData.target
    
    quests[i] = {
      ...quest,
      progress: newProgress,
      completed: isCompleted,
      completedAt: isCompleted 
        ? admin.firestore.FieldValue.serverTimestamp() 
        : quest.completedAt,
    }
    
    hasUpdates = true
    
    // Если задание выполнено, начисляем награду
    if (isCompleted && !quest.completed) {
      await grantXP(userId, questData.reward.xp)
      await sendQuestCompletedNotification(userId, questData)
    }
  }
  
  if (hasUpdates) {
    batch.update(userQuestsRef, { quests })
    await batch.commit()
  }
}
```

---

## 4. Уведомления и напоминания

Система уведомлений информирует пользователей о важных событиях и мотивирует к активности.

### 4.1 Структура данных

```typescript
// Коллекция: users/{userId}/notifications/{notificationId}
interface INotification {
  id: string
  type: 'achievement' | 'quest_completed' | 'streak_warning' | 'new_follower' | 'project_rated' | 'comment_reply' | 'level_up'
  title: string
  message: string
  data?: Record<string, any> // дополнительные данные
  read: boolean
  createdAt: Timestamp
  readAt?: Timestamp
}

// Типы уведомлений:
// - achievement: Разблокировано новое достижение
// - quest_completed: Выполнено ежедневное задание
// - streak_warning: Предупреждение о риске потерять стрик
// - new_follower: Новый подписчик
// - project_rated: Кто-то оценил ваш проект
// - comment_reply: Ответ на ваш комментарий
// - level_up: Повышение уровня
```

### 4.2 Интеграция с Telegram Bot

```typescript
// functions/src/sendTelegramNotification.ts
export async function sendTelegramNotification(
  userId: string,
  notification: INotification
) {
  // Получаем telegram_id пользователя
  const userDoc = await admin.firestore()
    .collection('users')
    .doc(userId)
    .get()
  
  const telegramId = userDoc.data()?.telegram_id
  
  if (!telegramId) return
  
  // Отправляем сообщение через Telegram Bot API
  const botToken = functions.config().telegram.bot_token
  const message = formatNotificationMessage(notification)
  
  await axios.post(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    chat_id: telegramId,
    text: message,
    parse_mode: 'HTML',
  })
}

function formatNotificationMessage(notification: INotification): string {
  const icons = {
    achievement: '🏆',
    quest_completed: '✅',
    streak_warning: '🔥',
    new_follower: '👤',
    project_rated: '⭐',
    comment_reply: '💬',
    level_up: '🎉',
  }
  
  const icon = icons[notification.type] || '🔔'
  
  return `${icon} <b>${notification.title}</b>\n\n${notification.message}`
}
```

### 4.3 Примеры уведомлений

**Достижение разблокировано:**
```
🏆 Достижение разблокировано!

Вы получили достижение "Первый шаг"!
Создайте свой первый проект и получите +50 XP.
```

**Предупреждение о стрике:**
```
🔥 Не теряйте стрик!

У вас активная серия из 7 дней! 
Зайдите в приложение сегодня, чтобы не потерять прогресс.
```

**Задание выполнено:**
```
✅ Задание выполнено!

Вы выполнили задание "Исследователь"!
Получено: +25 XP
```

---

## 5. Социальные функции

### 5.1 Подписки и подписчики

Система подписок позволяет пользователям следить за интересными авторами.

#### Структура данных

```typescript
// Коллекция: follows/{followId}
interface IFollow {
  id: string
  followerId: string // кто подписывается
  followingId: string // на кого подписываются
  createdAt: Timestamp
}

// Расширение users/{userId}
interface IUser {
  // ... существующие поля
  followersCount: number // количество подписчиков
  followingCount: number // количество подписок
}

// Для текущего пользователя:
interface IUserWithFollowStatus extends IUser {
  isFollowing?: boolean // подписан ли текущий пользователь
}
```

#### Cloud Function для обновления счетчиков

```typescript
// functions/src/updateFollowCounters.ts
export const updateFollowCounters = functions.firestore
  .document('follows/{followId}')
  .onWrite(async (change, context) => {
    const followId = context.params.followId
    const before = change.before.data()
    const after = change.after.data()
    
    // Если создается новая подписка
    if (!before && after) {
      const followerId = after.followerId
      const followingId = after.followingId
      
      // Увеличиваем счетчики
      await admin.firestore()
        .collection('users')
        .doc(followingId)
        .update({
          followersCount: admin.firestore.FieldValue.increment(1),
        })
      
      await admin.firestore()
        .collection('users')
        .doc(followerId)
        .update({
          followingCount: admin.firestore.FieldValue.increment(1),
        })
      
      // Отправляем уведомление
      await sendNewFollowerNotification(followingId, followerId)
    }
    
    // Если подписка удаляется
    if (before && !after) {
      const followerId = before.followerId
      const followingId = before.followingId
      
      // Уменьшаем счетчики
      await admin.firestore()
        .collection('users')
        .doc(followingId)
        .update({
          followersCount: admin.firestore.FieldValue.increment(-1),
        })
      
      await admin.firestore()
        .collection('users')
        .doc(followerId)
        .update({
          followingCount: admin.firestore.FieldValue.increment(-1),
        })
    }
  })
```

#### Лента проектов от подписок

```typescript
// API: GET /api/projects/feed
// Возвращает проекты от авторов, на которых подписан пользователь
// Сортировка: по дате создания (новые сначала)
// Пагинация: 20 проектов на страницу
```

### 5.2 Комментарии к проектам

Система комментариев позволяет пользователям обсуждать проекты.

#### Структура данных

```typescript
// Коллекция: projects/{projectId}/comments/{commentId}
interface IComment {
  id: string
  projectId: string
  userId: string
  content: string
  parentId?: string // для ответов на комментарии
  createdAt: Timestamp
  updatedAt: Timestamp
  likesCount: number
  repliesCount: number
  // Денормализация для быстрого отображения:
  userDisplayName: string
  userAvatarUrl?: string
  userUsername?: string
}

// Расширение projects/{projectId}
interface IProject {
  // ... существующие поля
  commentsCount: number // количество комментариев
}
```

#### Cloud Function для обновления счетчиков

```typescript
// functions/src/updateCommentCounters.ts
export const updateCommentCounters = functions.firestore
  .document('projects/{projectId}/comments/{commentId}')
  .onWrite(async (change, context) => {
    const projectId = context.params.projectId
    const before = change.before.data()
    const after = change.after.data()
    
    const projectRef = admin.firestore()
      .collection('projects')
      .doc(projectId)
    
    // Если создается новый комментарий
    if (!before && after) {
      await projectRef.update({
        commentsCount: admin.firestore.FieldValue.increment(1),
      })
      
      // Если это ответ на комментарий
      if (after.parentId) {
        const parentCommentRef = admin.firestore()
          .collection('projects')
          .doc(projectId)
          .collection('comments')
          .doc(after.parentId)
        
        await parentCommentRef.update({
          repliesCount: admin.firestore.FieldValue.increment(1),
        })
      }
      
      // Отправляем уведомление владельцу проекта
      const projectDoc = await projectRef.get()
      const ownerId = projectDoc.data()?.owner_id
      
      if (ownerId && ownerId !== after.userId) {
        await sendCommentNotification(ownerId, projectId, after.userId)
      }
    }
    
    // Если комментарий удаляется
    if (before && !after) {
      await projectRef.update({
        commentsCount: admin.firestore.FieldValue.increment(-1),
      })
      
      if (before.parentId) {
        const parentCommentRef = admin.firestore()
          .collection('projects')
          .doc(projectId)
          .collection('comments')
          .doc(before.parentId)
        
        await parentCommentRef.update({
          repliesCount: admin.firestore.FieldValue.increment(-1),
        })
      }
    }
  })
```

---

## 6. Персонализация и рекомендации

### 6.1 Система рекомендаций проектов

Алгоритм рекомендаций предлагает пользователям проекты на основе их активности.

#### Алгоритм рекомендаций

```typescript
interface IRecommendation {
  projectId: string
  reason: string // "Похож на проекты, которые вы оценили"
  score: number // релевантность (0-1)
}

// Факторы для рекомендаций:
// 1. Языки программирования из избранного (вес: 0.3)
// 2. Авторы, на которых подписан пользователь (вес: 0.25)
// 3. Похожие пользователи (вес: 0.2)
// 4. Популярные проекты в категориях интересов (вес: 0.15)
// 5. Новые проекты от интересных авторов (вес: 0.1)

async function getRecommendations(userId: string): Promise<IRecommendation[]> {
  const user = await getUser(userId)
  const userFavorites = await getFavorites(userId)
  const userRatings = await getRatings(userId)
  const userFollows = await getFollows(userId)
  
  // Собираем языки из избранного
  const favoriteLanguages = new Set<string>()
  for (const favorite of userFavorites) {
    if (favorite.language) {
      favoriteLanguages.add(favorite.language)
    }
  }
  
  // Получаем проекты по языкам
  const languageProjects = await getProjectsByLanguages(
    Array.from(favoriteLanguages)
  )
  
  // Получаем проекты от подписок
  const followingProjects = await getProjectsByAuthors(
    userFollows.map(f => f.followingId)
  )
  
  // Объединяем и ранжируем
  const allProjects = [...languageProjects, ...followingProjects]
  const recommendations = rankProjects(allProjects, user)
  
  return recommendations.slice(0, 20) // Топ-20 рекомендаций
}
```

### 6.2 Персональная лента

Раздел "Для вас" с персонализированными рекомендациями.

```typescript
// API: GET /api/projects/feed/personalized
// Возвращает проекты, отсортированные по релевантности для пользователя
```

---

## 7. Статистика и аналитика

### 7.1 Личная статистика пользователя

Расширенная статистика показывает прогресс пользователя.

#### Структура данных

```typescript
// Расширение users/{userId}
interface IUserStats {
  // Проекты
  projectsCreated: number
  projectsViews: number // сумма просмотров всех проектов
  averageRating: number // средний рейтинг проектов пользователя
  
  // Активность
  ratingsGiven: number
  commentsWritten: number
  favoritesAdded: number
  projectsViewed: number
  
  // Социальное
  followersCount: number
  followingCount: number
  
  // Время
  daysActive: number // количество дней с активностью
  currentStreak: number
  longestStreak: number
  
  // Достижения
  achievementsUnlocked: number
  totalAchievements: number
  
  // Опыт
  level: number
  totalXp: number
  xpToNextLevel: number
  
  // Языки программирования (топ-5)
  topLanguages: Array<{
    language: string
    projectsCount: number
  }>
}
```

### 7.2 Визуализация статистики

**Графики активности:**
- Активность по дням недели
- Активность по месяцам
- График стриков (календарь активности)

**Топ языков программирования:**
- Круговая диаграмма языков из проектов
- График распределения по языкам

**Прогресс по достижениям:**
- Список всех достижений с прогрессом
- Категории достижений

---

## 8. Соревновательные элементы

### 8.1 Рейтинги и таблицы лидеров

Таблицы лидеров создают соревновательный элемент и мотивируют к активности.

#### Структура данных

```typescript
// Коллекция: leaderboards/{period}/{category}
interface ILeaderboard {
  period: 'week' | 'month' | 'all_time'
  category: 'projects' | 'ratings' | 'activity' | 'streak' | 'xp'
  updatedAt: Timestamp
  entries: Array<{
    userId: string
    rank: number
    score: number
    // Денормализация для быстрого отображения:
    userDisplayName: string
    userAvatarUrl?: string
    userUsername?: string
  }>
}
```

#### Категории рейтингов

**Топ авторов:**
- По количеству созданных проектов
- По суммарным просмотрам проектов
- По среднему рейтингу проектов

**Топ оценщиков:**
- По количеству поставленных оценок
- По активности (комментарии + оценки)

**Топ стриков:**
- По текущей длине стрика
- По максимальной длине стрика

**Топ по XP:**
- По общему опыту
- По уровню

#### Cloud Function для обновления рейтингов

```typescript
// functions/src/updateLeaderboards.ts
export const updateLeaderboards = functions.pubsub
  .schedule('0 */6 * * *') // Каждые 6 часов
  .timeZone('UTC')
  .onRun(async (context) => {
    const periods = ['week', 'month', 'all_time']
    const categories = ['projects', 'ratings', 'activity', 'streak', 'xp']
    
    for (const period of periods) {
      for (const category of categories) {
        await updateLeaderboard(period, category)
      }
    }
    
    return null
  })

async function updateLeaderboard(period: string, category: string) {
  let query = admin.firestore().collection('users')
  
  // Применяем фильтры в зависимости от периода и категории
  const now = admin.firestore.Timestamp.now()
  const weekAgo = admin.firestore.Timestamp.fromMillis(
    now.toMillis() - 7 * 24 * 60 * 60 * 1000
  )
  const monthAgo = admin.firestore.Timestamp.fromMillis(
    now.toMillis() - 30 * 24 * 60 * 60 * 1000
  )
  
  if (period === 'week') {
    query = query.where('lastActiveDate', '>=', weekAgo)
  } else if (period === 'month') {
    query = query.where('lastActiveDate', '>=', monthAgo)
  }
  
  const usersSnapshot = await query.get()
  
  const entries = usersSnapshot.docs
    .map(doc => {
      const data = doc.data()
      let score = 0
      
      switch (category) {
        case 'projects':
          score = data.projectsCreated || 0
          break
        case 'ratings':
          score = data.ratingsGiven || 0
          break
        case 'activity':
          score = (data.ratingsGiven || 0) + (data.commentsWritten || 0)
          break
        case 'streak':
          score = data.currentStreak || 0
          break
        case 'xp':
          score = data.totalXp || 0
          break
      }
      
      return {
        userId: doc.id,
        score,
        userDisplayName: data.display_name || data.username || 'Unknown',
        userAvatarUrl: data.avatar_url,
        userUsername: data.username,
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 100) // Топ-100
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }))
  
  await admin.firestore()
    .collection('leaderboards')
    .doc(period)
    .collection(category)
    .doc('current')
    .set({
      period,
      category,
      entries,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })
}
```

---

## 9. Визуальные улучшения

### 9.1 Бейджи и значки

Визуальные элементы для отображения достижений и статуса.

#### Бейджи в профиле

```typescript
interface IBadge {
  id: string
  type: 'achievement' | 'level' | 'streak' | 'special'
  title: string
  icon: string
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  displayOrder: number
}
```

**Примеры бейджей:**
- Бейдж уровня (например, "Уровень 10")
- Бейдж стрика (например, "🔥 30 дней")
- Бейджи достижений (отображаются в профиле)
- Специальные бейджи (например, "Основатель", "Бета-тестер")

### 9.2 Анимации и эффекты

**Анимации для улучшения UX:**
- Анимация разблокировки достижения (confetti эффект)
- Анимация получения XP (число поднимается вверх)
- Прогресс-бары для квестов с анимацией заполнения
- Анимация повышения уровня

---

## 10. Интеграция с Telegram

### 10.1 Telegram Bot для уведомлений

Расширенная интеграция с Telegram для уведомлений и взаимодействия.

#### Команды бота

```
/start - Начать работу с ботом
/stats - Показать статистику пользователя
/streak - Показать текущий стрик
/achievements - Показать достижения
/quests - Показать ежедневные задания
/leaderboard - Показать таблицу лидеров
/help - Помощь
```

#### Еженедельный дайджест

```typescript
// functions/src/weeklyDigest.ts
export const sendWeeklyDigest = functions.pubsub
  .schedule('0 9 * * 1') // Каждый понедельник в 9:00 UTC
  .timeZone('UTC')
  .onRun(async (context) => {
    const usersSnapshot = await admin.firestore()
      .collection('users')
      .get()
    
    for (const userDoc of usersSnapshot.docs) {
      const userId = userDoc.id
      const userData = userDoc.data()
      
      // Собираем статистику за неделю
      const weeklyStats = await getWeeklyStats(userId)
      
      // Формируем сообщение
      const message = formatWeeklyDigest(userData, weeklyStats)
      
      // Отправляем через Telegram Bot
      await sendTelegramMessage(userData.telegram_id, message)
    }
    
    return null
  })

function formatWeeklyDigest(user: any, stats: any): string {
  return `
📊 Ваша недельная статистика:

✨ Создано проектов: ${stats.projectsCreated}
⭐ Поставлено оценок: ${stats.ratingsGiven}
💬 Написано комментариев: ${stats.commentsWritten}
🔥 Текущий стрик: ${stats.currentStreak} дней
🏆 Разблокировано достижений: ${stats.achievementsUnlocked}
📈 Получено XP: ${stats.xpGained}

Продолжайте в том же духе! 💪
  `.trim()
}
```

---

## Приоритеты внедрения

### Фаза 1: Быстрый эффект (1-2 недели)

1. ✅ **Система стриков (Daily Streaks)**
   - Отслеживание ежедневной активности
   - Cloud Function для обновления стриков
   - Визуализация в профиле

2. ✅ **Базовые достижения (5-10 штук)**
   - Создание структуры данных
   - Cloud Function для проверки достижений
   - Отображение в профиле

3. ✅ **Уведомления через Telegram**
   - Интеграция с Telegram Bot API
   - Базовые типы уведомлений
   - Отправка уведомлений о достижениях и стриках

4. ✅ **Комментарии к проектам**
   - Структура данных
   - API для создания/чтения комментариев
   - UI компоненты

### Фаза 2: Средний срок (3-4 недели)

5. ✅ **Ежедневные задания**
   - Генерация заданий
   - Отслеживание прогресса
   - Награды за выполнение

6. ✅ **Система XP и уровней**
   - Начисление XP за действия
   - Расчет уровней
   - Визуализация прогресса

7. ✅ **Подписки и лента**
   - Система подписок
   - Лента проектов от подписок
   - Уведомления о новых проектах

8. ✅ **Расширенные достижения**
   - Добавление большего количества достижений
   - Категории достижений
   - Редкие достижения

### Фаза 3: Долгосрочно (1-2 месяца)

9. ✅ **Рекомендации проектов**
   - Алгоритм рекомендаций
   - Персональная лента
   - Оптимизация алгоритма

10. ✅ **Рейтинги и таблицы лидеров**
    - Еженедельные/месячные рейтинги
    - Различные категории
    - Cloud Function для обновления

11. ✅ **Расширенная аналитика**
    - Детальная статистика пользователя
    - Графики активности
    - Визуализация данных

12. ✅ **Социальные функции**
    - Лайки на комментарии
    - Шаринг проектов
    - Расширенные уведомления

---

## Технические рекомендации

### Cloud Functions для автоматизации

Необходимые Cloud Functions:

1. **Сброс ежедневных квестов** (scheduled, каждый день в 00:00 UTC)
2. **Проверка стриков** (scheduled, каждый день в 23:00 UTC)
3. **Начисление XP за действия** (onCreate triggers)
4. **Проверка достижений** (onUpdate triggers для user stats)
5. **Отправка уведомлений в Telegram** (onCreate triggers)
6. **Обновление рейтингов** (scheduled, каждые 6 часов)
7. **Еженедельный дайджест** (scheduled, каждый понедельник)

### Оптимизация производительности

**Денормализация данных:**
- Хранить счетчики в документах (followersCount, achievementsCount)
- Хранить данные пользователя в комментариях (userDisplayName, userAvatarUrl)
- Кэшировать рейтинги через Cloud Functions

**Индексы Firestore:**
```json
{
  "indexes": [
    {
      "collectionGroup": "comments",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "projectId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "follows",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "followerId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    },
    {
      "collectionGroup": "follows",
      "queryScope": "COLLECTION",
      "fields": [
        { "fieldPath": "followingId", "order": "ASCENDING" },
        { "fieldPath": "createdAt", "order": "DESCENDING" }
      ]
    }
  ]
}
```

### Безопасность

**Security Rules для новых коллекций:**

```javascript
// achievements - только чтение для всех
match /achievements/{achievementId} {
  allow read: if true;
  allow write: if false; // только через Cloud Functions
}

// daily_quests - только чтение для всех
match /daily_quests/{questId} {
  allow read: if true;
  allow write: if false; // только через Cloud Functions
}

// users/{userId}/achievements - чтение только своего профиля
match /users/{userId}/achievements/{achievementId} {
  allow read: if request.auth != null;
  allow write: if false; // только через Cloud Functions
}

// users/{userId}/daily_quests - чтение только своего профиля
match /users/{userId}/daily_quests/{date} {
  allow read: if request.auth != null && request.auth.uid == userId;
  allow write: if false; // только через Cloud Functions
}

// users/{userId}/notifications - чтение и обновление только своих
match /users/{userId}/notifications/{notificationId} {
  allow read: if request.auth != null && request.auth.uid == userId;
  allow update: if request.auth != null && request.auth.uid == userId;
  allow create: if false; // только через Cloud Functions
}

// follows - создание только своих подписок
match /follows/{followId} {
  allow read: if true;
  allow create: if request.auth != null && 
    request.resource.data.followerId == request.auth.uid;
  allow delete: if request.auth != null && 
    resource.data.followerId == request.auth.uid;
}

// projects/{projectId}/comments - создание только авторизованными
match /projects/{projectId}/comments/{commentId} {
  allow read: if true;
  allow create: if request.auth != null && 
    request.resource.data.userId == request.auth.uid;
  allow update: if request.auth != null && 
    resource.data.userId == request.auth.uid;
  allow delete: if request.auth != null && 
    resource.data.userId == request.auth.uid;
}

// leaderboards - только чтение
match /leaderboards/{period}/{category}/{docId} {
  allow read: if true;
  allow write: if false; // только через Cloud Functions
}
```

---

## Метрики успеха

### Ключевые метрики для отслеживания

1. **DAU (Daily Active Users)** - количество уникальных пользователей в день
2. **MAU (Monthly Active Users)** - количество уникальных пользователей в месяц
3. **Средняя длина стрика** - среднее количество дней подряд активности
4. **Процент пользователей, выполняющих ежедневные задания** - конверсия в выполнение заданий
5. **Количество разблокированных достижений на пользователя** - среднее количество достижений
6. **Время в приложении** - среднее время сессии
7. **Возвращаемость пользователей** - процент пользователей, вернувшихся на следующий день
8. **Retention Rate** - процент пользователей, остающихся активными через 7/30 дней

### Целевые показатели

- **DAU/MAU Ratio**: > 20% (хороший показатель вовлеченности)
- **Средняя длина стрика**: > 5 дней
- **Выполнение ежедневных заданий**: > 40% пользователей
- **Retention Day 7**: > 30%
- **Retention Day 30**: > 15%

---

## Заключение

Реализация предложенных функций значительно повысит ежедневную вовлеченность пользователей платформы PPHub. Рекомендуется начать с Фазы 1 для быстрого эффекта, затем постепенно внедрять функции из следующих фаз.

Ключевые принципы:
- **Геймификация** - превращение активности в игру
- **Социальность** - взаимодействие между пользователями
- **Персонализация** - индивидуальный опыт для каждого пользователя
- **Мотивация** - постоянные цели и награды
- **Уведомления** - напоминания и информирование о прогрессе

