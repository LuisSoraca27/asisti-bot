import { Car, Heart, AlertTriangle, Fuel } from "lucide-react"
import { QuickAction } from '@/types/chat'

export const quickActions: QuickAction[] = [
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