#!/usr/bin/env node

/**
 * Script para verificar configuración de Supabase y mostrar URLs correctas
 * Ejecutar con: node check-supabase-config.js
 */

const fs = require('fs')
const path = require('path')

console.log('🔍 VERIFICACIÓN DE CONFIGURACIÓN SUPABASE')
console.log('=' * 60)

// Verificar si existe .env.local
const envLocal = path.join(__dirname, '.env.local')

if (!fs.existsSync(envLocal)) {
  console.log('❌ Archivo .env.local no encontrado')
  console.log('\n📝 PASOS PARA CREAR .env.local:')
  console.log('1. Copia el archivo de ejemplo:')
  console.log('   cp env.example .env.local')
  console.log('\n2. Edita .env.local con tus credenciales de Supabase')
  console.log('3. Ejecuta este script nuevamente')
  process.exit(1)
}

// Leer variables de entorno
const envContent = fs.readFileSync(envLocal, 'utf8')
const lines = envContent.split('\n')

let supabaseUrl = null
let supabaseKey = null

lines.forEach(line => {
  if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) {
    supabaseUrl = line.split('=')[1]
  }
  if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
    supabaseKey = line.split('=')[1]
  }
})

console.log('\n🔧 CONFIGURACIÓN ACTUAL:')
console.log(`Supabase URL: ${supabaseUrl || 'NO CONFIGURADA'}`)
console.log(`Supabase Key: ${supabaseKey ? 'CONFIGURADA' : 'NO CONFIGURADA'}`)

if (!supabaseUrl || supabaseUrl.includes('your_')) {
  console.log('\n❌ SUPABASE URL NO CONFIGURADA CORRECTAMENTE')
  console.log('\n📝 PASOS PARA OBTENER TU SUPABASE URL:')
  console.log('1. Ve a: https://app.supabase.com/')
  console.log('2. Selecciona tu proyecto')
  console.log('3. Ve a: Settings > API')
  console.log('4. Copia "Project URL"')
  console.log('5. Pégala en .env.local como NEXT_PUBLIC_SUPABASE_URL')
  process.exit(1)
}

// Extraer el ID del proyecto de la URL
const projectMatch = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)
if (!projectMatch) {
  console.log('\n❌ URL de Supabase inválida')
  console.log('Debe tener el formato: https://tu-proyecto.supabase.co')
  process.exit(1)
}

const projectId = projectMatch[1]

console.log('\n✅ CONFIGURACIÓN VÁLIDA DETECTADA')
console.log(`Proyecto ID: ${projectId}`)

// Mostrar URLs que necesitas configurar en Google Cloud Console
console.log('\n🔗 URLS PARA CONFIGURAR EN GOOGLE CLOUD CONSOLE:')
console.log('\n1. Authorized JavaScript origins:')
console.log('   - http://localhost:3000')
console.log('   - https://tu-dominio.com (si tienes uno)')

console.log('\n2. Authorized redirect URIs:')
console.log(`   - ${supabaseUrl}/auth/v1/callback`)

console.log('\n📋 PASOS PARA CORREGIR EL ERROR:')
console.log('\n1. Ve a Google Cloud Console:')
console.log('   https://console.cloud.google.com/')

console.log('\n2. Ve a: APIs & Services > Credentials')

console.log('\n3. Encuentra tu OAuth 2.0 Client ID y haz clic en editar')

console.log('\n4. En "Authorized redirect URIs", agrega EXACTAMENTE:')
console.log(`   ${supabaseUrl}/auth/v1/callback`)

console.log('\n5. Guarda los cambios')

console.log('\n6. Ve a Supabase Dashboard:')
console.log('   https://app.supabase.com/')

console.log('\n7. Ve a: Authentication > Providers > Google')

console.log('\n8. Verifica que el "Redirect URL" sea:')
console.log(`   ${supabaseUrl}/auth/v1/callback`)

console.log('\n⚠️  IMPORTANTE:')
console.log('- Las URLs deben coincidir EXACTAMENTE')
console.log('- No debe haber espacios ni caracteres extra')
console.log('- Puede tomar unos minutos en propagarse')

console.log('\n🧪 DESPUÉS DE CONFIGURAR:')
console.log('1. Espera 2-3 minutos')
console.log('2. Ejecuta: npm run dev')
console.log('3. Prueba el login en: http://localhost:3000')

console.log('\n🎉 ¡Tu configuración debería funcionar después de estos pasos!') 