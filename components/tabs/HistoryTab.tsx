import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Emergency } from "@/types"

interface HistoryTabProps {
  recentEmergencies: Emergency[]
}

export const HistoryTab = ({ recentEmergencies }: HistoryTabProps) => {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Historial de Emergencias</CardTitle>
          <CardDescription>Tus solicitudes de ayuda anteriores</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentEmergencies.map((emergency) => (
              <div key={emergency.id} className="border rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold">{emergency.type}</h3>
                  <Badge variant="outline">{emergency.status}</Badge>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                  <div>
                    <p className="font-medium">Fecha</p>
                    <p>{emergency.date}</p>
                  </div>
                  <div>
                    <p className="font-medium">Hora</p>
                    <p>{emergency.time}</p>
                  </div>
                  <div>
                    <p className="font-medium">Ubicación</p>
                    <p>{emergency.location}</p>
                  </div>
                  <div>
                    <p className="font-medium">Duración</p>
                    <p>{emergency.duration}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Emergencias</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">12</div>
            <Progress value={75} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">75% resueltas exitosamente</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Satisfacción</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">4.8/5</div>
            <p className="text-xs text-muted-foreground mt-2">Calificación promedio</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tipo Más Común</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Avería</div>
            <p className="text-xs text-muted-foreground mt-2">60% de tus emergencias</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 