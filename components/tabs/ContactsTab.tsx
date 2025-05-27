import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { 
  User, 
  Plus, 
  Search, 
  Phone, 
  Edit, 
  Trash2, 
  Loader2, 
  AlertCircle,
  Users,
  Clock,
  Server,
  MessageSquare
} from "lucide-react"
import { ContactModal } from "@/components/modals/ContactModal"
import { useContactsAPI } from "@/hooks/useContactsAPI"
import { useWhatsAppEmergency } from "@/hooks/useWhatsAppEmergency"
import { Contact } from "@/types"

interface ContactsTabProps {
  contacts?: Contact[] // Mantenemos para compatibilidad, pero no lo usamos
  onAddContact?: () => void // Mantenemos para compatibilidad
  onRemoveContact?: (id: number) => void // Mantenemos para compatibilidad
}

export const ContactsTab = ({ }: ContactsTabProps) => {
  const {
    contacts,
    loading,
    error,
    createContact,
    updateContact,
    deleteContact,
    searchContactsLocal,
    clearError
  } = useContactsAPI()

  const {
    loading: whatsappLoading,
    error: whatsappError,
    sendTestMessage,
    clearError: clearWhatsappError
  } = useWhatsAppEmergency()

  const [searchQuery, setSearchQuery] = useState("")
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [deletingContactId, setDeletingContactId] = useState<number | null>(null)
  const [modalLoading, setModalLoading] = useState(false)
  const [testingContactId, setTestingContactId] = useState<number | null>(null)

  // Filtrar contactos según búsqueda (búsqueda local en tiempo real)
  const filteredContacts = searchQuery ? searchContactsLocal(searchQuery) : contacts

  // Manejar creación de contacto
  const handleCreateContact = async (name: string, phone: string): Promise<boolean> => {
    setModalLoading(true)
    clearError()
    
    try {
      const success = await createContact(name, phone)
      return success
    } finally {
      setModalLoading(false)
    }
  }

  // Manejar edición de contacto
  const handleUpdateContact = async (name: string, phone: string): Promise<boolean> => {
    if (!editingContact) return false
    
    setModalLoading(true)
    clearError()
    
    try {
      const success = await updateContact(editingContact.id, name, phone)
      return success
    } finally {
      setModalLoading(false)
    }
  }

  // Manejar eliminación de contacto
  const handleDeleteContact = async (id: number) => {
    setDeletingContactId(id)
    
    try {
      await deleteContact(id)
    } finally {
      setDeletingContactId(null)
    }
  }

  // Manejar prueba de WhatsApp
  const handleTestWhatsApp = async (contact: Contact) => {
    setTestingContactId(contact.id)
    clearWhatsappError()
    
    try {
      const result = await sendTestMessage(contact.phone, contact.name)
      if (result?.success) {
        alert(`✅ Mensaje de prueba enviado a ${contact.name}!\nMessage ID: ${result.message_sid}`)
      } else {
        alert(`❌ Error enviando mensaje a ${contact.name}:\n${result?.error || 'Error desconocido'}`)
      }
    } catch (error) {
      alert(`❌ Error enviando mensaje: ${error}`)
    } finally {
      setTestingContactId(null)
    }
  }

  // Abrir modal para agregar
  const openAddModal = () => {
    setEditingContact(null)
    setIsModalOpen(true)
    clearError()
  }

  // Abrir modal para editar
  const openEditModal = (contact: Contact) => {
    setEditingContact(contact)
    setIsModalOpen(true)
    clearError()
  }

  // Cerrar modal
  const closeModal = () => {
    setIsModalOpen(false)
    setEditingContact(null)
    clearError()
  }

  // Formatear fecha
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header con estadísticas */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Contactos de Emergencia
                <Server className="h-4 w-4 text-blue-500" />
              </CardTitle>
              <CardDescription>
                Gestiona tus contactos para situaciones de emergencia
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">
                {loading ? '...' : contacts.length}
              </div>
              <div className="text-xs text-muted-foreground">
                contactos guardados
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Barra de búsqueda y agregar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Búsqueda */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar por nombre o teléfono..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* Botón agregar */}
            <Button 
              onClick={openAddModal}
              className="bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              <Plus className="h-4 w-4 mr-2" />
              Agregar Contacto
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error general */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-2"
              onClick={clearError}
            >
              Cerrar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Error de WhatsApp */}
      {whatsappError && (
        <Alert variant="destructive">
          <MessageSquare className="h-4 w-4" />
          <AlertDescription>
            <strong>Error WhatsApp:</strong> {whatsappError}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-2"
              onClick={clearWhatsappError}
            >
              Cerrar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Lista de contactos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span>
              {searchQuery ? `Resultados de búsqueda (${filteredContacts.length})` : 'Todos los contactos'}
            </span>
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Cargando contactos desde el servidor...</span>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="text-center py-8">
              {searchQuery ? (
                <div>
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No se encontraron contactos que coincidan con "{searchQuery}"</p>
                  <Button 
                    variant="outline" 
                    onClick={() => setSearchQuery("")}
                    className="mt-2"
                  >
                    Limpiar búsqueda
                  </Button>
                </div>
              ) : (
                <div>
                  <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 mb-4">No tienes contactos de emergencia guardados</p>
                  <Button onClick={openAddModal} className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Agregar tu primer contacto
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredContacts.map((contact) => (
                <div 
                  key={contact.id} 
                  className="border rounded-xl p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <User className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-lg">{contact.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            <span>{contact.phone}</span>
                          </div>
                        </div>
                      </div>
                      
                      {contact.created_at && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground ml-13">
                          <Clock className="h-3 w-3" />
                          <span>Agregado el {formatDate(contact.created_at)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Botón probar WhatsApp */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleTestWhatsApp(contact)}
                        disabled={testingContactId === contact.id || whatsappLoading || loading}
                        className="text-green-600 hover:text-green-700 hover:bg-green-50"
                      >
                        {testingContactId === contact.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <MessageSquare className="h-4 w-4" />
                        )}
                      </Button>

                      {/* Botón editar */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditModal(contact)}
                        disabled={deletingContactId === contact.id || loading}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      {/* Botón eliminar */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={deletingContactId === contact.id || loading}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            {deletingContactId === contact.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar contacto?</AlertDialogTitle>
                            <AlertDialogDescription>
                              ¿Estás seguro de que quieres eliminar a <strong>{contact.name}</strong>? 
                              Esta acción no se puede deshacer y se eliminará del servidor.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteContact(contact.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal para agregar/editar contacto */}
      <ContactModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={editingContact ? handleUpdateContact : handleCreateContact}
        contact={editingContact}
        loading={modalLoading}
        error={error}
      />
    </div>
  )
} 