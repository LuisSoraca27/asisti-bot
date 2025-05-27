import { EmergencyButtons } from "@/components/emergency/EmergencyButtons"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { 
  Phone, 
  Shield, 
  AlertTriangle, 
  Info,
  MessageSquare,
  MapPin
} from "lucide-react"

export const EmergencyTab = () => {
  return (
    <div className="space-y-6">
      {/* Header informativo */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Shield className="h-5 w-5" />
            Centro de Emergencias AsistiBot
          </CardTitle>
          <CardDescription className="text-blue-700">
            Sistema de alertas de emergencia para Colombia con WhatsApp y ubicación en tiempo real
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-blue-600" />
              <span>WhatsApp instantáneo</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-blue-600" />
              <span>Ubicación automática</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-600" />
              <span>Múltiples contactos</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Información importante */}
      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>📞 Números de Emergencia Colombia:</strong>
          <div className="mt-2 space-y-1 text-sm">
            <div>• <strong>123</strong> - Emergencias generales</div>
            <div>• <strong>119</strong> - Bomberos</div>
            <div>• <strong>125</strong> - Cruz Roja</div>
            <div>• <strong>132</strong> - Defensa Civil</div>
          </div>
        </AlertDescription>
      </Alert>

      {/* Botones de emergencia */}
      <EmergencyButtons />

      {/* Información adicional */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Cómo Funciona
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-semibold text-green-700">✅ Qué se envía:</h4>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>• Tipo de emergencia específico</li>
                <li>• Tu ubicación actual con coordenadas</li>
                <li>• Enlace directo a Google Maps</li>
                <li>• Hora exacta del incidente</li>
                <li>• Instrucciones para los contactos</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-blue-700">📱 Requisitos:</h4>
              <ul className="text-sm space-y-1 text-gray-600">
                <li>• Contactos configurados en la pestaña "Contactos"</li>
                <li>• Ubicación activada en el navegador</li>
                <li>• Conexión a internet estable</li>
                <li>• Backend con Twilio configurado</li>
              </ul>
            </div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
            <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Importante:</h4>
            <p className="text-sm text-yellow-700">
              Este sistema está diseñado para emergencias reales. Los mensajes se envían inmediatamente 
              a todos tus contactos configurados. Úsalo responsablemente y solo en situaciones que 
              requieran asistencia urgente.
            </p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">🇨🇴 Optimizado para Colombia:</h4>
            <p className="text-sm text-green-700">
              AsistiBot está especialmente configurado para Colombia con números de emergencia locales, 
              zona horaria COT, y formateo automático de números móviles colombianos (+57).
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 