/**
 * ============================================================
 * VOYA CAFÉ - Production Build & Deploy Script
 * ============================================================
 * Uso: node scripts/deploy.js
 * ============================================================
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(msg, color = 'reset') {
  console.log(`${colors[color]}${msg}${colors.reset}`);
}

function step(num, msg) {
  log(`\n${'═'.repeat(60)}`, 'blue');
  log(`Paso ${num}: ${msg}`, 'cyan');
  log('═'.repeat(60), 'blue');
}

function run(cmd, desc) {
  log(`▶ ${desc}...`, 'yellow');
  try {
    execSync(cmd, { stdio: 'inherit', cwd: process.cwd() });
    log(`✅ ${desc} completado`, 'green');
    return true;
  } catch (error) {
    log(`❌ Error en ${desc}`, 'red');
    return false;
  }
}

function checkEnv() {
  log('\n📋 Verificando variables de entorno...', 'cyan');
  
  const required = [
    'DATABASE_URL',
    'JWT_SECRET',
    'ENCRYPTION_KEY',
    'NODE_ENV'
  ];
  
  const missing = required.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    log(`❌ Faltan variables: ${missing.join(', ')}`, 'red');
    log('   Copia .env.production.example a .env y completa los valores', 'yellow');
    return false;
  }
  
  log('✅ Variables de entorno configuradas', 'green');
  return true;
}

function buildFrontend() {
  step(1, 'BUILD FRONTEND');
  
  const frontendDir = path.join(__dirname, '..', 'frontend');
  
  // Install dependencies
  if (!run('npm ci --prefix frontend', 'Instalando dependencias frontend')) return false;
  
  // Build
  if (!run('npm run build --prefix frontend', 'Buildeando aplicación')) return false;
  
  log('✅ Frontend buildeado', 'green');
  return true;
}

function buildBackend() {
  step(2, 'BUILD BACKEND');
  
  // Install dependencies
  if (!run('npm ci', 'Instalando dependencias backend')) return false;
  
  // Generate Prisma Client
  if (!run('npx prisma generate', 'Generando Prisma Client')) return false;
  
  // Push schema to DB
  if (!run('npx prisma db push', 'Sincronizando schema con BD')) return false;
  
  log('✅ Backend buildeado', 'green');
  return true;
}

function verifyBuild() {
  step(3, 'VERIFICAR BUILD');
  
  const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
  
  if (!fs.existsSync(frontendDist)) {
    log('❌ Build de frontend no encontrado', 'red');
    return false;
  }
  
  log(`✅ Build verificado en: ${frontendDist}`, 'green');
  return true;
}

function main() {
  log('\n🚀 VOYA CAFÉ - Production Deploy', 'cyan');
  log('============================================================', 'blue');
  
  try {
    // Verificar que no estamos en desarrollo
    if (process.env.NODE_ENV !== 'production') {
      log('\n⚠️  NODE_ENV no está configurado como production', 'yellow');
      log('   Estableciendo NODE_ENV=production', 'yellow');
      process.env.NODE_ENV = 'production';
    }
    
    // Verificar env
    if (!checkEnv()) {
      process.exit(1);
    }
    
    // Build
    if (!buildFrontend()) process.exit(1);
    if (!buildBackend()) process.exit(1);
    if (!verifyBuild()) process.exit(1);
    
    // Success
    log('\n' + '═'.repeat(60), 'green');
    log('🎉 BUILD COMPLETADO EXITOSAMENTE', 'green');
    log('═'.repeat(60), 'green');
    log('\n📋 Próximos pasos:', 'cyan');
    log('   1. Deploy frontend a hosting (Vercel/Netlify/Render)', 'reset');
    log('   2. Deploy backend a servidor (Railway/Render/DigitalOcean)', 'reset');
    log('   3. Configurar SSL/HTTPS', 'reset');
    log('   4. Verificar funcionamiento en producción', 'reset');
    
  } catch (error) {
    log(`\n❌ Error durante build: ${error.message}`, 'red');
    process.exit(1);
  }
}

main();