import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, User, Phone, AlertCircle } from "lucide-react"
import { Contact } from "@/types"

interface ContactModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (name: string, phone: string) => Promise<boolean>
  contact?: Contact | null
  loading?: boolean
  error?: string | null
}

export const ContactModal = ({ 
  isOpen, 
  onClose, 
  onSave, 
  contact = null, 
  loading = false,
  error = null 
}: ContactModalProps) => {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [formErrors, setFormErrors] = useState<{name?: string, phone?: string}>({})

  // Resetear formulario cuando se abre/cierra el modal
  useEffect(() => {
    if (isOpen) {
      if (contact) {
        // Modo edición
        setName(contact.name)
        setPhone(contact.phone)
      } else {
        // Modo creación
        setName("")
        setPhone("")
      }
      setFormErrors({})
    }
  }, [isOpen, contact])

  // Validar formulario
  const validateForm = (): boolean => {
    const errors: {name?: string, phone?: string} = {}

    if (!name.trim()) {
      errors.name = "El nombre es requerido"
    } else if (name.trim().length < 2) {
      errors.name = "El nombre debe tener al menos 2 caracteres"
    }

    if (!phone.trim()) {
      errors.phone = "El teléfono es requerido"
    } else if (!/^\+?[\d\s\-\(\)]{7,15}$/.test(phone.trim())) {
      errors.phone = "Formato de teléfono inválido"
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Formatear número de teléfono mientras se escribe
  const formatPhoneNumber = (value: string) => {
    // Remover caracteres no numéricos excepto + al inicio
    const cleaned = value.replace(/[^\d+]/g, '')
    
    // Si empieza con +, mantenerlo
    if (cleaned.startsWith('+')) {
      return '+' + cleaned.slice(1).replace(/[^\d]/g, '')
    }
    
    return cleaned
  }

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value)
    setPhone(formatted)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    const success = await onSave(name.trim(), phone.trim())
    if (success) {
      onClose()
    }
  }

  const handleClose = () => {
    setName("")
    setPhone("")
    setFormErrors({})
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {contact ? 'Editar Contacto' : 'Agregar Contacto'}
          </DialogTitle>
          <DialogDescription>
            {contact 
              ? 'Modifica la información del contacto de emergencia'
              : 'Agrega un nuevo contacto de emergencia'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Error general */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Campo Nombre */}
          <div className="space-y-2">
            <Label htmlFor="name">Nombre completo</Label>
            <Input
              id="name"
              type="text"
              placeholder="Ej: Juan Pérez"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={formErrors.name ? "border-red-500" : ""}
              disabled={loading}
            />
            {formErrors.name && (
              <p className="text-sm text-red-500">{formErrors.name}</p>
            )}
          </div>

          {/* Campo Teléfono */}
          <div className="space-y-2">
            <Label htmlFor="phone">Número de teléfono</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="phone"
                type="tel"
                placeholder="Ej: +57 300 123 4567"
                value={phone}
                onChange={handlePhoneChange}
                className={`pl-10 ${formErrors.phone ? "border-red-500" : ""}`}
                disabled={loading}
              />
            </div>
            {formErrors.phone && (
              <p className="text-sm text-red-500">{formErrors.phone}</p>
            )}
            <p className="text-xs text-gray-500">
              Incluye el código de país (ej: +57 para Colombia)
            </p>
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleClose}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {contact ? 'Actualizando...' : 'Guardando...'}
                </>
              ) : (
                contact ? 'Actualizar' : 'Guardar'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
} 