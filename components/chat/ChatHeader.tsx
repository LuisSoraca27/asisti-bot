'use client'

import React from 'react'
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bot, Wifi, WifiOff } from "lucide-react"

interface ChatHeaderProps {
  isConnected: boolean
  sessionId: string | null
}

export function ChatHeader({ isConnected, sessionId }: ChatHeaderProps) {
  return (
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
  )
} 