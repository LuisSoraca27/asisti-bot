export interface ChatMessage {
  id: number
  type: 'user' | 'bot'
  message: string
  time: string
  isStreaming?: boolean
}

export interface ChatSession {
  sessionId: string | null
  isConnected: boolean
  isLoading: boolean
  messages: ChatMessage[]
}

export interface QuickAction {
  id: string
  icon: any
  label: string
  message: string
  color: string
}

export interface WebSocketConfig {
  wsUrl: string
  sseUrl: string
  reconnectDelay: number
  connectionTimeout: number
  maxReconnectAttempts?: number
} 