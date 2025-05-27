#!/usr/bin/env node

/**
 * Script de prueba para verificar la configuración de autenticación
 * Ejecutar con: node test-auth.js
 */

const fs = require('fs')
const path = require('path')

console.log('🧪 VERIFICACIÓN DE CONFIGURACIÓN DE AUTENTICACIÓN')
console.log('=' * 60)

// Verificar archivos necesarios
const requiredFiles = [
  'lib/supabase.ts',
  'lib/auth-context.tsx',
  'hooks/useAuth.ts',
  'components/auth/LoginScreen.tsx',
  'components/layout/AppHeader.tsx',
  'app/auth/callback/page.tsx',
  'app/page.tsx'
]

console.log('\n📁 Verificando archivos necesarios...')
let allFilesExist = true

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file)
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`)
  } else {
    console.log(`❌ ${file} - FALTA`)
    allFilesExist = false
  }
})

// Verificar variables de entorno
console.log('\n🔧 Verificando configuración de variables de entorno...')

const envExample = path.join(__dirname, 'env.example')
const envLocal = path.join(__dirname, '.env.local')

if (fs.existsSync(envExample)) {
  console.log('✅ env.example existe')
} else {
  console.log('❌ env.example no existe')
  allFilesExist = false
}

if (fs.existsSync(envLocal)) {
  console.log('✅ .env.local existe')
  
  // Leer y verificar variables
  const envContent = fs.readFileSync(envLocal, 'utf8')
  const requiredVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY'
  ]
  
  console.log('\n🔍 Verificando variables requeridas...')
  requiredVars.forEach(varName => {
    if (envContent.includes(varName) && !envContent.includes(`${varName}=your_`)) {
      console.log(`✅ ${varName} configurada`)
    } else {
      console.log(`⚠️ ${varName} no configurada o usando valor de ejemplo`)
    }
  })
} else {
  console.log('⚠️ .env.local no existe - crea uno desde env.example')
}

// Verificar package.json
console.log('\n📦 Verificando dependencias...')
const packageJson = path.join(__dirname, 'package.json')

if (fs.existsSync(packageJson)) {
  const pkg = JSON.parse(fs.readFileSync(packageJson, 'utf8'))
  const requiredDeps = [
    '@supabase/supabase-js',
    '@supabase/ssr',
    '@supabase/auth-helpers-nextjs',
    '@supabase/auth-helpers-react'
  ]
  
  requiredDeps.forEach(dep => {
    if (pkg.dependencies && pkg.dependencies[dep]) {
      console.log(`✅ ${dep} v${pkg.dependencies[dep]}`)
    } else {
      console.log(`❌ ${dep} no instalada`)
      allFilesExist = false
    }
  })
} else {
  console.log('❌ package.json no encontrado')
  allFilesExist = false
}

// Resumen final
console.log('\n' + '=' * 60)
console.log('📊 RESUMEN DE VERIFICACIÓN')

if (allFilesExist) {
  console.log('✅ Todos los archivos necesarios están presentes')
  console.log('✅ Dependencias de Supabase instaladas')
  console.log('\n🎉 ¡Configuración de autenticación lista!')
  console.log('\n📝 Próximos pasos:')
  console.log('1. Configurar Google OAuth en Google Cloud Console')
  console.log('2. Configurar Google provider en Supabase')
  console.log('3. Completar variables en .env.local')
  console.log('4. Ejecutar: npm run dev')
  console.log('5. Probar autenticación en http://localhost:3000')
} else {
  console.log('❌ Faltan algunos archivos o configuraciones')
  console.log('🔧 Revisa los elementos marcados con ❌')
}

console.log('\n📚 Documentación completa en: GOOGLE_AUTH_SETUP.md')
console.log('🔐 ¡AsistiBot con autenticación Google está casi listo!') 