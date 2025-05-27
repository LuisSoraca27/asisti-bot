import { useState, useEffect, useRef, useCallback } from 'react'

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/api/v1/ws'
const SSE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

// Debug logging
console.log('🔧 useChatWebSocket inicializado')
console.log('📍 WS_URL:', WS_URL)
console.log('📍 SSE_URL:', SSE_URL)

interface ChatMessage {
  id: number
  type: 'user' | 'bot'
  message: string
  time: string
  isStreaming?: boolean
}

interface UseChatWebSocketReturn {
  messages: ChatMessage[]
  sendMessage: (message: string) => void
  isConnected: boolean
  isLoading: boolean
  sessionId: string | null
}

export const useChatWebSocket = (): UseChatWebSocketReturn => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      type: "bot",
      message: "¡Hola! Soy AsistiBot. ¿En qué puedo ayudarte hoy?",
      time: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
    }
  ])
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const messageIdRef = useRef(2)

  const addMessage = useCallback((type: 'user' | 'bot', message: string, isStreaming = false) => {
    const newMessage: ChatMessage = {
      id: messageIdRef.current++,
      type,
      message,
      time: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      isStreaming
    }
    
    setMessages(prev => [...prev, newMessage])
    return newMessage.id
  }, [])

  const updateMessage = useCallback((id: number, message: string, isStreaming = false) => {
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, message, isStreaming } : msg
    ))
  }, [])

  const connectWebSocket = useCallback(() => {
    console.log('🔗 connectWebSocket llamado')
    
    // Verificar estado actual más estrictamente
    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        console.log('⚠️ WebSocket ya está conectado')
        setIsConnected(true)
        return
      }
      if (wsRef.current.readyState === WebSocket.CONNECTING) {
        console.log('⚠️ WebSocket ya está conectando, esperando...')
        return
      }
    }

    try {
      console.log('🚀 Creando nueva conexión WebSocket...')
      console.log('🌐 URL de conexión:', WS_URL)
      
      // Cerrar conexión anterior si existe
      if (wsRef.current) {
        wsRef.current.close()
      }
      
      wsRef.current = new WebSocket(WS_URL)
      
      // Timeout para detectar conexiones que se cuelgan
      const connectionTimeout = setTimeout(() => {
        if (wsRef.current?.readyState === WebSocket.CONNECTING) {
          console.log('⏰ Timeout de conexión - cerrando y reintentando')
          wsRef.current.close()
        }
      }, 8000) // Aumentado a 8 segundos para dar más tiempo
      
      wsRef.current.onopen = () => {
        console.log('✅ WebSocket conectado exitosamente!')
        clearTimeout(connectionTimeout)
        setIsConnected(true)
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current)
          reconnectTimeoutRef.current = null
        }
      }

      wsRef.current.onmessage = (event) => {
        const data = event.data
        console.log('📨 WebSocket mensaje recibido:', data)
        
        if (data.startsWith('session_id:')) {
          const newSessionId = data.split(':')[1]
          setSessionId(newSessionId)
          console.log('🆔 Nueva sesión creada:', newSessionId)
        } else if (data.startsWith('session_ok:')) {
          console.log('✅ Mensaje enviado correctamente')
        } else if (data.includes('error')) {
          console.error('❌ Error en WebSocket:', data)
        }
      }

      wsRef.current.onclose = (event) => {
        console.log('🔌 WebSocket cerrado - Code:', event.code, 'Reason:', event.reason)
        clearTimeout(connectionTimeout)
        setIsConnected(false)
        
        // Solo reconectar si no fue un cierre intencional y no estamos en cleanup
        if (event.code !== 1000 && wsRef.current !== null) {
          console.log('🔄 Programando reconexión en 3 segundos...')
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('🔄 Intentando reconectar WebSocket...')
            connectWebSocket()
          }, 3000) // Vuelto a 3 segundos para evitar spam
        }
      }

      wsRef.current.onerror = (error) => {
        console.error('❌ Error en WebSocket:', error)
        console.error('🔍 Detalles del error:', {
          readyState: wsRef.current?.readyState,
          url: WS_URL,
          timestamp: new Date().toISOString()
        })
        clearTimeout(connectionTimeout)
        setIsConnected(false)
      }
    } catch (error) {
      console.error('💥 Error creando WebSocket:', error)
      setIsConnected(false)
    }
  }, []) // Sin dependencias para evitar recreación innecesaria

  const startSSEStream = useCallback(async (sessionId: string) => {
    console.log('🌊 Iniciando SSE stream para sesión:', sessionId)
    
    try {
      const messageId = addMessage('bot', '', true)
      
      const eventSource = new EventSource(`${SSE_URL}/sse?session_id=${sessionId}`)
      console.log('📡 EventSource creado para:', `${SSE_URL}/sse?session_id=${sessionId}`)
      
      eventSource.onmessage = (event) => {
        const chunk = event.data
        console.log('📥 SSE chunk recibido:', chunk)
        
        // Verificar si es un mensaje de error
        try {
          const parsed = JSON.parse(chunk)
          if (parsed.error) {
            console.error('❌ Error en SSE:', parsed.error)
            updateMessage(messageId, `Error: ${parsed.error}`, false)
            eventSource.close()
            setIsLoading(false)
            return
          }
        } catch {
          // No es JSON, es un chunk normal de texto
        }
        
        setMessages(prev => {
          const updated = [...prev]
          const msgIndex = updated.findIndex(msg => msg.id === messageId)
          if (msgIndex !== -1) {
            updated[msgIndex] = {
              ...updated[msgIndex],
              message: updated[msgIndex].message + chunk,
              isStreaming: true
            }
          }
          return updated
        })
      }

      eventSource.addEventListener('complete', (event) => {
        console.log('✅ SSE streaming completado:', (event as MessageEvent).data)
        setMessages(prev => prev.map(msg => 
          msg.id === messageId ? { ...msg, isStreaming: false } : msg
        ))
        eventSource.close()
        setIsLoading(false)
      })

      eventSource.addEventListener('error', (event) => {
        console.log('❌ SSE evento de error:', (event as MessageEvent).data)
        try {
          const parsed = JSON.parse((event as MessageEvent).data)
          updateMessage(messageId, `Error: ${parsed.error}`, false)
        } catch {
          updateMessage(messageId, 'Error durante la comunicación con AsistiBot.', false)
        }
        eventSource.close()
        setIsLoading(false)
      })

      eventSource.onerror = (error) => {
        console.error('❌ Error en SSE:', error)
        console.error('🔍 EventSource readyState:', eventSource.readyState)
        eventSource.close()
        updateMessage(messageId, 'Error al recibir respuesta de AsistiBot.', false)
        setIsLoading(false)
      }

      // Cerrar el stream después de 60 segundos máximo
      setTimeout(() => {
        if (eventSource.readyState === EventSource.OPEN) {
          console.log('⏰ Cerrando SSE por timeout (60s)')
          eventSource.close()
          setMessages(prev => prev.map(msg => 
            msg.id === messageId ? { ...msg, isStreaming: false } : msg
          ))
          setIsLoading(false)
        }
      }, 60000)

    } catch (error) {
      console.error('💥 Error iniciando SSE:', error)
      addMessage('bot', 'Error al conectar con AsistiBot.')
      setIsLoading(false)
    }
  }, [addMessage, updateMessage])

  const sendMessage = useCallback((message: string) => {
    console.log('📤 sendMessage llamado con:', message)
    
    if (!message.trim()) {
      console.warn('⚠️ Mensaje vacío, cancelando envío')
      return
    }
    
    if (!wsRef.current) {
      console.error('❌ WebSocket no existe')
      return
    }
    
    if (wsRef.current.readyState !== WebSocket.OPEN) {
      console.error('❌ WebSocket no está conectado. ReadyState:', wsRef.current.readyState)
      return
    }
    
    if (isLoading) {
      console.warn('⚠️ Ya hay una operación en curso, cancelando')
      return
    }

    setIsLoading(true)
    addMessage('user', message)

    if (sessionId) {
      console.log('📨 Enviando mensaje a sesión existente:', sessionId)
      const payload = JSON.stringify({
        session_id: sessionId,
        message: message
      })
      wsRef.current.send(payload)
      console.log('📤 Payload enviado:', payload)
      
      // Iniciar streaming de respuesta
      setTimeout(() => {
        console.log('🌊 Iniciando SSE después de enviar mensaje')
        startSSEStream(sessionId)
      }, 100)
    } else {
      console.log('🆕 Creando nueva sesión con mensaje:', message)
      wsRef.current.send(message)
    }
  }, [sessionId, isLoading, addMessage, startSSEStream])

  // Conectar WebSocket cuando se monta el componente
  useEffect(() => {
    console.log('🎯 useEffect de conexión ejecutado')
    
    // Verificar si WebSocket está disponible
    if (typeof WebSocket === 'undefined') {
      console.error('❌ WebSocket no está disponible en este entorno')
      return
    }
    
    // Evitar múltiples conexiones en StrictMode
    if (wsRef.current?.readyState === WebSocket.OPEN || wsRef.current?.readyState === WebSocket.CONNECTING) {
      console.log('⚠️ WebSocket ya existe, evitando nueva conexión')
      return
    }
    
    connectWebSocket()

    return () => {
      console.log('🧹 Limpiando conexiones...')
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
        reconnectTimeoutRef.current = null
      }
      if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
        wsRef.current.close(1000, 'Component unmounted')
        wsRef.current = null
      }
    }
  }, []) // Eliminar connectWebSocket de las dependencias para evitar loops

  // Escuchar cuando se crea una nueva sesión para iniciar el streaming
  useEffect(() => {
    console.log('🎯 useEffect de sesión ejecutado. SessionId:', sessionId, 'Messages length:', messages.length)
    
    if (sessionId && messages.length === 2) { // Solo mensaje inicial + primer mensaje del usuario
      console.log('🌊 Iniciando SSE automático para nueva sesión')
      setTimeout(() => {
        startSSEStream(sessionId)
      }, 100)
    }
  }, [sessionId, messages.length, startSSEStream])

  console.log('🔍 Hook state - Connected:', isConnected, 'Loading:', isLoading, 'SessionId:', sessionId)

  return {
    messages,
    sendMessage,
    isConnected,
    isLoading,
    sessionId
  }
} 