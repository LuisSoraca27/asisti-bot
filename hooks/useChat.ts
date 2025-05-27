import { useState, useRef, useCallback, useEffect } from 'react'
import { ChatMessage, ChatSession } from '@/types/chat'
import { WebSocketService } from '@/services/websocketService'
import { SSEService } from '@/services/sseService'
import { CHAT_CONFIG } from '@/config/websocket'

export const useChat = () => {
  const [session, setSession] = useState<ChatSession>({
    sessionId: null,
    isConnected: false,
    isLoading: false,
    messages: [
      {
        id: 1,
        type: "bot",
        message: CHAT_CONFIG.initialMessage,
        time: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      }
    ]
  })

  const wsService = useRef<WebSocketService | null>(null)
  const sseService = useRef<SSEService | null>(null)
  const messageIdRef = useRef(2)

  // Funciones de utilidad
  const addMessage = useCallback((type: 'user' | 'bot', message: string, isStreaming = false): number => {
    const newMessage: ChatMessage = {
      id: messageIdRef.current++,
      type,
      message,
      time: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      isStreaming
    }
    
    setSession(prev => ({
      ...prev,
      messages: [...prev.messages, newMessage]
    }))
    
    return newMessage.id
  }, [])

  const updateMessage = useCallback((id: number, message: string, isStreaming = false) => {
    setSession(prev => ({
      ...prev,
      messages: prev.messages.map(msg => 
        msg.id === id ? { ...msg, message, isStreaming } : msg
      )
    }))
  }, [])

  // Manejadores WebSocket
  const handleWSOpen = useCallback(() => {
    console.log('🎉 Chat: WebSocket conectado')
    setSession(prev => ({ ...prev, isConnected: true }))
  }, [])

  const handleWSMessage = useCallback((data: string) => {
    console.log('📨 Chat: Mensaje WebSocket recibido')
    
    if (data.startsWith('session_id:')) {
      const sessionId = data.split(':')[1]
      setSession(prev => ({ ...prev, sessionId }))
      console.log('🆔 Chat: Nueva sesión creada:', sessionId)
    } else if (data.startsWith('session_ok:')) {
      console.log('✅ Chat: Mensaje enviado correctamente')
    } else if (data.includes('error')) {
      console.error('❌ Chat: Error en WebSocket:', data)
    }
  }, [])

  const handleWSClose = useCallback((code: number, reason: string) => {
    console.log('🔌 Chat: WebSocket cerrado')
    setSession(prev => ({ ...prev, isConnected: false }))
  }, [])

  const handleWSError = useCallback((error: Event) => {
    console.error('❌ Chat: Error WebSocket')
    setSession(prev => ({ ...prev, isConnected: false }))
  }, [])

  // Manejadores SSE
  const handleSSEMessage = useCallback((messageId: number) => (chunk: string) => {
    setSession(prev => ({
      ...prev,
      messages: prev.messages.map(msg => 
        msg.id === messageId 
          ? { ...msg, message: msg.message + chunk, isStreaming: true }
          : msg
      )
    }))
  }, [])

  const handleSSEComplete = useCallback((messageId: number) => () => {
    console.log('✅ Chat: SSE streaming completado')
    setSession(prev => ({
      ...prev,
      messages: prev.messages.map(msg => 
        msg.id === messageId ? { ...msg, isStreaming: false } : msg
      ),
      isLoading: false
    }))
  }, [])

  const handleSSEError = useCallback((messageId: number) => (error: string) => {
    console.error('❌ Chat: Error SSE:', error)
    updateMessage(messageId, `Error: ${error}`, false)
    setSession(prev => ({ ...prev, isLoading: false }))
  }, [updateMessage])

  // Función para iniciar streaming
  const startStreaming = useCallback((sessionId: string) => {
    const messageId = addMessage('bot', '', true)
    
    sseService.current = new SSEService(
      handleSSEMessage(messageId),
      handleSSEComplete(messageId),
      handleSSEError(messageId)
    )
    
    sseService.current.startStream(sessionId)
  }, [addMessage, handleSSEMessage, handleSSEComplete, handleSSEError])

  // Función principal para enviar mensajes
  const sendMessage = useCallback((message: string) => {
    if (!message.trim() || session.isLoading || !wsService.current?.isConnected) {
      console.warn('⚠️ Chat: No se puede enviar mensaje', {
        hasMessage: !!message.trim(),
        isLoading: session.isLoading,
        isConnected: wsService.current?.isConnected
      })
      return
    }

    setSession(prev => ({ ...prev, isLoading: true }))
    addMessage('user', message)

    if (session.sessionId) {
      // Enviar a sesión existente
      const payload = JSON.stringify({
        session_id: session.sessionId,
        message: message
      })
      
      if (wsService.current.send(payload)) {
        setTimeout(() => startStreaming(session.sessionId!), CHAT_CONFIG.messageRetryDelay)
      }
    } else {
      // Crear nueva sesión
      wsService.current.send(message)
    }
  }, [session.isLoading, session.sessionId, addMessage, startStreaming])

  // Inicialización
  useEffect(() => {
    console.log('🎯 Chat: Inicializando WebSocket')
    
    if (typeof WebSocket === 'undefined') {
      console.error('❌ WebSocket no disponible')
      return
    }

    wsService.current = new WebSocketService(
      handleWSOpen,
      handleWSMessage,
      handleWSClose,
      handleWSError
    )

    wsService.current.connect()

    return () => {
      console.log('🧹 Chat: Limpiando servicios')
      wsService.current?.disconnect()
      sseService.current?.close()
    }
  }, [handleWSOpen, handleWSMessage, handleWSClose, handleWSError])

  // Auto-iniciar streaming para nuevas sesiones
  useEffect(() => {
    if (session.sessionId && session.messages.length === 2) { // Mensaje inicial + primer mensaje del usuario
      console.log('🌊 Chat: Auto-iniciando SSE para nueva sesión')
      setTimeout(() => startStreaming(session.sessionId!), CHAT_CONFIG.messageRetryDelay)
    }
  }, [session.sessionId, session.messages.length, startStreaming])

  return {
    messages: session.messages,
    isConnected: session.isConnected,
    isLoading: session.isLoading,
    sessionId: session.sessionId,
    sendMessage
  }
} 