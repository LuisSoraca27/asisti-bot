import { useState } from 'react'

// Configuración de la API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

export interface EmergencyLocation {
  address?: string
  city?: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface EmergencyAlert {
  emergency_type: 'medical' | 'security' | 'accident' | 'general'
  message?: string
  location?: EmergencyLocation
}

export interface EmergencyResult {
  success: boolean
  total_contacts: number
  successful_sends: number
  failed_sends: number
  results: Array<{
    success: boolean
    message_sid?: string
    phone: string
    contact_name: string
    error?: string
  }>
}

export interface WhatsAppConfig {
  whatsapp_number: string
  service_available: boolean
  supported_countries: string[]
  emergency_types: Array<{
    type: string
    name: string
    emoji: string
  }>
}

export const useWhatsAppEmergency = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<EmergencyResult | null>(null)

  // Función auxiliar para manejar errores de la API
  const handleAPIError = (error: any): string => {
    if (error.response?.data?.detail) {
      return error.response.data.detail
    }
    if (error.message) {
      return error.message
    }
    return 'Error desconocido'
  }

  // Enviar alerta de emergencia a todos los contactos
  const sendEmergencyAlert = async (alert: EmergencyAlert): Promise<EmergencyResult | null> => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/whatsapp/emergency`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alert)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error enviando alerta de emergencia')
      }

      const result: EmergencyResult = await response.json()
      setLastResult(result)
      return result
    } catch (err: any) {
      console.error('Error sending emergency alert:', err)
      setError(handleAPIError(err))
      return null
    } finally {
      setLoading(false)
    }
  }

  // Enviar alerta a un contacto específico
  const sendEmergencyToContact = async (contactId: number, alert: EmergencyAlert) => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/whatsapp/emergency/${contactId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alert)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error enviando mensaje')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error sending emergency to contact:', err)
      setError(handleAPIError(err))
      return null
    } finally {
      setLoading(false)
    }
  }

  // Enviar mensaje de prueba
  const sendTestMessage = async (phone: string, contactName: string = 'Contacto de Prueba') => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/whatsapp/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone,
          contact_name: contactName
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error enviando mensaje de prueba')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error sending test message:', err)
      setError(handleAPIError(err))
      return null
    } finally {
      setLoading(false)
    }
  }

  // Obtener configuración de WhatsApp
  const getWhatsAppConfig = async (): Promise<WhatsAppConfig | null> => {
    try {
      const response = await fetch(`${API_BASE_URL}/whatsapp/config`)
      
      if (!response.ok) {
        throw new Error('Error obteniendo configuración de WhatsApp')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error getting WhatsApp config:', err)
      setError(handleAPIError(err))
      return null
    }
  }

  // Obtener resumen de contactos
  const getContactsSummary = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/whatsapp/contacts-summary`)
      
      if (!response.ok) {
        throw new Error('Error obteniendo contactos')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error getting contacts summary:', err)
      setError(handleAPIError(err))
      return null
    }
  }

  // Obtener estado de mensaje
  const getMessageStatus = async (messageSid: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/whatsapp/status/${messageSid}`)
      
      if (!response.ok) {
        throw new Error('Error obteniendo estado del mensaje')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error getting message status:', err)
      setError(handleAPIError(err))
      return null
    }
  }

  // Limpiar errores
  const clearError = () => {
    setError(null)
  }

  // Limpiar último resultado
  const clearLastResult = () => {
    setLastResult(null)
  }

  return {
    loading,
    error,
    lastResult,
    sendEmergencyAlert,
    sendEmergencyToContact,
    sendTestMessage,
    getWhatsAppConfig,
    getContactsSummary,
    getMessageStatus,
    clearError,
    clearLastResult
  }
} 