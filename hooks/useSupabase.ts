import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { User, Session } from '@supabase/supabase-js'

export interface ChatSession {
  id: string
  user_id: string
  initial_message: string
  created_at: string
  updated_at: string
}

export interface ChatMessage {
  id: string
  session_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export const useSupabase = () => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Obtener sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Funciones de autenticación
  const signUp = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  // Funciones de chat
  const createChatSession = async (initialMessage: string = 'Hola'): Promise<ChatSession | null> => {
    if (!user) return null

    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: user.id,
        initial_message: initialMessage
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating chat session:', error)
      return null
    }

    return data
  }

  const saveMessage = async (sessionId: string, role: 'user' | 'assistant', content: string): Promise<ChatMessage | null> => {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert({
        session_id: sessionId,
        role,
        content
      })
      .select()
      .single()

    if (error) {
      console.error('Error saving message:', error)
      return null
    }

    return data
  }

  const getChatHistory = async (sessionId: string): Promise<ChatMessage[]> => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error getting chat history:', error)
      return []
    }

    return data || []
  }

  const getUserSessions = async (): Promise<ChatSession[]> => {
    if (!user) return []

    const { data, error } = await supabase
      .from('chat_sessions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error getting user sessions:', error)
      return []
    }

    return data || []
  }

  const deleteSession = async (sessionId: string): Promise<boolean> => {
    // Eliminar mensajes primero
    await supabase
      .from('chat_messages')
      .delete()
      .eq('session_id', sessionId)

    // Eliminar sesión
    const { error } = await supabase
      .from('chat_sessions')
      .delete()
      .eq('id', sessionId)

    if (error) {
      console.error('Error deleting session:', error)
      return false
    }

    return true
  }

  return {
    user,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    createChatSession,
    saveMessage,
    getChatHistory,
    getUserSessions,
    deleteSession
  }
} 