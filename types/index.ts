export interface ChatMessage {
  id: number
  type: "bot" | "user"
  message: string
  time: string
}

export interface Contact {
  id: number
  name: string
  phone: string
  created_at?: string
}

export interface NearbyService {
  type: string
  name: string
  distance: string
  icon: any
  status: string
}

export interface Emergency {
  id: number
  type: string
  date: string
  time: string
  status: string
  location: string
  duration: string
}

export interface User {
  name: string
  email: string
  avatar?: string
}

export type TabType = "dashboard" | "emergency" | "chat" | "map" | "history" | "contacts"

// Google Maps Types
export interface Location {
  lat: number
  lng: number
}

export interface PlaceResult {
  place_id: string
  name: string
  vicinity: string
  types: string[]
  geometry: {
    location: Location
  }
  rating?: number
  opening_hours?: {
    open_now: boolean
  }
  photos?: any[]
  distance?: number
  formatted_distance?: string
}

export interface EmergencyPlace {
  id: string
  name: string
  type: string
  address: string
  distance: number
  formatted_distance: string
  rating?: number
  isOpen?: boolean
  phone?: string
  website?: string
  location: Location
  icon: string
  label: string
}

export type PlaceType = 'hospital' | 'pharmacy' | 'police' | 'fire_station' | 'gas_station' | 'car_repair' | 'veterinary_care' 