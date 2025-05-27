'use client'

import React from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Zap } from "lucide-react"
import { quickActions } from '@/data/quickActions'

interface QuickActionsProps {
  isConnected: boolean
  isLoading: boolean
  onActionClick: (message: string) => void
}

export function QuickActions({ isConnected, isLoading, onActionClick }: QuickActionsProps) {
  return (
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
              onClick={() => onActionClick(action.message)}
              disabled={!isConnected || isLoading}
            >
              <action.icon className="h-6 w-6" />
              <span className="text-sm font-medium">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  )
} 