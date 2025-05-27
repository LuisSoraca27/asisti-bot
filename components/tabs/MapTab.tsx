import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Phone, Car, Heart, AlertTriangle, Zap } from "lucide-react"
import { GoogleMapComponent } from "@/components/map/GoogleMapComponent"
import { PlacesList } from "@/components/map/PlacesList"
import { EmergencyPlace, PlaceType } from "@/types"

interface MapTabProps {
  nearbyServices?: any[] // Mantenemos para compatibilidad, pero no lo usamos
}

export const MapTab = ({ nearbyServices }: MapTabProps) => {
  const [places, setPlaces] = useState<EmergencyPlace[]>([])
  const [selectedPlaceTypes] = useState<PlaceType[]>([
    'hospital', 
    'pharmacy', 
    'gas_station', 
    'car_repair'
  ])

  const handlePlacesFound = (foundPlaces: EmergencyPlace[]) => {
    setPlaces(foundPlaces)
  }

  const handlePlaceSelect = (place: EmergencyPlace) => {
    console.log('Lugar seleccionado:', place)
    // Aquí podrías agregar lógica adicional como mostrar detalles del lugar
  }

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Google Map */}
        <div className="lg:col-span-2">
          <GoogleMapComponent
            onPlacesFound={handlePlacesFound}
            selectedPlaceTypes={selectedPlaceTypes}
          />
        </div>

        {/* Services List */}
        <div>
          <PlacesList 
            places={places}
            onPlaceSelect={handlePlaceSelect}
          />

          {/* Quick Report */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Reportar Incidente</CardTitle>
              <CardDescription>
                Describe tu situación para recibir ayuda específica
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm">
                  <Car className="h-4 w-4 mr-2" />
                  Avería
                </Button>
                <Button variant="outline" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  Médica
                </Button>
                <Button variant="outline" size="sm">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Accidente
                </Button>
                <Button variant="outline" size="sm">
                  <Zap className="h-4 w-4 mr-2" />
                  Otro
                </Button>
              </div>
              <Textarea 
                placeholder="Describe la situación..." 
                className="min-h-[80px]" 
              />
              <Button className="w-full bg-green-600 hover:bg-green-700">
                <Phone className="h-4 w-4 mr-2" />
                Solicitar Ayuda
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Información adicional */}
      {places.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Información de Búsqueda</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="font-medium">Servicios encontrados</p>
                <p className="text-2xl font-bold text-green-600">{places.length}</p>
              </div>
              <div>
                <p className="font-medium">Radio de búsqueda</p>
                <p className="text-2xl font-bold text-green-600">5km</p>
              </div>
              <div>
                <p className="font-medium">Más cercano</p>
                <p className="text-2xl font-bold text-green-600">
                  {places[0]?.formatted_distance || 'N/A'}
                </p>
              </div>
              <div>
                <p className="font-medium">Tipos incluidos</p>
                <p className="text-sm text-gray-600">
                  Hospitales, Farmacias, Gasolineras, Talleres
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
} 