import { WEBSOCKET_CONFIG, CHAT_CONFIG } from '@/config/websocket'

export class SSEService {
  private eventSource: EventSource | null = null
  private timeout: NodeJS.Timeout | null = null

  constructor(
    private onMessage: (chunk: string) => void,
    private onComplete: () => void,
    private onError: (error: string) => void
  ) {}

  startStream(sessionId: string): void {
    console.log('🌊 SSEService: Iniciando stream para sesión:', sessionId)
    
    try {
      const url = `${WEBSOCKET_CONFIG.sseUrl}/sse?session_id=${sessionId}`
      console.log('📡 SSE URL:', url)
      
      this.eventSource = new EventSource(url)

      this.eventSource.onmessage = (event) => {
        const chunk = event.data
        console.log('📥 SSE chunk:', chunk)
        
        try {
          const parsed = JSON.parse(chunk)
          if (parsed.error) {
            console.error('❌ Error en SSE:', parsed.error)
            this.onError(parsed.error)
            this.close()
            return
          }
        } catch {
          // No es JSON, es un chunk normal
        }
        
        this.onMessage(chunk)
      }

      this.eventSource.addEventListener('complete', (event) => {
        console.log('✅ SSE completado:', (event as MessageEvent).data)
        this.onComplete()
        this.close()
      })

      this.eventSource.addEventListener('error', (event) => {
        console.log('❌ SSE error event:', (event as MessageEvent).data)
        try {
          const parsed = JSON.parse((event as MessageEvent).data)
          this.onError(parsed.error || 'Error en streaming')
        } catch {
          this.onError('Error durante la comunicación con AsistiBot')
        }
        this.close()
      })

      this.eventSource.onerror = (error) => {
        console.error('❌ SSE onerror:', error)
        console.error('🔍 EventSource readyState:', this.eventSource?.readyState)
        this.onError('Error al recibir respuesta de AsistiBot')
        this.close()
      }

      // Timeout de seguridad
      this.timeout = setTimeout(() => {
        if (this.eventSource?.readyState === EventSource.OPEN) {
          console.log('⏰ SSE timeout (60s)')
          this.onComplete()
          this.close()
        }
      }, CHAT_CONFIG.sseTimeout)

    } catch (error) {
      console.error('💥 Error iniciando SSE:', error)
      this.onError('Error al conectar con AsistiBot')
    }
  }

  close(): void {
    if (this.timeout) {
      clearTimeout(this.timeout)
      this.timeout = null
    }
    
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
  }

  get isActive(): boolean {
    return this.eventSource?.readyState === EventSource.OPEN
  }
} 