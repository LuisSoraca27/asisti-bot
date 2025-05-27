import { useAuth } from '@/lib/auth-context'
import { useCallback } from 'react'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

interface ApiResponse<T> {
  data?: T
  error?: string
}

export const useApiClient = () => {
  const { getAccessToken } = useAuth()

  const makeRequest = useCallback(async <T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> => {
    try {
      const token = await getAccessToken()
      
            const headers: Record<string, string> = {        'Content-Type': 'application/json',        ...(options.headers as Record<string, string>),      }      // Agregar token de autorización si está disponible      if (token) {        headers['Authorization'] = `Bearer ${token}`      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Error desconocido' }))
        throw new Error(errorData.detail || `Error ${response.status}`)
      }

      const data = await response.json()
      return { data }
    } catch (error) {
      console.error('API Error:', error)
      return { error: error instanceof Error ? error.message : 'Error desconocido' }
    }
  }, [getAccessToken])

  // Métodos específicos para el chat
  const createChatSession = useCallback(async (initialMessage: string = 'Hola') => {
    return makeRequest<{ session_id: string; message: string }>('/chat/session', {
      method: 'POST',
      body: JSON.stringify({ initial_message: initialMessage }),
    })
  }, [makeRequest])

  const sendMessage = useCallback(async (message: string, sessionId?: string) => {
    return makeRequest<{ response: string; session_id: string }>('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ 
        message,
        session_id: sessionId 
      }),
    })
  }, [makeRequest])

  const getChatHistory = useCallback(async (sessionId: string) => {
    return makeRequest<{ session_id: string; history: any[] }>(`/chat/history/${sessionId}`)
  }, [makeRequest])

  const getUserSessions = useCallback(async () => {
    return makeRequest<{ user_id: string; sessions: any[] }>('/chat/sessions')
  }, [makeRequest])

  const deleteSession = useCallback(async (sessionId: string) => {
    return makeRequest<{ message: string }>(`/chat/session/${sessionId}`, {
      method: 'DELETE',
    })
  }, [makeRequest])

  // Método público para testing (sin autenticación)
  const sendPublicMessage = useCallback(async (message: string, sessionId?: string) => {
    return makeRequest<{ response: string; session_id: string }>('/chat/public', {
      method: 'POST',
      body: JSON.stringify({ 
        message,
        session_id: sessionId 
      }),
    })
  }, [makeRequest])

  return {
    makeRequest,
    createChatSession,
    sendMessage,
    getChatHistory,
    getUserSessions,
    deleteSession,
    sendPublicMessage
  }
} 