import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { 
  Phone, 
  AlertTriangle, 
  Heart, 
  Shield, 
  Car, 
  Loader2, 
  CheckCircle, 
  XCircle,
  MapPin,
  MessageSquare
} from "lucide-react"
import { useWhatsAppEmergency, EmergencyAlert } from "@/hooks/useWhatsAppEmergency"
import { useGoogleMaps } from "@/hooks/useGoogleMaps"

interface EmergencyButtonsProps {
  className?: string
}

export const EmergencyButtons = ({ className }: EmergencyButtonsProps) => {
  const { 
    loading, 
    error, 
    lastResult, 
    sendEmergencyAlert, 
    getContactsSummary,
    clearError,
    clearLastResult 
  } = useWhatsAppEmergency()
  
  const { userLocation, isLoaded: mapsLoaded } = useGoogleMaps()
  const [contactsCount, setContactsCount] = useState(0)
  const [showResult, setShowResult] = useState(false)
  const [currentLocation, setCurrentLocation] = useState<any>(null)

  // Tipos de emergencia con configuración
  const emergencyTypes = [
    {
      type: 'medical' as const,
      name: 'Emergencia Médica',
      emoji: '🚨🏥',
      icon: Heart,
      color: 'bg-red-600 hover:bg-red-700',
      description: 'Emergencias de salud, accidentes médicos'
    },
    {
      type: 'security' as const,
      name: 'Emergencia de Seguridad',
      emoji: '🚨🚔',
      icon: Shield,
      color: 'bg-blue-600 hover:bg-blue-700',
      description: 'Situaciones de peligro, robos, amenazas'
    },
    {
      type: 'accident' as const,
      name: 'Accidente',
      emoji: '🚨🚑',
      icon: Car,
      color: 'bg-orange-600 hover:bg-orange-700',
      description: 'Accidentes de tráfico, laborales'
    },
    {
      type: 'general' as const,
      name: 'Emergencia General',
      emoji: '🚨⚠️',
      icon: AlertTriangle,
      color: 'bg-yellow-600 hover:bg-yellow-700',
      description: 'Cualquier otra situación de emergencia'
    }
  ]

  // Cargar número de contactos al inicializar
  useEffect(() => {
    const loadContactsCount = async () => {
      const summary = await getContactsSummary()
      if (summary) {
        setContactsCount(summary.total_contacts)
      }
    }
    loadContactsCount()
  }, [])

  // Actualizar ubicación cuando esté disponible
  useEffect(() => {
    if (userLocation) {
      setCurrentLocation({
        coordinates: {
          lat: userLocation.lat,
          lng: userLocation.lng
        },
        city: 'Colombia', // Placeholder, se puede mejorar con geocoding
        address: `${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}`
      })
    }
  }, [userLocation])

  // Mostrar resultado cuando se complete el envío
  useEffect(() => {
    if (lastResult) {
      setShowResult(true)
    }
  }, [lastResult])

  // Manejar envío de emergencia
  const handleEmergencyAlert = async (emergencyType: EmergencyAlert['emergency_type']) => {
    clearError()
    clearLastResult()

    // Preparar datos de ubicación
    const emergencyLocation = currentLocation ? {
      address: currentLocation.address,
      city: currentLocation.city,
      coordinates: {
        lat: currentLocation.coordinates.lat,
        lng: currentLocation.coordinates.lng
      }
    } : undefined

    // Crear alerta
    const alert: EmergencyAlert = {
      emergency_type: emergencyType,
      location: emergencyLocation
    }

    // Enviar alerta
    const result = await sendEmergencyAlert(alert)
    
    if (result) {
      console.log('🚨 Emergencia enviada:', result)
    }
  }

  // Formatear ubicación para mostrar
  const getLocationDisplay = () => {
    if (!mapsLoaded) return "📍 Cargando ubicación..."
    if (!currentLocation) return "📍 Ubicación no disponible"
    
    return `📍 ${currentLocation.city || 'Ubicación detectada'}`
  }

  return (
    <div className={className}>
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-800 font-heading">
            <Phone className="h-5 w-5" />
            Emergencias WhatsApp
          </CardTitle>
          <CardDescription className="text-red-700 font-sans">
            Envía alertas de emergencia instantáneas a tus contactos por WhatsApp
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Información de estado */}
          <div className="flex items-center justify-between text-sm font-sans">
            <span className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              {contactsCount > 0 ? (
                <span className="text-green-700 font-medium">
                  {contactsCount} contacto{contactsCount !== 1 ? 's' : ''} configurado{contactsCount !== 1 ? 's' : ''}
                </span>
              ) : (
                <span className="text-red-700 font-medium">
                  No hay contactos configurados
                </span>
              )}
            </span>
            <span className="text-gray-600 font-sans">
              {getLocationDisplay()}
            </span>
          </div>

          {/* Error general */}
          {error && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription className="font-sans">
                {error}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="ml-2 font-sans"
                  onClick={clearError}
                >
                  Cerrar
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Resultado del envío */}
          {showResult && lastResult && (
            <Alert variant={lastResult.successful_sends > 0 ? "default" : "destructive"}>
              {lastResult.successful_sends > 0 ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <AlertDescription className="font-sans">
                <div className="space-y-1">
                  <div className="font-semibold">
                    {lastResult.successful_sends > 0 ? '✅ Emergencia enviada!' : '❌ Error enviando emergencia'}
                  </div>
                  <div className="text-sm">
                    📊 {lastResult.successful_sends}/{lastResult.total_contacts} mensajes enviados exitosamente
                  </div>
                  {lastResult.failed_sends > 0 && (
                    <div className="text-sm text-red-600">
                      ❌ {lastResult.failed_sends} mensajes fallaron
                    </div>
                  )}
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="ml-2 mt-2 font-sans"
                  onClick={() => {
                    setShowResult(false)
                    clearLastResult()
                  }}
                >
                  Cerrar
                </Button>
              </AlertDescription>
            </Alert>
          )}

          {/* Botones de emergencia */}
          {contactsCount > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {emergencyTypes.map((emergency) => {
                const Icon = emergency.icon
                return (
                  <AlertDialog key={emergency.type}>
                    <AlertDialogTrigger asChild>
                      <Button
                        className={`${emergency.color} text-white h-16 flex flex-col items-center justify-center gap-1 transition-all hover:scale-105 font-emergency`}
                        disabled={loading}
                      >
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5" />
                          <span className="text-lg">{emergency.emoji}</span>
                        </div>
                        <span className="text-sm font-bold tracking-wide">{emergency.name}</span>
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 font-heading">
                          <span className="text-2xl">{emergency.emoji}</span>
                          {emergency.name}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-2 font-sans">
                          <p>{emergency.description}</p>
                          <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                            <p className="text-sm text-yellow-800">
                              <strong className="font-emergency">⚠️ IMPORTANTE:</strong> Esta acción enviará un mensaje de emergencia 
                              a {contactsCount} contacto{contactsCount !== 1 ? 's' : ''} por WhatsApp.
                            </p>
                            {currentLocation && (
                              <p className="text-sm text-yellow-700 mt-1 font-sans">
                                📍 Se incluirá tu ubicación actual: {currentLocation.city}
                              </p>
                            )}
                          </div>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="font-sans">Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleEmergencyAlert(emergency.type)}
                          className={`${emergency.color} font-emergency`}
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              <span className="font-emergency">Enviando...</span>
                            </>
                          ) : (
                            <>
                              <Phone className="h-4 w-4 mr-2" />
                              <span className="font-emergency">Enviar Emergencia</span>
                            </>
                          )}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-6">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4 font-sans">
                No tienes contactos de emergencia configurados
              </p>
              <p className="text-sm text-gray-500 font-sans">
                Ve a la pestaña "Contactos" para agregar contactos de emergencia
              </p>
            </div>
          )}

          {/* Información adicional */}
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <p className="text-xs text-blue-700 font-sans">
              💡 <strong>Tip:</strong> Los mensajes incluyen tu ubicación actual y enlaces directos a Google Maps. 
              También se envían instrucciones para llamar al 123 (Emergencias Colombia).
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 