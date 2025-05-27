import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Star, Clock, Phone, ExternalLink } from 'lucide-react'
import { EmergencyPlace } from '@/types'

interface PlacesListProps {
  places: EmergencyPlace[]
  onPlaceSelect?: (place: EmergencyPlace) => void
}

export const PlacesList = ({ places, onPlaceSelect }: PlacesListProps) => {
  if (places.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Servicios Disponibles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron servicios cercanos</p>
            <p className="text-sm text-gray-400 mt-2">
              Intenta actualizar tu ubicación o ampliar el área de búsqueda
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getStatusBadge = (place: EmergencyPlace) => {
    if (place.isOpen === undefined) {
      return <Badge variant="secondary">Horario no disponible</Badge>
    }
    
    return place.isOpen ? (
      <Badge variant="default" className="bg-green-500">
        <Clock className="h-3 w-3 mr-1" />
        Abierto
      </Badge>
    ) : (
      <Badge variant="destructive">
        <Clock className="h-3 w-3 mr-1" />
        Cerrado
      </Badge>
    )
  }

  const handleDirections = (place: EmergencyPlace) => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${place.location.lat},${place.location.lng}&destination_place_id=${place.id}`
    window.open(url, '_blank')
  }

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Servicios Disponibles</CardTitle>
        <p className="text-sm text-gray-600">
          {places.length} servicios encontrados cerca de ti
        </p>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        {places.map((place) => (
          <div 
            key={place.id} 
            className="border rounded-xl p-4 hover:bg-gray-50 transition-colors cursor-pointer"
            onClick={() => onPlaceSelect?.(place)}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <span className="text-lg">{place.icon}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{place.name}</h3>
                  <p className="text-xs text-gray-500">{place.label}</p>
                </div>
              </div>
              {getStatusBadge(place)}
            </div>

            <div className="space-y-2">
              <div className="flex items-center text-xs text-gray-600">
                <MapPin className="h-3 w-3 mr-1" />
                <span className="truncate">{place.address}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium text-green-600">
                    {place.formatted_distance}
                  </span>
                  
                  {place.rating && (
                    <div className="flex items-center text-xs text-gray-600">
                      <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                      <span>{place.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  {place.phone && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCall(place.phone!)
                      }}
                    >
                      <Phone className="h-3 w-3" />
                    </Button>
                  )}
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDirections(place)
                    }}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
} 