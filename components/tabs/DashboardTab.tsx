import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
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
  CheckCircle,
  MapPin,
  Navigation,
  MessageCircle,
  Car,
  Heart,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { WebSocketDebugSimple } from "@/components/WebSocketDebugSimple"
import { TabType, Location } from "@/types"
import { BOGOTA_CENTER } from "@/config/googleMaps"

interface DashboardTabProps {
  onEmergencyActivate: () => void
  onTabChange: (tab: TabType) => void
}

// Base de datos extendida de ciudades colombianas
const COLOMBIAN_CITIES = [
  // Ciudades principales
  { name: "Bogotá", department: "Cundinamarca", lat: 4.7110, lng: -74.0721, radius: 0.8 },
  { name: "Medellín", department: "Antioquia", lat: 6.2442, lng: -75.5812, radius: 0.5 },
  { name: "Cali", department: "Valle del Cauca", lat: 3.4516, lng: -76.5320, radius: 0.4 },
  { name: "Barranquilla", department: "Atlántico", lat: 10.9639, lng: -74.7964, radius: 0.3 },
  { name: "Cartagena", department: "Bolívar", lat: 10.3910, lng: -75.4794, radius: 0.3 },
  { name: "Bucaramanga", department: "Santander", lat: 7.1193, lng: -73.1227, radius: 0.3 },
  { name: "Pereira", department: "Risaralda", lat: 4.8133, lng: -75.6961, radius: 0.2 },
  { name: "Manizales", department: "Caldas", lat: 5.0700, lng: -75.5138, radius: 0.2 },
  { name: "Santa Marta", department: "Magdalena", lat: 11.2408, lng: -74.1990, radius: 0.2 },
  { name: "Ibagué", department: "Tolima", lat: 4.4389, lng: -75.2322, radius: 0.2 },
  { name: "Cúcuta", department: "Norte de Santander", lat: 7.8939, lng: -72.5078, radius: 0.2 },
  { name: "Villavicencio", department: "Meta", lat: 4.1420, lng: -73.6266, radius: 0.2 },
  { name: "Armenia", department: "Quindío", lat: 4.5339, lng: -75.6811, radius: 0.15 },
  { name: "Neiva", department: "Huila", lat: 2.9273, lng: -75.2819, radius: 0.15 },
  { name: "Pasto", department: "Nariño", lat: 1.2136, lng: -77.2811, radius: 0.15 },
  { name: "Montería", department: "Córdoba", lat: 8.7479, lng: -75.8814, radius: 0.15 },
  { name: "Valledupar", department: "Cesar", lat: 10.4631, lng: -73.2532, radius: 0.15 },
  { name: "Popayán", department: "Cauca", lat: 2.4448, lng: -76.6147, radius: 0.15 },
  { name: "Sincelejo", department: "Sucre", lat: 9.3047, lng: -75.3978, radius: 0.1 },
  { name: "Tunja", department: "Boyacá", lat: 5.5353, lng: -73.3678, radius: 0.1 },
  { name: "Florencia", department: "Caquetá", lat: 1.6144, lng: -75.6062, radius: 0.1 },
  { name: "Riohacha", department: "La Guajira", lat: 11.5444, lng: -72.9072, radius: 0.1 },
  { name: "Yopal", department: "Casanare", lat: 5.3375, lng: -72.3958, radius: 0.1 },
  { name: "Quibdó", department: "Chocó", lat: 5.6947, lng: -76.6583, radius: 0.1 },
  { name: "Arauca", department: "Arauca", lat: 7.0833, lng: -70.7667, radius: 0.1 },
  { name: "Mocoa", department: "Putumayo", lat: 1.1533, lng: -76.6511, radius: 0.1 },
  { name: "San José del Guaviare", department: "Guaviare", lat: 2.5722, lng: -72.6459, radius: 0.1 },
  { name: "Leticia", department: "Amazonas", lat: -4.2153, lng: -69.9406, radius: 0.1 },
  { name: "Puerto Carreño", department: "Vichada", lat: 6.1889, lng: -67.4856, radius: 0.1 },
  { name: "Mitú", department: "Vaupés", lat: 1.2578, lng: -70.1739, radius: 0.1 },
  { name: "Puerto Inírida", department: "Guainía", lat: 3.8653, lng: -67.9239, radius: 0.1 },
  
  // Ciudades intermedias importantes
  { name: "Soacha", department: "Cundinamarca", lat: 4.5928, lng: -74.2175, radius: 0.1 },
  { name: "Bello", department: "Antioquia", lat: 6.3370, lng: -75.5547, radius: 0.1 },
  { name: "Palmira", department: "Valle del Cauca", lat: 3.5394, lng: -76.3036, radius: 0.1 },
  { name: "Soledad", department: "Atlántico", lat: 10.9185, lng: -74.7647, radius: 0.1 },
  { name: "Buenaventura", department: "Valle del Cauca", lat: 3.8801, lng: -77.0318, radius: 0.1 },
  { name: "Dosquebradas", department: "Risaralda", lat: 4.8395, lng: -75.6661, radius: 0.1 },
  { name: "Itagüí", department: "Antioquia", lat: 6.1645, lng: -75.5988, radius: 0.1 },
  { name: "Envigado", department: "Antioquia", lat: 6.1698, lng: -75.5831, radius: 0.1 },
]

export const DashboardTab = ({ onEmergencyActivate, onTabChange }: DashboardTabProps) => {
  const [userLocation, setUserLocation] = useState<Location>(BOGOTA_CENTER)
  const [locationName, setLocationName] = useState<string>("Bogotá")
  const [locationDepartment, setLocationDepartment] = useState<string>("Cundinamarca")
  const [locationAddress, setLocationAddress] = useState<string>("Ubicación por defecto")
  const [isLoadingLocation, setIsLoadingLocation] = useState(false)
  const [hasRealLocation, setHasRealLocation] = useState(false)
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null)
  const [locationError, setLocationError] = useState<string | null>(null)

  // Obtener ubicación al cargar el componente
  useEffect(() => {
    getCurrentLocation()
  }, [])

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true)
    setLocationError(null)

    try {
      if (!navigator.geolocation) {
        throw new Error('Geolocalización no disponible')
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 300000,
          }
        )
      })

      const location = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      }

      console.log('📍 Ubicación obtenida:', location)

      // Verificar que estamos en Colombia
      const isInColombia = (
        location.lat >= -4.5 && location.lat <= 15.5 &&
        location.lng >= -82.0 && location.lng <= -66.0
      )

      if (isInColombia) {
        setUserLocation(location)
        setHasRealLocation(true)
        setLocationAccuracy(position.coords.accuracy)
        
        // Determinar ciudad y departamento
        const cityInfo = getCityFromCoordinates(location)
        setLocationName(cityInfo.city)
        setLocationDepartment(cityInfo.department)
        setLocationAddress(`${cityInfo.city}, ${cityInfo.department}`)
        
        console.log('🏙️ Ciudad detectada:', cityInfo)
      } else {
        setLocationError('Ubicación fuera de Colombia')
        setUserLocation(BOGOTA_CENTER)
        setLocationName("Bogotá")
        setLocationDepartment("Cundinamarca")
        setLocationAddress("Ubicación por defecto (fuera de Colombia)")
        setHasRealLocation(false)
      }
    } catch (error: any) {
      console.error('Error obteniendo ubicación:', error)
      
      let errorMessage = 'Error obteniendo ubicación'
      if (error.code === 1) errorMessage = 'Permisos de ubicación denegados'
      else if (error.code === 2) errorMessage = 'Ubicación no disponible'
      else if (error.code === 3) errorMessage = 'Tiempo agotado'
      
      setLocationError(errorMessage)
      setUserLocation(BOGOTA_CENTER)
      setLocationName("Bogotá")
      setLocationDepartment("Cundinamarca")
      setLocationAddress("Ubicación por defecto")
      setHasRealLocation(false)
    } finally {
      setIsLoadingLocation(false)
    }
  }

  const getCityFromCoordinates = (location: Location): { city: string; department: string } => {
    // Buscar la ciudad más cercana
    let closestCity = COLOMBIAN_CITIES[0] // Bogotá por defecto
    let minDistance = Number.MAX_VALUE

    for (const city of COLOMBIAN_CITIES) {
      const distance = Math.sqrt(
        Math.pow(location.lat - city.lat, 2) + Math.pow(location.lng - city.lng, 2)
      )
      
      // Si está dentro del radio de la ciudad, es una coincidencia exacta
      if (distance <= city.radius) {
        console.log(`🎯 Coincidencia exacta: ${city.name}, ${city.department} (distancia: ${distance.toFixed(4)}°)`)
        return { city: city.name, department: city.department }
      }
      
      // Guardar la ciudad más cercana
      if (distance < minDistance) {
        minDistance = distance
        closestCity = city
      }
    }

    // Si no hay coincidencia exacta, usar la ciudad más cercana
    console.log(`📍 Ciudad más cercana: ${closestCity.name}, ${closestCity.department} (distancia: ${minDistance.toFixed(4)}°)`)
    return { city: closestCity.name, department: closestCity.department }
  }

  const formatCoordinates = (location: Location) => {
    const latDir = location.lat >= 0 ? 'N' : 'S'
    const lngDir = location.lng >= 0 ? 'E' : 'W'
    return `${Math.abs(location.lat).toFixed(4)}° ${latDir}, ${Math.abs(location.lng).toFixed(4)}° ${lngDir}`
  }

  const getLocationDisplayName = () => {
    if (hasRealLocation) {
      return `${locationName}, ${locationDepartment}`
    }
    return `${locationName}, ${locationDepartment}`
  }

  return (
    <div className="space-y-6">
      {/* Emergency Button */}
      <Card className="border-2 border-red-200">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl text-red-600">Botón de Emergencia</CardTitle>
          <CardDescription>Presiona solo en caso de emergencia real</CardDescription>
        </CardHeader>
        <CardContent className="text-center">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                size="lg"
                variant="destructive"
                className="h-24 w-24 rounded-full text-2xl animate-pulse hover:animate-none"
              >
                🚨
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>⚠️ Confirmar Emergencia</AlertDialogTitle>
                <AlertDialogDescription>
                  Esto activará el protocolo de emergencia y contactará a los servicios correspondientes en Colombia. ¿Estás
                  seguro de que necesitas ayuda inmediata?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-red-600 hover:bg-red-700"
                  onClick={onEmergencyActivate}
                >
                  SÍ, ES EMERGENCIA
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estado del Sistema</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Operativo</div>
            <p className="text-xs text-muted-foreground">Todos los servicios funcionando en Colombia</p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              Tu Ubicación Actual
              {hasRealLocation ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : locationError ? (
                <AlertCircle className="h-4 w-4 text-orange-500" />
              ) : (
                <MapPin className="h-4 w-4 text-blue-500" />
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoadingLocation ? (
              <div className="flex items-center gap-2 py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Obteniendo tu ubicación...</span>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold mb-2 flex items-center gap-2">
                  {hasRealLocation ? '📍' : '📌'} {getLocationDisplayName()}
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  {hasRealLocation ? 
                    `Tu ubicación actual en ${locationName}` : 
                    'Ubicación por defecto - Haz clic en "Obtener mi ubicación"'
                  }
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Coordenadas</p>
                    <p className="text-muted-foreground">{formatCoordinates(userLocation)}</p>
                  </div>
                  <div>
                    <p className="font-medium">Precisión</p>
                    <p className="text-muted-foreground">
                      {hasRealLocation && locationAccuracy 
                        ? `±${Math.round(locationAccuracy)}m` 
                        : locationError 
                        ? 'Ubicación por defecto'
                        : '±5 metros'
                      }
                    </p>
                  </div>
                </div>
                {locationError && (
                  <div className="mt-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                    ⚠️ {locationError} - Usando Bogotá como ubicación por defecto
                  </div>
                )}
                {hasRealLocation && (
                  <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs text-green-700">
                    ✅ Ubicación GPS obtenida - Mostrando servicios cerca de {locationName}
                  </div>
                )}
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-3"
                  onClick={getCurrentLocation}
                  disabled={isLoadingLocation}
                >
                  {isLoadingLocation ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Navigation className="h-4 w-4 mr-2" />
                  )}
                  {hasRealLocation ? 'Actualizar ubicación' : 'Obtener mi ubicación'}
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>Accede rápidamente a las funciones más utilizadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex-col space-y-2 border-red-200 hover:bg-red-50" 
              onClick={() => onTabChange("emergency")}
            >
              <div className="text-2xl">🚨</div>
              <span className="text-red-600 font-semibold">Emergencias WhatsApp</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2" onClick={() => onTabChange("chat")}>
              <MessageCircle className="h-6 w-6" />
              <span>Chat IA</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2" onClick={() => onTabChange("map")}>
              <Navigation className="h-6 w-6" />
              <span>Ver Mapa</span>
            </Button>
            <Button variant="outline" className="h-20 flex-col space-y-2" onClick={() => onTabChange("contacts")}>
              <Heart className="h-6 w-6" />
              <span>Contactos</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Debug temporal */}
      <WebSocketDebugSimple />
    </div>
  )
} 