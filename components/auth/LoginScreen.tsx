import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MessageCircle, MapPin, Shield, Zap, Heart, Loader2 } from "lucide-react"
import Image from "next/image"

interface LoginScreenProps {
  onGoogleLogin: () => void
  loading?: boolean
}

export const LoginScreen = ({ onGoogleLogin, loading = false }: LoginScreenProps) => {
  return (
    <div className="min-h-screen bg-background flex font-sans">
      {/* Lado izquierdo - Ilustración/Animación */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-500/20 via-green-400/10 to-emerald-300/20 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Animación de fondo */}
          <div className="absolute inset-0">
            <div className="absolute top-20 left-20 w-32 h-32 bg-green-500/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-32 right-16 w-24 h-24 bg-emerald-400/30 rounded-full animate-bounce"></div>
            <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-green-600/40 rounded-full animate-ping"></div>
          </div>

          {/* Ilustración principal */}
          <div className="relative z-10 text-center max-w-md">
            <div className="mb-8">
              <div className="relative">
                {/* Círculo principal con logo */}
                <div className="w-48 h-48 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6 relative backdrop-blur-sm">
                  <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center animate-pulse shadow-lg">
                    <Image
                      src="/images/asistibot-logo.png"
                      alt="AsistiBot Logo"
                      width={80}
                      height={80}
                      className="object-contain"
                    />
                  </div>
                  {/* Elementos flotantes alrededor */}
                  <div className="absolute -top-4 -right-4 w-12 h-12 bg-red-500 rounded-full flex items-center justify-center animate-bounce">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center animate-pulse">
                    <MessageCircle className="h-6 w-6 text-white" />
                  </div>
                  <div className="absolute top-1/2 -right-8 w-10 h-10 bg-green-500 rounded-full flex items-center justify-center animate-ping">
                    <MapPin className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-center">
              <h2 className="text-3xl font-heading font-bold text-foreground">
                Tu seguridad es nuestra prioridad
              </h2>
              <p className="text-lg text-muted-foreground font-sans">
                Asistencia inmediata con IA avanzada y geolocalización precisa
              </p>

              {/* Características animadas */}
              <div className="mt-8 space-y-4">
                <div className="flex items-center space-x-3 text-left">
                  <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                    <Zap className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium font-sans">Respuesta en menos de 3 minutos</span>
                </div>
                <div className="flex items-center space-x-3 text-left">
                  <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                    <Shield className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium font-sans">Disponible 24/7 en toda Colombia</span>
                </div>
                <div className="flex items-center space-x-3 text-left">
                  <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                    <Heart className="h-4 w-4 text-green-600" />
                  </div>
                  <span className="text-sm font-medium font-sans">Más de 10,000 vidas salvadas</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lado derecho - Formulario de login */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="border-2">
            <CardHeader className="text-center space-y-4">
              <div className="flex items-center justify-center">
                <Image
                  src="/images/asistibot-logo.png"
                  alt="AsistiBot"
                  width={200}
                  height={60}
                  className="object-contain"
                />
              </div>
              <div>
                <CardTitle className="text-2xl font-heading font-bold">
                  Bienvenido a AsistiBot
                </CardTitle>
                <CardDescription className="text-base mt-2 font-sans">
                  Tu asistente de emergencias personal. Inicia sesión para acceder a todas las funciones.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="grid grid-cols-3 gap-4 text-sm text-muted-foreground">
                  <div className="text-center">
                    <MessageCircle className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <p className="font-sans font-medium">Chat IA 24/7</p>
                  </div>
                  <div className="text-center">
                    <MapPin className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <p className="font-sans font-medium">Ubicación GPS</p>
                  </div>
                  <div className="text-center">
                    <Shield className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <p className="font-sans font-medium">SOS Inmediato</p>
                  </div>
                </div>
              </div>

              <Button
                onClick={onGoogleLogin}
                disabled={loading}
                className="w-full h-12 text-base bg-green-600 hover:bg-green-700 disabled:opacity-50 font-sans font-semibold"
                size="lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                    <span className="font-sans">Conectando con Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="mr-3 h-5 w-5" viewBox="0 0 24 24">
                      <path
                        fill="currentColor"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="currentColor"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="currentColor"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span className="font-sans">Continuar con Google</span>
                  </>
                )}
              </Button>

              {loading && (
                <div className="text-center text-sm text-muted-foreground font-sans">
                  <p>🔐 Conectando de forma segura con Google...</p>
                  <p className="mt-1">Serás redirigido en unos segundos</p>
                </div>
              )}

              <div className="text-center text-sm text-muted-foreground font-sans">
                <p>Al continuar, aceptas nuestros</p>
                <div className="flex justify-center space-x-1">
                  <a href="#" className="underline hover:text-foreground">
                    Términos de Servicio
                  </a>
                  <span>y</span>
                  <a href="#" className="underline hover:text-foreground">
                    Política de Privacidad
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mt-8 text-center">
            <Button
              variant="ghost"
              className="font-sans"
              onClick={() => {
                const theme = document.documentElement.classList.contains("dark") ? "light" : "dark"
                document.documentElement.classList.toggle("dark")
                localStorage.setItem("theme", theme)
              }}
            >
              Cambiar tema
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
} 