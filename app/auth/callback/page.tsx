'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
  const router = useRouter()

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        // Obtener el hash de la URL que contiene los tokens
        const { data, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error en callback de autenticación:', error.message)
          router.push('/?error=auth_error')
          return
        }

        if (data.session) {
          console.log('Usuario autenticado exitosamente:', data.session.user.email)
          // Redirigir a la página principal
          router.push('/')
        } else {
          console.log('No hay sesión activa, redirigiendo al login')
          router.push('/')
        }
      } catch (error) {
        console.error('Error inesperado en callback:', error)
        router.push('/?error=unexpected_error')
      }
    }

    handleAuthCallback()
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
        <h2 className="text-xl font-semibold">Completando autenticación...</h2>
        <p className="text-muted-foreground">
          Te estamos redirigiendo a AsistiBot
        </p>
      </div>
    </div>
  )
} 