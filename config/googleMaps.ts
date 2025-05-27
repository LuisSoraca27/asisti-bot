export const GOOGLE_MAPS_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  libraries: ['places', 'geometry'] as const,
  version: 'weekly',
  region: 'CO', // Colombia
  language: 'es', // Español
}

export const BOGOTA_CENTER = {
  lat: 4.7110,
  lng: -74.0721
}

// Fallback para Colombia si no se puede obtener ubicación específica
export const COLOMBIA_CENTER = {
  lat: 4.5709,
  lng: -74.2973
}

export const EMERGENCY_PLACE_TYPES = {
  hospital: 'hospital',
  pharmacy: 'pharmacy',
  police: 'police',
  fire_station: 'fire_station',
  gas_station: 'gas_station',
  car_repair: 'car_repair',
  veterinary_care: 'veterinary_care',
} as const

export const PLACE_TYPE_LABELS = {
  hospital: 'Hospital',
  pharmacy: 'Farmacia',
  police: 'Policía',
  fire_station: 'Bomberos',
  gas_station: 'Gasolinera',
  car_repair: 'Taller',
  veterinary_care: 'Veterinario',
} as const

export const PLACE_TYPE_ICONS = {
  hospital: '🏥',
  pharmacy: '💊',
  police: '👮',
  fire_station: '🚒',
  gas_station: '⛽',
  car_repair: '🔧',
  veterinary_care: '🐕',
} as const 