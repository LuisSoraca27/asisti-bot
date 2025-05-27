'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { 
  Send, 
  Mic, 
  Camera, 
  Bot, 
  User, 
  Clock,
  Shield
} from "lucide-react"
import { useChat } from "@/hooks/useChat"
import { ChatHeader } from './ChatHeader'
import { QuickActions } from './QuickActions'
import { ChatStatus } from './ChatStatus'

export function ChatInterface() {
  const [newMessage, setNewMessage] = useState("")
  const [isRecording, setIsRecording] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { messages, isConnected, isLoading, sessionId, sendMessage } = useChat()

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

  const handleQuickAction = (message: string) => {
    if (!isLoading) {
      sendMessage(message)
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
      {/* Header del chat */}
      <ChatHeader isConnected={isConnected} sessionId={sessionId} />

      {/* Acciones rápidas */}
      <QuickActions 
        isConnected={isConnected} 
        isLoading={isLoading} 
        onActionClick={handleQuickAction} 
      />

      {/* Chat Messages */}
      <Card className="h-[500px] shadow-xl border-0">
        <CardContent className="p-0 h-full">
          <div className="h-full flex flex-col">
            {/* Messages Area */}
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

            {/* Input Area */}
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

      {/* Status del chat */}
      <ChatStatus 
        isConnected={isConnected}
        messageCount={messages.length}
        sessionId={sessionId}
      />
    </div>
  )
} 