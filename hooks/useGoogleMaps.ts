import { useEffect, useState, useRef } from 'react'
import { Loader } from '@googlemaps/js-api-loader'
import { GOOGLE_MAPS_CONFIG, BOGOTA_CENTER } from '@/config/googleMaps'
import { Location } from '@/types'

export const useGoogleMaps = () => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [userLocation, setUserLocation] = useState<Location>(BOGOTA_CENTER)
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)

  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        if (!GOOGLE_MAPS_CONFIG.apiKey) {
          throw new Error('Google Maps API key no configurada')
        }

        const loader = new Loader({
          apiKey: GOOGLE_MAPS_CONFIG.apiKey,
          version: GOOGLE_MAPS_CONFIG.version,
          libraries: [...GOOGLE_MAPS_CONFIG.libraries],
          region: GOOGLE_MAPS_CONFIG.region,
          language: GOOGLE_MAPS_CONFIG.language,
        })

        await loader.load()
        setIsLoaded(true)
        
        // Intentar obtener ubicación del usuario automáticamente
        getCurrentLocation()
      } catch (err) {
        console.error('Error loading Google Maps:', err)
        setError(err instanceof Error ? err.message : 'Error desconocido')
      }
    }

    loadGoogleMaps()
  }, [])

  const initializeMap = (container: HTMLDivElement, center: Location = userLocation) => {
    if (!isLoaded || !window.google) {
      console.warn('Google Maps no está cargado aún')
      return null
    }

    const map = new google.maps.Map(container, {
      center,
      zoom: 15,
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
    return map
  }

  const getCurrentLocation = (): Promise<Location> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        console.warn('Geolocalización no soportada, usando Bogotá como fallback')
        resolve(BOGOTA_CENTER)
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          console.log('Ubicación del usuario obtenida:', location)
          setUserLocation(location)
          resolve(location)
        },
        (error) => {
          console.error('Error obteniendo ubicación:', error)
          console.log('Usando Bogotá como ubicación por defecto')
          resolve(BOGOTA_CENTER) // Fallback a Bogotá
        },
        {
          enableHighAccuracy: true,
          timeout: 15000, // Aumentado a 15 segundos
          maximumAge: 300000, // 5 minutos
        }
      )
    })
  }

  return {
    isLoaded,
    error,
    userLocation,
    mapRef,
    mapInstance: mapInstanceRef.current,
    initializeMap,
    getCurrentLocation,
  }
} 