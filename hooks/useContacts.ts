import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Contact } from '@/types'

export const useContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Cargar contactos al inicializar
  useEffect(() => {
    fetchContacts()
  }, [])

  // Obtener todos los contactos
  const fetchContacts = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error } = await supabase
        .from('contactos')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        throw error
      }

      setContacts(data || [])
    } catch (err: any) {
      console.error('Error fetching contacts:', err)
      setError(err.message || 'Error al cargar contactos')
    } finally {
      setLoading(false)
    }
  }

  // Crear un nuevo contacto
  const createContact = async (name: string, phone: string): Promise<boolean> => {
    try {
      setError(null)

      // Validaciones básicas
      if (!name.trim()) {
        setError('El nombre es requerido')
        return false
      }

      if (!phone.trim()) {
        setError('El teléfono es requerido')
        return false
      }

      // Verificar si ya existe un contacto con el mismo teléfono
      const { data: existingContact } = await supabase
        .from('contactos')
        .select('id')
        .eq('phone', phone.trim())
        .single()

      if (existingContact) {
        setError('Ya existe un contacto con este número de teléfono')
        return false
      }

      const { data, error } = await supabase
        .from('contactos')
        .insert({
          name: name.trim(),
          phone: phone.trim()
        })
        .select()
        .single()

      if (error) {
        throw error
      }

      // Actualizar la lista local
      setContacts(prev => [data, ...prev])
      return true
    } catch (err: any) {
      console.error('Error creating contact:', err)
      setError(err.message || 'Error al crear contacto')
      return false
    }
  }

  // Actualizar un contacto existente
  const updateContact = async (id: number, name: string, phone: string): Promise<boolean> => {
    try {
      setError(null)

      // Validaciones básicas
      if (!name.trim()) {
        setError('El nombre es requerido')
        return false
      }

      if (!phone.trim()) {
        setError('El teléfono es requerido')
        return false
      }

      // Verificar si ya existe otro contacto con el mismo teléfono
      const { data: existingContact } = await supabase
        .from('contactos')
        .select('id')
        .eq('phone', phone.trim())
        .neq('id', id)
        .single()

      if (existingContact) {
        setError('Ya existe otro contacto con este número de teléfono')
        return false
      }

      const { data, error } = await supabase
        .from('contactos')
        .update({
          name: name.trim(),
          phone: phone.trim()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        throw error
      }

      // Actualizar la lista local
      setContacts(prev => 
        prev.map(contact => 
          contact.id === id ? data : contact
        )
      )
      return true
    } catch (err: any) {
      console.error('Error updating contact:', err)
      setError(err.message || 'Error al actualizar contacto')
      return false
    }
  }

  // Eliminar un contacto
  const deleteContact = async (id: number): Promise<boolean> => {
    try {
      setError(null)

      const { error } = await supabase
        .from('contactos')
        .delete()
        .eq('id', id)

      if (error) {
        throw error
      }

      // Actualizar la lista local
      setContacts(prev => prev.filter(contact => contact.id !== id))
      return true
    } catch (err: any) {
      console.error('Error deleting contact:', err)
      setError(err.message || 'Error al eliminar contacto')
      return false
    }
  }

  // Obtener un contacto por ID
  const getContact = (id: number): Contact | undefined => {
    return contacts.find(contact => contact.id === id)
  }

  // Buscar contactos por nombre o teléfono
  const searchContacts = (query: string): Contact[] => {
    if (!query.trim()) return contacts

    const searchTerm = query.toLowerCase().trim()
    return contacts.filter(contact => 
      contact.name.toLowerCase().includes(searchTerm) ||
      contact.phone.includes(searchTerm)
    )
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
    clearError
  }
} 