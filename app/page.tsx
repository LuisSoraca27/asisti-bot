"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Menu as MenuIcon } from "lucide-react"
import { ChatInterface } from "@/components/ChatInterface"
import { LoginScreen } from "@/components/auth/LoginScreen"
import { LocationPrompt } from "@/components/modals/LocationPrompt"
import { AppHeader } from "@/components/layout/AppHeader"
import { DashboardTab } from "@/components/tabs/DashboardTab"
import { MapTab } from "@/components/tabs/MapTab"
import { ContactsTab } from "@/components/tabs/ContactsTab"
import { EmergencyTab } from "@/components/tabs/EmergencyTab"
import { useAuth } from "@/hooks/useAuth"
import { useAppState } from "@/hooks/useAppState"
import { TabType } from "@/types"

export default function AsistiBotApp() {
  const {
    isAuthenticated,
    showLocationPrompt,
    user,
    loading,
    handleGoogleLogin,
    handleLocationRequest,
    handleLocationDeny,
    handleLogout,
  } = useAuth()

  const {
    activeTab,
    isEmergencyActive,
    contacts,
    nearbyServices,
    recentEmergencies,
    setActiveTab,
    setIsEmergencyActive,
    handleAddContact,
    handleRemoveContact,
  } = useAppState()

  const handleTabChange = (value: string) => {
    setActiveTab(value as TabType)
  }

  const tabsConfig = [
    { value: "dashboard", label: "Dashboard", className: "" },
    { value: "emergency", label: "🚨 Emergencias", className: "text-red-600 font-semibold" },
    { value: "chat", label: "Chat IA", className: "" },
    { value: "map", label: "Mapa", className: "" },
    { value: "contacts", label: "Contactos", className: "" },
  ]

  // Mostrar loading mientras se verifica la autenticación
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <h2 className="text-xl font-semibold">Cargando AsistiBot...</h2>
          <p className="text-muted-foreground">
            Verificando tu sesión
          </p>
        </div>
      </div>
    )
  }

  // Si no está autenticado, mostrar pantalla de login
  if (!isAuthenticated) {
    return (
      <LoginScreen 
        onGoogleLogin={handleGoogleLogin} 
        loading={loading}
      />
    )
  }

  // Si está autenticado, mostrar la app principal
  return (
    <div className="min-h-screen bg-background">
      {/* Location Prompt Modal */}
      <LocationPrompt
        isVisible={showLocationPrompt}
        onAllow={handleLocationRequest}
        onDeny={handleLocationDeny}
      />

      {/* App Header */}
      <AppHeader 
        onLogout={handleLogout}
        user={user}
      />

      {/* Main App Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          {/* Mobile Navigation Dropdown */}
          <div className="sm:hidden mb-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full flex items-center justify-center py-3">
                  <MenuIcon className="h-5 w-5 mr-2" />
                  <span className="font-medium">
                    {tabsConfig.find(tab => tab.value === activeTab)?.label || "Menú"}
                  </span>
                  </Button>
                </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[calc(100vw-2rem)]"> {/* Ajustar ancho al contenedor */}
                {tabsConfig.map(tab => (
                  <DropdownMenuItem
                    key={tab.value}
                    onClick={() => handleTabChange(tab.value)}
                    className={`py-2.5 ${tab.className} ${activeTab === tab.value ? 'bg-accent' : ''}`}
                  >
                    {tab.label}
                  </DropdownMenuItem>
                ))}
                </DropdownMenuContent>
              </DropdownMenu>
          </div>

          {/* Desktop Navigation Tabs */}
          <TabsList className="hidden sm:grid sm:w-full sm:grid-cols-5 mb-6">
            {tabsConfig.map(tab => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={`px-2 py-2 sm:px-3 sm:py-2.5 ${tab.className}`}
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <DashboardTab
              onEmergencyActivate={() => setIsEmergencyActive(true)}
              onTabChange={setActiveTab}
            />
          </TabsContent>

          {/* Emergency Tab */}
          <TabsContent value="emergency">
            <EmergencyTab />
          </TabsContent>

          {/* Chat Tab */}
          <TabsContent value="chat">
            <ChatInterface />
          </TabsContent>

          {/* Map Tab */}
          <TabsContent value="map">
            <MapTab nearbyServices={nearbyServices} />
          </TabsContent>

          {/* Contacts Tab */}
          <TabsContent value="contacts">
            <ContactsTab
              contacts={contacts}
              onAddContact={handleAddContact}
              onRemoveContact={handleRemoveContact}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
