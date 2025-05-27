import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin } from "lucide-react"

interface LocationPromptProps {
  isVisible: boolean
  onAllow: () => void
  onDeny: () => void
}

export const LocationPrompt = ({ isVisible, onAllow, onDeny }: LocationPromptProps) => {
  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-xl">Permitir Ubicación</CardTitle>
          <CardDescription className="text-base">
            Para brindarte la mejor asistencia en emergencias en Colombia, necesitamos acceso a tu ubicación
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="font-semibold text-green-800 mb-2">¿Por qué necesitamos tu ubicación?</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Encontrar hospitales, farmacias y servicios cercanos</li>
              <li>• Calcular distancias precisas a centros de ayuda</li>
              <li>• Reducir el tiempo de respuesta en emergencias</li>
              <li>• Proporcionar direcciones exactas a equipos de rescate</li>
              <li>• Mostrar servicios disponibles en tu ciudad</li>
            </ul>
          </div>

          <div className="flex flex-col space-y-3">
            <Button onClick={onAllow} className="w-full bg-green-600 hover:bg-green-700">
              <MapPin className="h-4 w-4 mr-2" />
              Permitir Ubicación
            </Button>
            <Button variant="outline" onClick={onDeny} className="w-full">
              Continuar con Bogotá como ubicación
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Puedes cambiar estos permisos en cualquier momento desde la configuración de tu navegador.
            Si no permites la ubicación, usaremos Bogotá como ubicación por defecto.
          </p>
        </CardContent>
      </Card>
    </div>
  )
} 