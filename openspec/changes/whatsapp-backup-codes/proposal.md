# Proposal: whatsapp-backup-codes

## Intent

Replace EmailJS-based password reset (unreliable in Cuba) with WhatsApp-based backup codes. Admin clicks "Olvidé mi contraseña" → opens WhatsApp with pre-filled message → contacts restaurant owner → gets 6-digit code → resets password.

**Problem**: Email delivery is unreliable in Cuba. EmailJS requires internet and external services. WhatsApp-based approach is simpler and more resilient.

## Scope

### In Scope
- Add `backup_code` (nullable String, hashed) and `backup_code_expires` (nullable DateTime) to AdminUser model
- Remove `PasswordResetToken` model from Prisma schema
- Remove `@emailjs/browser` from backend/package.json
- Remove `sendPasswordResetEmail` from backend/src/utils/email.js
- Remove EMAILJS_* env vars from backend/.env, .env.example, .env.production.example
- Remove EmailJS section from PRODUCTION.md
- Remove PasswordResetTokenRepository.js
- Update routes: replace `/auth/forgot-password` and `/auth/reset-password` with `POST /auth/reset-with-backup-code { email, backupCode, newPassword }`
- Update ForgotPasswordModal: open WhatsApp with pre-filled message
- Update ResetPassword: accepts email + 6-digit backup code + new password (no UUID token)
- Add backup code generation/validation in AuthService

### Out of Scope
- Manual backup code generation UI
- Backup code management dashboard
- Email fallback
- Multi-admin support beyond current scope

## Approach

**Backend**:
1. Prisma schema: remove PasswordResetToken model, add backup_code + backup_code_expires to AdminUser
2. AuthService: generateBackupCode(email), validateBackupCode(email, code), resetWithBackupCode(email, code, newPassword)
3. New route: POST /auth/reset-with-backup-code
4. Remove EmailJS from email.js, delete PasswordResetTokenRepository.js
5. Remove EMAILJS_* from .env* files

**Frontend**:
1. ForgotPasswordModal: input email → "Contactar por WhatsApp" button → opens wa.me link with pre-filled message
2. ResetPassword: form with email + 6-digit code + new password
3. Update route from /reset-password/:token to /reset-password

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| backend/prisma/schema.prisma | Modified | Remove PasswordResetToken, add AdminUser backup fields |
| backend/package.json | Modified | Remove @emailjs/browser |
| backend/src/utils/email.js | Modified | Remove sendPasswordResetEmail |
| backend/src/infrastructure/repositories/PasswordResetTokenRepository.js | Removed | Delete file |
| backend/src/presentation/routes/index.js | Modified | Replace auth routes |
| backend/src/application/services/index.js | Modified | Add backup code methods |
| backend/.env, .env.example, .env.production.example | Modified | Remove EMAILJS_* vars |
| frontend/src/components/admin/ForgotPasswordModal.jsx | Modified | WhatsApp flow |
| frontend/src/pages/admin/ResetPassword.jsx | Modified | Backup code form |
| frontend/src/App.jsx | Modified | Update routes |
| PRODUCTION.md | Modified | Remove EmailJS section |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| WhatsApp number not configured | Low | Fallback default or show instructions |
| Wrong code format input | Low | Validate 6-digit numeric in frontend |
| Race condition on code reuse | Low | Atomic hash+timestamp validation |
| Migration data loss | Low | Test on staging first, backup DB |

## Rollback Plan

1. Backup database before migration
2. Revert Prisma schema (restore PasswordResetToken, remove AdminUser fields)
3. Restore email.js with sendPasswordResetEmail, restore routes, reinstall @emailjs/browser
4. Restore EMAILJS_* env vars
5. Revert ForgotPasswordModal and ResetPassword to previous versions
6. Restore PRODUCTION.md EmailJS section

## Dependencies

- None external — WhatsApp already configured (WHATSAPP_PHONE env var)

## Success Criteria

- [ ] Admin clicks "Olvidé mi contraseña?" → WhatsApp opens with pre-filled message
- [ ] Admin receives 6-digit code via WhatsApp → can reset password
- [ ] Backup codes expire after 24 hours
- [ ] Backup codes are single-use
- [ ] EmailJS code completely removed
- [ ] PasswordResetToken table removed
- [ ] PRODUCTION.md updated without EmailJS references
- [ ] Existing login flow unchanged