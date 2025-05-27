import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell, User, Settings, LogOut, Shield } from "lucide-react"
import Image from "next/image"
import type { User as SupabaseUser } from '@supabase/supabase-js'

interface User {
  id: string
  email?: string
  user_metadata?: {
    full_name?: string
    avatar_url?: string
    name?: string
  }
}

interface AppHeaderProps {
  user: User | null
  onLogout: () => void
}

export const AppHeader = ({ user, onLogout }: AppHeaderProps) => {
  // Obtener información del usuario
  const getUserName = () => {
    if (!user) return "Usuario"
    return user.user_metadata?.full_name || 
           user.user_metadata?.name || 
           user.email?.split('@')[0] || 
           "Usuario"
  }

  const getUserInitials = () => {
    const name = getUserName()
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  }

  const getUserAvatar = () => {
    return user?.user_metadata?.avatar_url || null
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        {/* Logo y título */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          <Image
            src="/images/asistibot-logo.png"
            alt="AsistiBot"
            width={40}
            height={40}
            className="object-contain sm:w-[60px] sm:h-[60px]"
          />
          <div className="hidden sm:block">
            <h1 className="text-2xl font-heading font-bold text-gray-900">
              AsistiBot
            </h1>
            <p className="text-sm text-gray-500 font-sans">
              Tu asistente de emergencias
            </p>
          </div>
        </div>

        {/* Badge de estado */}
        <div className="hidden sm:block">
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 font-sans">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
            En línea
          </Badge>
        </div>

        {/* Información del usuario y menú */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Notificaciones */}
          <Button variant="ghost" size="icon" className="relative font-sans w-8 h-8 sm:w-auto sm:h-auto sm:px-2 sm:py-1">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-xs"></span>
          </Button>

          {/* Menú de usuario */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center space-x-2 h-auto p-1 sm:p-2 font-sans">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={getUserAvatar() || undefined} alt={getUserName()} />
                  <AvatarFallback className="bg-green-100 text-green-700 text-sm font-heading font-semibold">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-900 font-sans">
                    {getUserName()}
                  </p>
                  <p className="text-xs text-gray-500 font-sans">
                    {user?.email}
                  </p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="font-heading">
                Mi cuenta
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              <DropdownMenuItem className="font-sans">
                <User className="mr-2 h-4 w-4" />
                <span>Perfil</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="font-sans">
                <Settings className="mr-2 h-4 w-4" />
                <span>Configuración</span>
              </DropdownMenuItem>
              
              <DropdownMenuItem className="font-sans">
                <Shield className="mr-2 h-4 w-4" />
                <span>Privacidad y seguridad</span>
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                onClick={onLogout}
                className="text-red-600 focus:text-red-600 focus:bg-red-50 font-sans"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Cerrar sesión</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
} 