import { useState, useEffect } from 'react'
import { Contact } from '@/types'

// Configuración de la API
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1'

interface ContactResponse {
  id: number
  name: string
  phone: string
  created_at: string
  updated_at: string
}

interface ContactsListResponse {
  contacts: ContactResponse[]
  total: number
}

export const useContactsAPI = () => {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Cargar contactos al inicializar
  useEffect(() => {
    fetchContacts()
  }, [])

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

  // Obtener todos los contactos
  const fetchContacts = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`${API_BASE_URL}/contacts`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al cargar contactos')
      }

      const data: ContactsListResponse = await response.json()
      
      // Convertir la respuesta de la API al formato esperado por el frontend
      const formattedContacts: Contact[] = data.contacts.map(contact => ({
        id: contact.id,
        name: contact.name,
        phone: contact.phone,
        created_at: contact.created_at
      }))

      setContacts(formattedContacts)
    } catch (err: any) {
      console.error('Error fetching contacts:', err)
      setError(handleAPIError(err))
    } finally {
      setLoading(false)
    }
  }

  // Crear un nuevo contacto
  const createContact = async (name: string, phone: string): Promise<boolean> => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim()
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al crear contacto')
      }

      const newContact: ContactResponse = await response.json()
      
      // Agregar el nuevo contacto a la lista local
      const formattedContact: Contact = {
        id: newContact.id,
        name: newContact.name,
        phone: newContact.phone,
        created_at: newContact.created_at
      }
      
      setContacts(prev => [formattedContact, ...prev])
      return true
    } catch (err: any) {
      console.error('Error creating contact:', err)
      setError(handleAPIError(err))
      return false
    }
  }

  // Actualizar un contacto existente
  const updateContact = async (id: number, name: string, phone: string): Promise<boolean> => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim()
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al actualizar contacto')
      }

      const updatedContact: ContactResponse = await response.json()
      
      // Actualizar la lista local
      const formattedContact: Contact = {
        id: updatedContact.id,
        name: updatedContact.name,
        phone: updatedContact.phone,
        created_at: updatedContact.created_at
      }
      
      setContacts(prev => 
        prev.map(contact => 
          contact.id === id ? formattedContact : contact
        )
      )
      return true
    } catch (err: any) {
      console.error('Error updating contact:', err)
      setError(handleAPIError(err))
      return false
    }
  }

  // Eliminar un contacto
  const deleteContact = async (id: number): Promise<boolean> => {
    try {
      setError(null)

      const response = await fetch(`${API_BASE_URL}/contacts/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al eliminar contacto')
      }

      // Actualizar la lista local
      setContacts(prev => prev.filter(contact => contact.id !== id))
      return true
    } catch (err: any) {
      console.error('Error deleting contact:', err)
      setError(handleAPIError(err))
      return false
    }
  }

  // Obtener un contacto por ID
  const getContact = (id: number): Contact | undefined => {
    return contacts.find(contact => contact.id === id)
  }

  // Buscar contactos por nombre o teléfono
  const searchContacts = async (query: string): Promise<Contact[]> => {
    try {
      if (!query.trim()) return contacts

      const response = await fetch(`${API_BASE_URL}/contacts?search=${encodeURIComponent(query.trim())}`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al buscar contactos')
      }

      const data: ContactsListResponse = await response.json()
      
      // Convertir la respuesta de la API al formato esperado
      return data.contacts.map(contact => ({
        id: contact.id,
        name: contact.name,
        phone: contact.phone,
        created_at: contact.created_at
      }))
    } catch (err: any) {
      console.error('Error searching contacts:', err)
      setError(handleAPIError(err))
      return []
    }
  }

  // Buscar contactos localmente (para búsqueda en tiempo real)
  const searchContactsLocal = (query: string): Contact[] => {
    if (!query.trim()) return contacts

    const searchTerm = query.toLowerCase().trim()
    return contacts.filter(contact => 
      contact.name.toLowerCase().includes(searchTerm) ||
      contact.phone.includes(searchTerm)
    )
  }

  // Obtener estadísticas de contactos
  const getContactsStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/contacts/stats/summary`)
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.detail || 'Error al obtener estadísticas')
      }

      return await response.json()
    } catch (err: any) {
      console.error('Error getting contacts stats:', err)
      return null
    }
  }

  // Limpiar errores
  const clearError = () => {
    setError(null)
  }

  return {
    contacts,
    loading,
    error,
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    getContact,
    searchContacts,
    searchContactsLocal,
    getContactsStats,
    clearError
  }
} 