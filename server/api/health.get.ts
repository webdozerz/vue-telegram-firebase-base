import { defineEventHandler } from 'h3'
import { getCollection } from '../utils/firestore'

export default defineEventHandler(async () => {
  try {
    // Проверяем подключение к Firestore
    const usersCollection = getCollection('users')
    await usersCollection.limit(1).get()

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      environment: process.env.NODE_ENV || 'development'
    }
  } catch (error) {
    console.error('[health.get] Database connection error:', error)
    return {
      status: 'error',
      timestamp: new Date().toISOString(),
      database: 'disconnected',
      environment: process.env.NODE_ENV || 'development',
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
})
