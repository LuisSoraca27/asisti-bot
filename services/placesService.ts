import { 
  Location, 
  PlaceResult, 
  EmergencyPlace, 
  PlaceType 
} from '@/types'
import { 
  EMERGENCY_PLACE_TYPES, 
  PLACE_TYPE_LABELS, 
  PLACE_TYPE_ICONS 
} from '@/config/googleMaps'

export class PlacesService {
  private placesService: any
  private map: any

  constructor(map: any) {
    this.map = map
    if (typeof window !== 'undefined' && (window as any).google) {
      this.placesService = new (window as any).google.maps.places.PlacesService(map)
    }
  }

  async searchNearbyPlaces(
    location: Location,
    placeTypes: PlaceType[],
    radius: number = 5000
  ): Promise<EmergencyPlace[]> {
    if (!this.placesService) {
      throw new Error('Places service no inicializado')
    }

    const allPlaces: EmergencyPlace[] = []

    for (const placeType of placeTypes) {
      try {
        const places = await this.searchByType(location, placeType, radius)
        allPlaces.push(...places)
      } catch (error) {
        console.error(`Error buscando ${placeType}:`, error)
      }
    }

    // Ordenar por distancia
    return allPlaces.sort((a, b) => a.distance - b.distance)
  }

  private searchByType(
    location: Location,
    placeType: PlaceType,
    radius: number
  ): Promise<EmergencyPlace[]> {
    return new Promise((resolve, reject) => {
      const request = {
        location: new (window as any).google.maps.LatLng(location.lat, location.lng),
        radius,
        type: EMERGENCY_PLACE_TYPES[placeType],
      }

      this.placesService.nearbySearch(request, async (results: any[], status: any) => {
        if (status === (window as any).google.maps.places.PlacesServiceStatus.OK) {
          const places = await Promise.all(
            results.slice(0, 5).map(async (place: any) => {
              const basicPlace = this.transformPlaceResult(place, placeType, location)
              
              // Obtener detalles adicionales incluyendo horarios
              try {
                const details = await this.getPlaceDetails(place.place_id)
                return {
                  ...basicPlace,
                  phone: details.formatted_phone_number,
                  website: details.website,
                  isOpen: details.opening_hours?.isOpen?.() || undefined,
                }
              } catch (error) {
                console.warn(`No se pudieron obtener detalles para ${place.name}:`, error)
                return basicPlace
              }
            })
          )
          resolve(places)
        } else {
          reject(new Error(`Places search failed: ${status}`))
        }
      })
    })
  }

  private transformPlaceResult(
    place: any,
    placeType: PlaceType,
    userLocation: Location
  ): EmergencyPlace {
    const placeLocation = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng(),
    }

    const distance = this.calculateDistance(userLocation, placeLocation)

    return {
      id: place.place_id,
      name: place.name,
      type: placeType,
      address: place.vicinity || place.formatted_address || '',
      distance,
      formatted_distance: this.formatDistance(distance),
      rating: place.rating,
      isOpen: undefined, // Se actualizará con getDetails
      location: placeLocation,
      icon: PLACE_TYPE_ICONS[placeType],
      label: PLACE_TYPE_LABELS[placeType],
    }
  }

  private calculateDistance(from: Location, to: Location): number {
    const R = 6371 // Radio de la Tierra en km
    const dLat = this.deg2rad(to.lat - from.lat)
    const dLng = this.deg2rad(to.lng - from.lng)
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(from.lat)) *
        Math.cos(this.deg2rad(to.lat)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180)
  }

  private formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`
    }
    return `${distance.toFixed(1)}km`
  }

  async getPlaceDetails(placeId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const request = {
        placeId,
        fields: [
          'name', 
          'formatted_address', 
          'formatted_phone_number', 
          'website', 
          'rating', 
          'opening_hours',
          'price_level',
          'user_ratings_total'
        ]
      }

      this.placesService.getDetails(request, (place: any, status: any) => {
        if (status === (window as any).google.maps.places.PlacesServiceStatus.OK) {
          resolve(place)
        } else {
          reject(new Error(`Place details failed: ${status}`))
        }
      })
    })
  }
} 