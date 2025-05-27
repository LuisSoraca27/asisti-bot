'use client'

import React from 'react'
import { Card, CardContent } from "@/components/ui/card"

interface ChatStatusProps {
  isConnected: boolean
  messageCount: number
  sessionId: string | null
}

export function ChatStatus({ isConnected, messageCount, sessionId }: ChatStatusProps) {
  return (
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
            <span className="font-bold text-blue-600">{messageCount}</span>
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
  )
} 