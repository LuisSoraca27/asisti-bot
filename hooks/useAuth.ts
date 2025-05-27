import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import type { User, Session } from '@supabase/supabase-js'

export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [showLocationPrompt, setShowLocationPrompt] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Obtener sesión inicial
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)
      setUser(session?.user ?? null)
      setIsAuthenticated(!!session)
      setLoading(false)
    }

    getInitialSession()

    // Escuchar cambios de autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email)
      
      setSession(session)
      setUser(session?.user ?? null)
      setIsAuthenticated(!!session)
      setLoading(false)

      // Si el usuario se autentica exitosamente, solicitar ubicación
      if (event === 'SIGNED_IN' && session) {
        setTimeout(() => {
          requestLocationPermission()
        }, 1000)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      })

      if (error) {
        console.error('Error en login con Google:', error.message)
        alert('Error al iniciar sesión con Google: ' + error.message)
        setLoading(false)
        return
      }

      // El redirect se maneja automáticamente por Supabase
      console.log('Redirigiendo a Google para autenticación...')
      
    } catch (error) {
      console.error('Error inesperado en login:', error)
      alert('Error inesperado al iniciar sesión')
      setLoading(false)
    }
  }

  const requestLocationPermission = () => {
    if (!navigator.geolocation) {
      console.warn('Geolocalización no soportada en este navegador')
      return
    }

    // Intentar obtener ubicación directamente
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('Ubicación obtenida automáticamente:', {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        // No mostrar prompt si se obtiene exitosamente
      },
      (error) => {
        console.log('Error obteniendo ubicación automáticamente:', error)
        // Solo mostrar prompt si hay error y es por permisos
        if (error.code === error.PERMISSION_DENIED) {
          setShowLocationPrompt(true)
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    )
  }

  const handleLocationRequest = async () => {
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            console.log("Ubicación obtenida:", position.coords)
            setShowLocationPrompt(false)
          },
          (error) => {
            console.error("Error al obtener ubicación:", error)
            setShowLocationPrompt(false)
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 300000,
          }
        )
      }
    } catch (error) {
      console.error("Geolocalización no soportada:", error)
      setShowLocationPrompt(false)
    }
  }

  const handleLocationDeny = () => {
    setShowLocationPrompt(false)
  }

  const handleLogout = async () => {
    try {
      setLoading(true)
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('Error al cerrar sesión:', error.message)
        return
      }

      setIsAuthenticated(false)
      setShowLocationPrompt(false)
      setUser(null)
      setSession(null)
      
    } catch (error) {
      console.error('Error inesperado al cerrar sesión:', error)
    } finally {
      setLoading(false)
    }
  }

  return {
    isAuthenticated,
    showLocationPrompt,
    user,
    session,
    loading,
    handleGoogleLogin,
    handleLocationRequest,
    handleLocationDeny,
    handleLogout,
  }
} 