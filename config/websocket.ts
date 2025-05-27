import { WebSocketConfig } from '@/types/chat'

export const WEBSOCKET_CONFIG: WebSocketConfig = {
  wsUrl: process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/api/v1/ws',
  sseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  reconnectDelay: 3000,
  connectionTimeout: 8000,
  maxReconnectAttempts: 5
}

export const CHAT_CONFIG = {
  initialMessage: "¡Hola! Soy AsistiBot. ¿En qué puedo ayudarte hoy?",
  sseTimeout: 60000,
  messageRetryDelay: 100
} 