# ============================================================
# VOYA CAFÉ - GUÍA DE PRODUCCIÓN COMPLETA
# ============================================================
# Guía paso a paso para desplegar VOYA Café en producción
# ============================================================

## 📋 TABLA DE CONTENIDOS

1. [Pre-requisitos](#1-pre-requisitos)
2. [Configuración del Entorno](#2-configuración-del-entorno)
3. [Build y Preparación](#3-build-y-preparación)
4. [Opciones de Deploy](#4-opciones-de-deploy)
5. [Post-Deploy](#5-post-deploy)
6. [Mantenimiento](#6-mantenimiento)
7. [Troubleshooting](#7-troubleshooting)

---

## 1. PRE-REQUISITOS

### 1.1 Herramientas Requeridas

```bash
# Node.js 18+ (verificar)
node --version  # Debe mostrar 18.x o superior

# npm o yarn
npm --version

# Git
git --version

# Docker (si usas contenedores)
docker --version
docker-compose --version
```

### 1.2 Cuentas Requeridas

- [ ] **Dominio** (.com, .cu, etc.)
- [ ] **Hosting** (Vercel, Render, Railway, DigitalOcean)
- [ ] **Base de datos** (Supabase, Railway, DigitalOcean)
- [ ] **Email** (Gmail con App Password o servicio SMTP)
- [ ] **SSL** (Let's Encrypt o proporcionado por el hosting)

---

## 2. CONFIGURACIÓN DEL ENTORNO

### 2.1 Clonar el Proyecto

```bash
git clone https://github.com/tu-usuario/voya-cafe.git
cd voya-cafe
```

### 2.2 Configurar Variables de Entorno

```bash
# Copiar template
cp backend/.env.production.example backend/.env

# Editar con tus valores
nano backend/.env
```

**Valores mínimos requeridos:**

```env
# Database - usar connection string con SSL
DATABASE_URL="postgresql://user:pass@host:5432/db?sslmode=require"

# JWT - generar con: openssl rand -base64 64
JWT_SECRET="tu-clave-segura-aqui-min-64-caracteres"
JWT_REFRESH_SECRET="otra-clave-segura-aqui"

# Encryption - generar con: openssl rand -hex 32
ENCRYPTION_KEY="tu-clave-de-32-caracteres-hex"

# Server
NODE_ENV=production
PORT=5000
FRONTEND_URL=https://tu-dominio.com
```

### 2.3 Generar Claves Seguras

```bash
# En Linux/Mac
openssl rand -base64 64  # Para JWT_SECRET
openssl rand -hex 32     # Para ENCRYPTION_KEY
```

### 2.4 Configurar EmailJS (Recuperación de Contraseña - GRATIS)

El sistema de recuperación de contraseña del admin usa **EmailJS** para enviar emails de forma automática.
**Plan gratuito: 200 emails/mes** — sin tarjeta de crédito, sin trial.

#### Paso 1: Crear cuenta

1. Ve a [emailjs.com](https://www.emailjs.com/) → Click en **"Sign Up Free"**
2. Ingresa tu email y crea una contraseña
3. Confirma tu email (revisá la bandeja de entrada)
4. ✅ Listo — ya tenés acceso al dashboard

#### Paso 2: Conectar tu email (Email Service)

1. En el dashboard, click en **"Email Services"** (panel izquierdo)
2. Click en **"Add New Service"**
3. Seleccioná **Gmail** o **Outlook** (el que tengas)
4. Click en **"Connect Gmail"** o **"Connect Outlook"**
5. Aceptá los permisos
6. **IMPORTANTE:** Si Gmail te pide "App Password" (porque tenés verificación en 2 pasos):
   - Ve a [myaccount.google.com/security](https://myaccount.google.com/security)
   - Busca "Contraseñas de aplicaciones" (App Passwords)
   - Generá una de 16 caracteres
   - Usá esa contraseña en EmailJS
7. Dale un nombre al service (ej: "VOYA Admin Email")
8. Click **"Create Service"**
9. Copiá el **Service ID** (se ve así: `service_xxxxxxx`)

#### Paso 3: Crear el Email Template

1. En el dashboard, click en **"Email Templates"** (panel izquierdo)
2. Click en **"Create New Template"**
3. Usá el editor visual o el editor de código (Toggle en la esquina superior derecha)
4. Pegá este contenido como **Subject**:
```
🔐 Restablecer contraseña - VOYA Café
```

5. Pegá este contenido en el cuerpo del email (HTML):

```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="color: #5a7a3a; font-size: 28px;">☕ VOYA Café</h1>
    <h2 style="color: #333;">Recuperación de contraseña</h2>
  </div>
  
  <p style="font-size: 16px; color: #555;">
    Hola <strong>{{admin_name}}</strong>,
  </p>
  
  <p style="font-size: 16px; color: #555;">
    Hemos recibido una solicitud para restablecer la contraseña de tu cuenta admin.
  </p>
  
  <div style="text-align: center; margin: 30px 0;">
    <a href="{{reset_link}}" style="background-color: #5a7a3a; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold;">
      🔑 Restablecer mi contraseña
    </a>
  </div>
  
  <p style="font-size: 14px; color: #888;">
    Este enlace expirará en <strong>1 hora</strong>.
  </p>
  
  <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
  
  <p style="font-size: 12px; color: #aaa;">
    Si no solicitaste este cambio, podés ignorar este mensaje. Tu cuenta sigue segura.
  </p>
  
  <p style="font-size: 12px; color: #aaa;">
    <strong>VOYA Café</strong> — Panel de Administración
  </p>
</div>
```

6. Las variables `{{reset_link}}`, `{{admin_email}}` y `{{admin_name}}` se insertan automáticamente cuando el backend envíe el email.
7. Click **"Save Template"**
8. Copiá el **Template ID** (se ve así: `template_xxxxxxx`)

#### Paso 4: Obtener tu Public Key

1. En el dashboard, click en **"Account"** (esquina superior derecha)
2. Buscá la sección **"API Keys"** o ve a **"Integration"** → **"API Key"**
3. Copiá el **Public Key** (se ve así: `xxxxxxxxxxxxx`)

#### Paso 5: Configurar en el backend

Agregá estas líneas al archivo `backend/.env`:

```env
# EmailJS Configuration (gratis - 200 emails/mes)
EMAILJS_PUBLIC_KEY=tu_public_key_aqui
EMAILJS_SERVICE_ID=service_xxxxxxxxxx
EMAILJS_TEMPLATE_ID=template_xxxxxxxxxx

# Frontend URL para generar los links de recuperación
FRONTEND_URL=http://localhost:5173

# Tiempo de expiración del token (en horas)
PASSWORD_RESET_TOKEN_EXPIRY=1
```

#### Cómo funciona

1. Admin hace click en "¿Olvidaste tu contraseña?" en la pantalla de login
2. Ingresa su email de administrador
3. El sistema le envía un email automático con un enlace
4. Admin hace click en el enlace → página para poner nueva contraseña
5. ✅ Listo, se loguea automático

**Si EmailJS no está configurado**, el sistema seguirá funcionando pero no enviará el email. El admin verá el mensaje "Si el email existe, recibirás un enlace" (sin revelar si el email existe o no).

#### Límites del plan gratuito

| Recurso | Límite |
|---------|--------|
| Emails/mes | 200 |
| Dominios | 2 |
| Templates | 10 |

Para VOYA Café (un solo admin): **más que suficiente**.

---

## 3. BUILD Y PREPARACIÓN

### 3.1 Backend

```bash
cd backend

# Instalar dependencias
npm ci

# Generar Prisma Client
npx prisma generate

# Sincronizar schema con BD
npx prisma db push

# Verificar conexión
node -e "require('./src/infrastructure/database').initializeDatabase().then(() => console.log('✅ DB OK')).catch(e => console.error(e))"
```

### 3.2 Frontend

```bash
cd frontend

# Instalar dependencias
npm ci

# Build producción
npm run build
```

**Verificar build:**
```bash
ls -la dist/
# Debe contener: index.html, assets/, manifest.json
```

---

## 4. OPCIONES DE DEPLOY

### OPCIÓN A: Vercel + Railway (RECOMENDADA)

#### Frontend → Vercel

1. Crear cuenta en [vercel.com](https://vercel.com)
2. Importar proyecto desde GitHub
3. Framework preset: Vite
4. Build command: `npm run build`
5. Output directory: `dist`
6. Variables de entorno: ninguna necesaria (usa proxy)

#### Backend → Railway

1. Crear cuenta en [railway.app](https://railway.app)
2. New Project → GitHub Repo
3. Agregar variables de entorno desde `.env`
4. Deploy automático

**Ventajas:** ✅ Gratis tier disponible, ✅ CDN全球, ✅ Auto-deploy

---

### OPCIÓN B: DigitalOcean (VPS Completo)

```bash
# 1. Crear Droplet (Ubuntu 22.04)

# 2. Conectar y ejecutar:
ssh root@tu-ip

# 3. Instalar Docker
curl -fsSL https://get.docker.com | sh
systemctl enable docker
systemctl start docker

# 4. Subir archivos
git clone tu-repo
cd voya-cafe

# 5. Configurar .env
cp backend/.env.production.example backend/.env
nano backend/.env

# 6. Deploy con Docker Compose
docker-compose -f docker-compose.production.yml up -d
```

**Comandos útiles:**
```bash
# Ver logs
docker-compose -f docker-compose.production.yml logs -f

# Reiniciar servicios
docker-compose -f docker-compose.production.yml restart

# Actualizar
git pull origin main
docker-compose -f docker-compose.production.yml up -d --build
```

---

### OPCIÓN C: Render + Supabase (100% Cloud)

#### Backend → Render
1. [render.com](https://render.com) → New Web Service
2. Connect GitHub repo
3. Build command: `npm run start`
4. Environment variables desde `.env`

#### Database → Supabase
1. [supabase.com](https://supabase.com) → New Project
2. Obtener connection string
3. Ejecutar migrations

---

## 5. POST-DEPLOY

### 5.1 Verificaciones Inmediatas

```bash
# Health check
curl https://tu-dominio.com/api/health

# Debe responder: {"status":"OK", ...}
```

### 5.2 Funcionalidades a Testear

| Función | Test |
|---------|------|
| Menú | Visitar /menu y verificar items |
| Carrito | Agregar items y checkout |
| Reservas | Hacer una reserva de prueba |
| Pedido | Completar un pedido |
| Reseñas | Enviar una reseña |
| Admin | Login y dashboard |

### 5.3 Verificar Seguridad

```bash
# Probar que no hay errores de CORS
curl -H "Origin: https://malicious.com" https://tu-dominio.com/api/menu
# Debe ser denegado o ignorado

# Verificar headers de seguridad
curl -I https://tu-dominio.com
# Debe incluir: X-Frame-Options, X-Content-Type-Options, etc.
```

---

## 6. MANTENIMIENTO

### 6.1 Backups

```bash
# PostgreSQL backup (agregar a crontab)
0 2 * * * pg_dump -U voya_admin voya_cafe_db > /backups/backup-$(date +\%Y\%m\%d).sql
```

### 6.2 Actualizaciones

```bash
# Backend
cd backend
npm ci
npx prisma generate
npx prisma db push

# Frontend
cd frontend
npm ci
npm run build

# Deploy nuevo código
docker-compose up -d --build  # o tu método de deploy
```

### 6.3 Monitoreo

- **Errores**: Revisar logs frecuentemente
- **Rendimiento**: Monitorizar response times
- **Recursos**: CPU, Memory, Disk usage
- **Uso**: Trafico diario/semanal

---

## 7. TROUBLESHOOTING

### Problemas Comunes

| Error | Solución |
|-------|----------|
| `Connection refused` | Verificar que el servicio está corriendo |
| `CORS error` | Verificar FRONTEND_URL en backend |
| `Database connection failed` | Verificar DATABASE_URL con SSL |
| `JWT invalid` | Regenerar JWT_SECRET |
| `EADDRINUSE` | Cambiar puerto o matar proceso |
| `Module not found` | Ejecutar `npm ci` de nuevo |

### Comandos de Debug

```bash
# Ver procesos Node
ps aux | grep node

# Ver puertos en uso
netstat -tulpn | grep 5000

# Ver logs en tiempo real
docker logs voya-cafe-backend -f

# Test de base de datos
cd backend && node -e "require('./src/infrastructure/database').prisma.\$queryRaw\`SELECT 1\`"
```

---

## 📞 SOPORTE

Si tienes problemas:

1. Revisa los logs: `docker-compose logs -f`
2. Verifica las variables de entorno
3. Consulta este documento
4. Revisa la checklist de pre-despliegue

---

## ✅ CHECKLIST FINAL

Antes de dar por terminado:

- [ ] Todas las funcionalidades probadas
- [ ] HTTPS funcionando (candado verde)
- [ ] Backup automatizado configurado
- [ ] Logs monitoreados
- [ ] Documentación actualizada

---

*Guía generada para VOYA Café - Sistema de Gestión de Cafetería*

**Versión:** 1.0  
**Última actualización:** 2026