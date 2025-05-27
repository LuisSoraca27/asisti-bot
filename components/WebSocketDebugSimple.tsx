'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useChat } from "@/hooks/useChat"

export function WebSocketDebugSimple() {
  const { isConnected, isLoading, sessionId, messages } = useChat()

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-sm">🔧 Estado del WebSocket</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Conexión:</span>
            <Badge variant={isConnected ? "default" : "destructive"}>
              {isConnected ? "✅ Conectado" : "❌ Desconectado"}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Estado:</span>
            <Badge variant={isLoading ? "secondary" : "outline"}>
              {isLoading ? "⏳ Cargando" : "⭐ Listo"}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Sesión:</span>
            <Badge variant={sessionId ? "default" : "outline"}>
              {sessionId ? `🆔 ${sessionId.slice(0, 8)}` : "❌ Sin sesión"}
            </Badge>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Mensajes:</span>
            <Badge variant="outline">
              📨 {messages.length}
            </Badge>
          </div>
        </div>
        
        <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
          💡 Estado en tiempo real del hook useChat
        </div>
      </CardContent>
    </Card>
  )
} 