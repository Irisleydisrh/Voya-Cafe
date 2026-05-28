# ============================================================
# VOYA CAFÉ - CHECKLIST PRE-DESPLIEGUE
# ============================================================
# Ejecuta este checklist ANTES de hacer deploy a producción
# ============================================================

## 🔧 1. CONFIGURACIÓN DEL BACKEND

- [ ] **Variables de entorno**
  - [ ] Copiar `.env.production.example` a `.env`
  - [ ] Completar `DATABASE_URL` (con SSL)
  - [ ] Generar JWT_SECRET (64+ caracteres)
  - [ ] Generar JWT_REFRESH_SECRET (64+ caracteres)
  - [ ] Generar ENCRYPTION_KEY (32 caracteres hex)
  - [ ] Configurar SMTP (Gmail App Password)
  - [ ] Establecer `NODE_ENV=production`

- [ ] **Base de datos**
  - [ ] Verificar conexión a PostgreSQL
  - [ ] Ejecutar `npx prisma db push`
  - [ ] Verificar que todas las tablas existen
  - [ ] Crear usuario admin inicial

- [ ] **Prisma**
  - [ ] Ejecutar `npx prisma generate`
  - [ ] Verificar que el schema está sincronizado

## 🎨 2. BUILD DEL FRONTEND

- [ ] **Build producción**
  - [ ] Ejecutar `npm run build` en /frontend
  - [ ] Verificar que se genera /dist
  - [ ] Verificar que manifest.json está incluido
  - [ ] Verificar que service-worker.js está generado

- [ ] **PWA**
  - [ ] Verificar iconos en /public (192x192, 512x512)
  - [ ] Verificar manifest.json tiene los datos correctos
  - [ ] Probar en Chrome DevTools → Application → PWA

- [ ] **Testing local**
  - [ ] Probar flujo completo de reservas
  - [ ] Probar flujo completo de pedidos
  - [ ] Probar envío de reseñas
  - [ ] Probar login de admin
  - [ ] Probar dashboard del admin

## 🛡️ 3. SEGURIDAD

- [ ] **Backend**
  - [ ] Helmet configurado y activo
  - [ ] CORS solo permite Frontend de producción
  - [ ] Rate limiting activo
  - [ ] JWT con claves seguras
  - [ ] Passwords hasheados con bcrypt

- [ ] **Frontend**
  - [ ] Protected routes funcionando
  - [ ] No hay token en localStorage (solo memoria)
  - [ ] XSS protection de React activa

- [ ] **Base de datos**
  - [ ] Datos sensibles encriptados (AES-256)
  - [ ] Usuario DB tiene permisos limitados
  - [ ] SSL requerido para conexión

## ☁️ 4. INFRAESTRUCTURA

- [ ] **Opciones de Hosting**
  - [ ] **Opción A**: Vercel (Frontend) + Render (Backend) + Supabase (DB)
  - [ ] **Opción B**: DigitalOcean Droplet con Docker
  - [ ] **Opción C**: Railway (todo en uno)

- [ ] **Dominio**
  - [ ] Dominio registrado
  - [ ] DNS configurado
  - [ ] SSL/HTTPS activo (Let's Encrypt opaid)

- [ ] **Backend**
  - [ ] Servidor desplegado
  - [ ] Puerto 5000 accesible
  - [ ] Health check funcionando (`/api/health`)

- [ ] **Frontend**
  - [ ] Hosting configurado
  - [ ] Build deployado
  - [ ] Dominio pointing correcto

## 📋 5. VERIFICACIÓN POST-DEPLOY

- [ ] **Funcionalidades**
  - [ ] Menú carga correctamente
  - [ ] Reservaciones se guardan en BD
  - [ ] Pedidos se guardan en BD
  - [ ] Reseñas se guardan y approval funciona
  - [ ] Admin login funciona
  - [ ] Dashboard muestra datos reales

- [ ] **Seguridad**
  - [ ] HTTPS funciona (candado verde)
  - [ ] Headers de seguridad activos
  - [ ] Rate limiting funcionando
  - [ ] No hay errores de CORS

- [ ] **PWA**
  - [ ] Se puede instalar en móvil
  - [ ] Funciona offline (parcialmente)

## 📝 6. DOCUMENTACIÓN

- [ ] [ ] README.md actualizado
- [ ] [ ] .env.example con todas las variables
- [ ] [ ] Este checklist completado
- [ ] [ ] Credenciales en lugar seguro

## 🚀 7. GO LIVE

- [ ] **Comunicación**
  - [ ] Avisar a clientes del nuevo sistema
  - [ ] Compartir link de la tienda

- [ ] **Monitoreo**
  - [ ] Configurar alertas de errores
  - [ ] Verificar logs regularmente
  - [ ] Monitorizar rendimiento

---

## ✅ FIRMA DE APROBACIÓN

```
Desarrollador: _______________________
Fecha: _______________________
Hora: _______________________
```

---

## 📌 NOTAS IMPORTANTES

1. **NUNCA** commiteas archivos con contraseñas reales
2. **Siempre** usa HTTPS en producción
3. **Mantén** actualizado Node.js y dependencias
4. **Respaldar** la base de datos regularmente
5. **Monitorear** el uso de recursos del servidor

---

*Documento generado automáticamente para VOYA Café*