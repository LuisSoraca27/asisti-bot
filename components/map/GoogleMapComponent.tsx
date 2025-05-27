"use client"

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MapPin, Navigation, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { Location, EmergencyPlace, PlaceType } from '@/types'
import { PlacesService } from '@/services/placesService'
import { BOGOTA_CENTER } from '@/config/googleMaps'

interface GoogleMapComponentProps {
  onPlacesFound?: (places: EmergencyPlace[]) => void
  selectedPlaceTypes?: PlaceType[]
}

export const GoogleMapComponent = ({ 
  onPlacesFound, 
  selectedPlaceTypes = ['hospital', 'pharmacy', 'gas_station', 'car_repair'] 
}: GoogleMapComponentProps) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const placesServiceRef = useRef<PlacesService | null>(null)
  const markersRef = useRef<any[]>([])
  
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<Location>(BOGOTA_CENTER)
  const [places, setPlaces] = useState<EmergencyPlace[]>([])
  const [locationStatus, setLocationStatus] = useState<string>('Iniciando...')
  const [hasRealLocation, setHasRealLocation] = useState(false)
  const [locationAccuracy, setLocationAccuracy] = useState<number | null>(null)

  // Cargar Google Maps y obtener ubicación
  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        setLocationStatus('Cargando Google Maps...')
        
        // Verificar si ya está cargado
        if ((window as any).google) {
          await initializeMapWithLocation()
          return
        }

        // Cargar dinámicamente
        const script = document.createElement('script')
        script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}&libraries=places&language=es&region=CO`
        script.async = true
        script.defer = true
        
        script.onload = async () => {
          await initializeMapWithLocation()
        }
        
        script.onerror = () => {
          setError('Error cargando Google Maps. Verifica tu API key.')
          setIsLoading(false)
        }
        
        document.head.appendChild(script)
      } catch (err) {
        setError('Error inicializando el mapa')
        setIsLoading(false)
      }
    }

    loadGoogleMaps()
  }, [])

  const initializeMapWithLocation = async () => {
    try {
      setLocationStatus('Obteniendo tu ubicación real en Colombia...')
      
      // Intentar obtener ubicación real con múltiples intentos
      const location = await getCurrentLocationWithRetry()
      setUserLocation(location)
      
      // Inicializar el mapa con la ubicación obtenida
      initializeMap(location)
    } catch (err) {
      console.error('Error en inicialización:', err)
      setLocationStatus('Usando Bogotá como ubicación por defecto')
      initializeMap(BOGOTA_CENTER)
    }
  }

  const getCurrentLocationWithRetry = (): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        setLocationStatus('❌ Geolocalización no disponible - usando Bogotá')
        setHasRealLocation(false)
        resolve(BOGOTA_CENTER)
        return
      }

      setLocationStatus('📍 Solicitando tu ubicación exacta...')
      
      // Primer intento con alta precisión
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          
          // Verificar que estamos en Colombia (aproximadamente)
          const isInColombia = (
            location.lat >= -4.2 && location.lat <= 15.5 &&
            location.lng >= -82.0 && location.lng <= -66.0
          )
          
          if (isInColombia) {
            setLocationStatus('✅ Ubicación real obtenida en Colombia')
            setHasRealLocation(true)
            setLocationAccuracy(position.coords.accuracy)
            console.log('📍 Ubicación real del usuario en Colombia:', location)
            console.log('🎯 Precisión:', position.coords.accuracy, 'metros')
            resolve(location)
          } else {
            setLocationStatus('⚠️ Ubicación fuera de Colombia - usando Bogotá')
            setHasRealLocation(false)
            resolve(BOGOTA_CENTER)
          }
        },
        (error) => {
          console.error('Error obteniendo ubicación:', error)
          
          // Segundo intento con menor precisión
          setLocationStatus('🔄 Reintentando con menor precisión...')
          
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const location = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              }
              
              setLocationStatus('✅ Ubicación obtenida (precisión reducida)')
              setHasRealLocation(true)
              setLocationAccuracy(position.coords.accuracy)
              resolve(location)
            },
            (secondError) => {
              let errorMessage = '❌ No se pudo obtener ubicación'
              
              switch (secondError.code) {
                case secondError.PERMISSION_DENIED:
                  errorMessage = '❌ Permisos de ubicación denegados - usando Bogotá'
                  break
                case secondError.POSITION_UNAVAILABLE:
                  errorMessage = '❌ Ubicación no disponible - usando Bogotá'
                  break
                case secondError.TIMEOUT:
                  errorMessage = '⏱️ Tiempo agotado - usando Bogotá'
                  break
              }
              
              setLocationStatus(errorMessage)
              setHasRealLocation(false)
              resolve(BOGOTA_CENTER)
            },
            {
              enableHighAccuracy: false, // Menor precisión pero más rápido
              timeout: 10000,
              maximumAge: 600000, // 10 minutos
            }
          )
        },
        {
          enableHighAccuracy: true, // Máxima precisión
          timeout: 20000, // 20 segundos
          maximumAge: 300000, // 5 minutos
        }
      )
    })
  }

  const initializeMap = (location: Location) => {
    if (!mapRef.current || !(window as any).google) return

    try {
      setLocationStatus('🗺️ Inicializando mapa...')
      
      const map = new (window as any).google.maps.Map(mapRef.current, {
        center: location,
        zoom: hasRealLocation ? 16 : 13, // Más zoom si tenemos ubicación real
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ],
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      })

      mapInstanceRef.current = map
      placesServiceRef.current = new PlacesService(map)

      // Agregar marcador de usuario
      addUserMarker(location)
      
      // Buscar lugares cercanos
      searchNearbyPlaces(location)
      
      setIsLoading(false)
    } catch (err) {
      setError('Error inicializando el mapa')
      setIsLoading(false)
    }
  }

  const addUserMarker = (location: Location) => {
    if (!mapInstanceRef.current || !(window as any).google) return

    const markerColor = hasRealLocation ? '#10B981' : '#3B82F6' // Verde si es real, azul si es fallback
    const markerIcon = hasRealLocation ? '📍' : '📌'

    const marker = new (window as any).google.maps.Marker({
      position: location,
      map: mapInstanceRef.current,
      title: hasRealLocation ? 'Tu ubicación real' : 'Ubicación por defecto (Bogotá)',
      icon: {
        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="16" cy="16" r="12" fill="${markerColor}" stroke="#FFFFFF" stroke-width="3"/>
            <text x="16" y="20" text-anchor="middle" fill="white" font-size="14">${markerIcon}</text>
          </svg>
        `),
        scaledSize: new (window as any).google.maps.Size(32, 32),
      },
    })

    const infoContent = hasRealLocation 
      ? `<div style="padding: 8px;">
           <h3 style="margin: 0 0 4px 0; font-weight: bold;">📍 Tu Ubicación Real</h3>
           <p style="margin: 0 0 4px 0; color: #10B981;">✅ Ubicación GPS obtenida</p>
           ${locationAccuracy ? `<p style="margin: 0; font-size: 12px; color: #666;">Precisión: ${Math.round(locationAccuracy)}m</p>` : ''}
         </div>`
      : `<div style="padding: 8px;">
           <h3 style="margin: 0 0 4px 0; font-weight: bold;">📌 Ubicación por Defecto</h3>
           <p style="margin: 0 0 4px 0; color: #3B82F6;">Bogotá, Colombia</p>
           <p style="margin: 0; font-size: 12px; color: #666;">Haz clic en "Obtener Mi Ubicación" para usar tu ubicación real</p>
         </div>`

    const infoWindow = new (window as any).google.maps.InfoWindow({
      content: infoContent
    })

    marker.addListener('click', () => {
      infoWindow.open(mapInstanceRef.current, marker)
    })

    markersRef.current.push(marker)
  }

  const addPlaceMarkers = (places: EmergencyPlace[]) => {
    if (!mapInstanceRef.current || !(window as any).google) return

    // Limpiar marcadores anteriores (excepto el del usuario)
    markersRef.current.slice(1).forEach(marker => marker.setMap(null))
    markersRef.current = markersRef.current.slice(0, 1)

    places.forEach((place) => {
      const marker = new (window as any).google.maps.Marker({
        position: place.location,
        map: mapInstanceRef.current,
        title: place.name,
        icon: {
          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="12" fill="#10B981" stroke="#FFFFFF" stroke-width="2"/>
              <text x="16" y="20" text-anchor="middle" fill="white" font-size="12">${place.icon}</text>
            </svg>
          `),
          scaledSize: new (window as any).google.maps.Size(32, 32),
        },
      })

      const infoWindow = new (window as any).google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 4px 0; font-weight: bold;">${place.name}</h3>
            <p style="margin: 0 0 4px 0; color: #666;">${place.label}</p>
            <p style="margin: 0 0 4px 0;">${place.address}</p>
            <p style="margin: 0; font-weight: bold; color: #10B981;">${place.formatted_distance}</p>
            ${place.rating ? `<p style="margin: 4px 0 0 0;">⭐ ${place.rating}/5</p>` : ''}
            ${place.isOpen !== undefined ? `<p style="margin: 4px 0 0 0;">${place.isOpen ? '🟢 Abierto' : '🔴 Cerrado'}</p>` : ''}
            ${place.phone ? `<p style="margin: 4px 0 0 0;">📞 ${place.phone}</p>` : ''}
          </div>
        `
      })

      marker.addListener('click', () => {
        infoWindow.open(mapInstanceRef.current, marker)
      })

      markersRef.current.push(marker)
    })
  }

  const searchNearbyPlaces = async (location: Location) => {
    if (!placesServiceRef.current) return

    try {
      setLocationStatus('🔍 Buscando servicios cercanos en Colombia...')
      const foundPlaces = await placesServiceRef.current.searchNearbyPlaces(
        location,
        selectedPlaceTypes,
        hasRealLocation ? 3000 : 5000 // Radio menor si tenemos ubicación real
      )
      
      setPlaces(foundPlaces)
      addPlaceMarkers(foundPlaces)
      onPlacesFound?.(foundPlaces)
      setLocationStatus(`✅ ${foundPlaces.length} servicios encontrados cerca de ti`)
    } catch (err) {
      console.error('Error buscando lugares:', err)
      setLocationStatus('❌ Error buscando servicios')
    }
  }

  const handleGetMyLocation = async () => {
    setIsLoading(true)
    
    try {
      setLocationStatus('🔄 Obteniendo tu ubicación actual...')
      const newLocation = await getCurrentLocationWithRetry()
      setUserLocation(newLocation)
      
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setCenter(newLocation)
        mapInstanceRef.current.setZoom(hasRealLocation ? 16 : 13)
        
        // Limpiar marcadores y agregar nuevo marcador de usuario
        markersRef.current.forEach(marker => marker.setMap(null))
        markersRef.current = []
        
        addUserMarker(newLocation)
        await searchNearbyPlaces(newLocation)
      }
    } catch (err) {
      console.error('Error actualizando ubicación:', err)
      setLocationStatus('❌ Error obteniendo ubicación')
    } finally {
      setIsLoading(false)
    }
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            Error en el Mapa
          </CardTitle>
          <CardDescription>{error}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 flex items-center justify-center bg-red-50 rounded-xl">
            <div className="text-center">
              <MapPin className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <p className="text-red-600 font-medium">No se pudo cargar el mapa</p>
              <p className="text-sm text-red-500 mt-2">Verifica tu conexión y la API key de Google Maps</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Reintentar
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              {hasRealLocation ? (
                <CheckCircle className="h-5 w-5 text-green-500" />
              ) : (
                <MapPin className="h-5 w-5 text-blue-500" />
              )}
              Servicios Cercanos en Colombia
            </CardTitle>
            <CardDescription>
              {hasRealLocation 
                ? `Mostrando servicios cerca de tu ubicación real ${locationAccuracy ? `(±${Math.round(locationAccuracy)}m)` : ''}`
                : 'Mostrando servicios en Bogotá - Haz clic en "Obtener Mi Ubicación" para usar tu ubicación real'
              }
            </CardDescription>
          </div>
          <Button 
            variant={hasRealLocation ? "outline" : "default"}
            size="sm" 
            onClick={handleGetMyLocation}
            disabled={isLoading}
            className={hasRealLocation ? "" : "bg-green-600 hover:bg-green-700"}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4 mr-2" />
            )}
            {hasRealLocation ? 'Actualizar ubicación' : 'Obtener Mi Ubicación'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div 
            ref={mapRef} 
            className="h-96 w-full rounded-xl"
            style={{ minHeight: '384px' }}
          />
          {isLoading && (
            <div className="absolute inset-0 bg-white/90 flex items-center justify-center rounded-xl">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-2" />
                <p className="text-sm text-gray-600 font-medium">{locationStatus}</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              {places.length > 0 ? `${places.length} servicios encontrados` : 'Buscando servicios...'}
            </span>
            {hasRealLocation && (
              <span className="text-green-600 font-medium flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                Ubicación real
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {locationStatus}
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 