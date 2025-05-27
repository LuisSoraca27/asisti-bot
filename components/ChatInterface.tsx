'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  Send, 
  Mic, 
  Camera, 
  Bot, 
  User, 
  Wifi, 
  WifiOff, 
  Car, 
  Heart, 
  AlertTriangle, 
  Fuel,
  Clock,
  Shield,
  Zap
} from "lucide-react"
import { useChatWebSocket } from "@/hooks/useChatWebSocket"

const quickActions = [
  {
    id: 'car_breakdown',
    icon: Car,
    label: 'Avería del coche',
    message: 'Mi coche tiene una avería y necesito asistencia',
    color: 'bg-blue-500 hover:bg-blue-600'
  },
  {
    id: 'medical_emergency',
    icon: Heart,
    label: 'Emergencia médica',
    message: 'Tengo una emergencia médica y necesito ayuda inmediata',
    color: 'bg-red-500 hover:bg-red-600'
  },
  {
    id: 'accident',
    icon: AlertTriangle,
    label: 'Accidente',
    message: 'He tenido un accidente de tráfico',
    color: 'bg-yellow-500 hover:bg-yellow-600'
  },
  {
    id: 'fuel',
    icon: Fuel,
    label: 'Sin combustible',
    message: 'Me he quedado sin gasolina en la carretera',
    color: 'bg-green-500 hover:bg-green-600'
  }
]

export function ChatInterface() {
  const [newMessage, setNewMessage] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { messages, sendMessage, isConnected, isLoading, sessionId } = useChatWebSocket()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (newMessage.trim() && !isLoading) {
      sendMessage(newMessage.trim())
      setNewMessage("")
    }
  }

  const handleQuickAction = (action: typeof quickActions[0]) => {
    if (!isLoading) {
      sendMessage(action.message)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="space-y-6">
      {/* Header sofisticado con estado de conexión */}
      <Card className="border-0 shadow-lg bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="relative">
                <Bot className="h-6 w-6 text-green-600" />
                {isConnected && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                )}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">AsistiBot</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-normal">
                  Tu asistente de emergencias 24/7
                </p>
              </div>
            </CardTitle>
            <div className="flex items-center gap-3">
              {isConnected ? (
                <Badge variant="default" className="gap-2 bg-green-100 text-green-800 border-green-200">
                  <Wifi className="h-3 w-3" />
                  <span className="font-medium">Conectado</span>
                </Badge>
              ) : (
                <Badge variant="secondary" className="gap-2 bg-yellow-100 text-yellow-800 border-yellow-200 animate-pulse">
                  <WifiOff className="h-3 w-3" />
                  <span className="font-medium">Conectando...</span>
                </Badge>
              )}
              {sessionId && (
                <Badge variant="outline" className="text-xs bg-white/50 backdrop-blur-sm">
                  ID: {sessionId.slice(0, 8)}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Actions sofisticadas */}
      <Card className="shadow-lg">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Zap className="h-5 w-5 text-yellow-500" />
            Acciones Rápidas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {quickActions.map((action) => (
              <Button
                key={action.id}
                variant="outline"
                className={`h-auto p-4 flex flex-col items-center gap-2 text-center hover:scale-105 transition-all duration-200 ${action.color} hover:text-white border-2`}
                onClick={() => handleQuickAction(action)}
                disabled={!isConnected || isLoading}
              >
                <action.icon className="h-6 w-6" />
                <span className="text-sm font-medium">{action.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Chat Messages mejorado */}
      <Card className="h-[500px] shadow-xl border-0">
        <CardContent className="p-0 h-full">
          <div className="h-full flex flex-col">
            {/* Messages Area con fondo sofisticado */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-900/50 dark:to-gray-950">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex items-start space-x-4 ${
                    message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  } animate-in fade-in slide-in-from-bottom-4 duration-500`}
                >
                  <Avatar className={`w-10 h-10 flex-shrink-0 ring-2 ${
                    message.type === 'user' 
                      ? 'ring-blue-200' 
                      : 'ring-green-200'
                  }`}>
                    <AvatarFallback className={
                      message.type === 'user' 
                        ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white' 
                        : 'bg-gradient-to-br from-green-500 to-green-600 text-white'
                    }>
                      {message.type === 'user' ? (
                        <User className="h-5 w-5" />
                      ) : (
                        <Bot className="h-5 w-5" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className={`flex-1 max-w-[75%] ${
                    message.type === 'user' ? 'text-right' : ''
                  }`}>
                    <div
                      className={`rounded-2xl px-5 py-3 shadow-sm ${
                        message.type === 'user'
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white ml-auto'
                          : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
                      } ${message.isStreaming ? 'animate-pulse shadow-lg' : ''}`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
                      {message.isStreaming && (
                        <div className="flex items-center gap-1 mt-2">
                          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" />
                          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <span className="text-xs ml-2 opacity-75">AsistiBot está escribiendo...</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="h-3 w-3 text-gray-400" />
                      <p className="text-xs text-gray-500">{message.time}</p>
                      {message.type === 'bot' && !message.isStreaming && (
                        <Shield className="h-3 w-3 text-green-500" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area sofisticada */}
            <div className="border-t bg-white dark:bg-gray-950 p-4">
              <div className="flex items-end space-x-3">
                <div className="flex-1">
                  <Input
                    placeholder={
                      isLoading 
                        ? "AsistiBot está procesando tu solicitud..." 
                        : isConnected 
                          ? "Describe tu situación de emergencia..." 
                          : "Conectando con AsistiBot..."
                    }
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    disabled={!isConnected || isLoading}
                    className="min-h-[48px] text-base border-2 focus:border-green-500 focus:ring-green-500/20"
                  />
                </div>
                <Button 
                  size="icon" 
                  variant="outline"
                  disabled={!isConnected || isLoading}
                  onClick={() => setIsRecording(!isRecording)}
                  className={`h-12 w-12 ${isRecording ? 'bg-red-500 text-white' : ''}`}
                >
                  <Mic className="h-5 w-5" />
                </Button>
                <Button 
                  size="icon" 
                  variant="outline"
                  disabled={!isConnected || isLoading}
                  className="h-12 w-12"
                >
                  <Camera className="h-5 w-5" />
                </Button>
                <Button 
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || !isConnected || isLoading}
                  className="h-12 w-12 bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <Send className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Info sofisticado */}
      <Card className="shadow-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-gray-600 dark:text-gray-400 font-medium">Estado</span>
              </div>
              <span className={`font-bold ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                {isConnected ? 'Operativo' : 'Desconectado'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500" />
                <span className="text-gray-600 dark:text-gray-400 font-medium">Mensajes</span>
              </div>
              <span className="font-bold text-blue-600">{messages.length}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${sessionId ? 'bg-purple-500' : 'bg-gray-400'}`} />
                <span className="text-gray-600 dark:text-gray-400 font-medium">Sesión</span>
              </div>
              <span className={`font-bold ${sessionId ? 'text-purple-600' : 'text-gray-500'}`}>
                {sessionId ? 'Activa' : 'Inactiva'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 