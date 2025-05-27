import { useState } from "react"
import { ChatMessage, Contact, Emergency, TabType } from "@/types"
import { Hospital, Wrench, Fuel, Heart } from "lucide-react"

export const useAppState = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [activeTab, setActiveTab] = useState<TabType>("dashboard")
  const [isEmergencyActive, setIsEmergencyActive] = useState(false)
  const [showLocationPrompt, setShowLocationPrompt] = useState(false)
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      type: "bot",
      message: "¡Hola! Soy AsistiBot. ¿En qué puedo ayudarte hoy?",
      time: "10:30",
    },
    {
      id: 2,
      type: "user",
      message: "Mi coche no arranca y estoy en una carretera",
      time: "10:32",
    },
    {
      id: 3,
      type: "bot",
      message: "Entiendo tu situación. He detectado tu ubicación. ¿Puedes escuchar algún ruido cuando intentas arrancar?",
      time: "10:32",
    },
  ])

  const [contacts, setContacts] = useState<Contact[]>([
    { id: 1, name: "Juan Pérez", email: "juan@email.com", phone: "+34 123 456 789" },
  ])

  const nearbyServices = [
    { type: "Hospital", name: "Hospital General", distance: "2.3 km", icon: Hospital, status: "Abierto" },
    { type: "Taller", name: "AutoService Plus", distance: "1.8 km", icon: Wrench, status: "Abierto" },
    { type: "Gasolinera", name: "Repsol", distance: "0.9 km", icon: Fuel, status: "24h" },
    { type: "Farmacia", name: "Farmacia Central", distance: "1.2 km", icon: Heart, status: "Cerrado" },
  ]

  const recentEmergencies: Emergency[] = [
    {
      id: 1,
      type: "Avería mecánica",
      date: "2024-01-15",
      time: "14:30",
      status: "Resuelto",
      location: "A-4, km 23",
      duration: "45 min",
    },
    {
      id: 2,
      type: "Emergencia médica",
      date: "2024-01-10",
      time: "09:15",
      status: "Resuelto",
      location: "Centro Madrid",
      duration: "12 min",
    },
  ]

  const handleAddContact = () => {
    const newContact: Contact = { 
      id: contacts.length + 1, 
      name: "Nuevo Contacto", 
      email: "nuevo@email.com", 
      phone: "+34 987 654 321" 
    }
    setContacts([...contacts, newContact])
  }

  const handleRemoveContact = (id: number) => {
    setContacts(contacts.filter(contact => contact.id !== id))
  }

  return {
    // State
    isAuthenticated,
    activeTab,
    isEmergencyActive,
    showLocationPrompt,
    chatMessages,
    contacts,
    nearbyServices,
    recentEmergencies,
    
    // Setters
    setIsAuthenticated,
    setActiveTab,
    setIsEmergencyActive,
    setShowLocationPrompt,
    setChatMessages,
    
    // Actions
    handleAddContact,
    handleRemoveContact,
  }
} 