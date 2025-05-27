import { WEBSOCKET_CONFIG } from '@/config/websocket'

export class WebSocketService {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private reconnectTimeout: NodeJS.Timeout | null = null
  private connectionTimeout: NodeJS.Timeout | null = null

  constructor(
    private onOpen: () => void,
    private onMessage: (data: string) => void,
    private onClose: (code: number, reason: string) => void,
    private onError: (error: Event) => void
  ) {}

  connect(): void {
    console.log('🔗 WebSocketService: Iniciando conexión')
    
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('⚠️ WebSocket ya está conectado')
      this.onOpen()
      return
    }

    if (this.ws?.readyState === WebSocket.CONNECTING) {
      console.log('⚠️ WebSocket ya está conectando')
      return
    }

    try {
      // Cerrar conexión anterior
      if (this.ws) {
        this.ws.close()
      }

      this.ws = new WebSocket(WEBSOCKET_CONFIG.wsUrl)
      
      // Timeout para conexión
      this.connectionTimeout = setTimeout(() => {
        if (this.ws?.readyState === WebSocket.CONNECTING) {
          console.log('⏰ Timeout de conexión WebSocket')
          this.ws.close()
        }
      }, WEBSOCKET_CONFIG.connectionTimeout)

      this.ws.onopen = () => {
        console.log('✅ WebSocket conectado')
        this.clearTimeouts()
        this.reconnectAttempts = 0
        this.onOpen()
      }

      this.ws.onmessage = (event) => {
        console.log('📨 WebSocket mensaje:', event.data)
        this.onMessage(event.data)
      }

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket cerrado:', event.code, event.reason)
        this.clearTimeouts()
        this.onClose(event.code, event.reason)
        this.handleReconnect(event.code)
      }

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error)
        this.clearTimeouts()
        this.onError(error)
      }

    } catch (error) {
      console.error('💥 Error creando WebSocket:', error)
      this.onError(error as Event)
    }
  }

  send(data: string): boolean {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(data)
      console.log('📤 WebSocket enviado:', data)
      return true
    }
    console.warn('⚠️ WebSocket no está conectado')
    return false
  }

  disconnect(): void {
    console.log('🛑 Desconectando WebSocket')
    this.clearTimeouts()
    
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect')
      this.ws = null
    }
  }

  private handleReconnect(code: number): void {
    if (code === 1000 || !this.ws) return // Cierre normal o cleanup

    if (this.reconnectAttempts < (WEBSOCKET_CONFIG.maxReconnectAttempts || 5)) {
      this.reconnectAttempts++
      console.log(`🔄 Reconectando (${this.reconnectAttempts}/5) en ${WEBSOCKET_CONFIG.reconnectDelay}ms`)
      
      this.reconnectTimeout = setTimeout(() => {
        this.connect()
      }, WEBSOCKET_CONFIG.reconnectDelay)
    } else {
      console.error('❌ Máximo de intentos de reconexión alcanzado')
    }
  }

  private clearTimeouts(): void {
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout)
      this.connectionTimeout = null
    }
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout)
      this.reconnectTimeout = null
    }
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN
  }

  get readyState(): number {
    return this.ws?.readyState ?? WebSocket.CLOSED
  }
} 