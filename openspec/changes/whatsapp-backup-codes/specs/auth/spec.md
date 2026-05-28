# Delta for auth

## REMOVED Requirements

### Requirement: sendPasswordResetEmail (email.js)

The system MUST NOT include any password reset email functionality using EmailJS. The function `sendPasswordResetEmail` SHALL be removed from `backend/src/utils/email.js`.

#### Scenario: EmailJS dependencies removed

- GIVEN backend is running without EmailJS configuration
- WHEN any code attempts to import or use @emailjs/browser
- THEN the system SHOULD gracefully fail without breaking the app

## ADDED Requirements

### Requirement: Backup Code Storage

The system MUST store backup codes as hashed values in the AdminUser model. The system SHALL add two new nullable fields to AdminUser:
- `backup_code`: String (hashed, 6-digit code)
- `backup_code_expires`: DateTime (expiration timestamp)

#### Scenario: New admin user created without backup code

- GIVEN a new AdminUser is created in the system
- WHEN the user is created
- THEN `backup_code` is NULL and `backup_code_expires` is NULL

#### Scenario: Existing admin has no backup code

- GIVEN an existing AdminUser without backup code
- WHEN a backup code is generated
- THEN both `backup_code` (hashed) and `backup_code_expires` are populated

### Requirement: Backup Code Generation

The system SHALL generate a 6-digit numeric backup code (100000-999999) for any valid admin email. The code MUST be generated in the AuthService and hashed with bcrypt before storage.

#### Scenario: Generate backup code for valid admin

- GIVEN a valid admin email exists in the system
- WHEN `generateBackupCode(email)` is called
- THEN a new 6-digit backup code is generated and stored (hashed)
- AND `backup_code_expires` is set to 24 hours from current time

#### Scenario: Generate backup code when one already exists

- GIVEN an admin already has an active (non-expired) backup code
- WHEN `generateBackupCode(email)` is called
- THEN the existing code is replaced with a new one
- AND the new code expires 24 hours from now

### Requirement: Backup Code Validation

The system SHALL validate backup codes against the stored bcrypt hash. Codes MUST be validated atomically to prevent race conditions.

#### Scenario: Valid backup code provided

- GIVEN an admin has a valid (non-expired) backup code stored
- WHEN `validateBackupCode(email, code)` is called with correct code
- THEN the function returns true (success)

#### Scenario: Invalid backup code provided

- GIVEN an admin has a backup code stored
- WHEN `validateBackupCode(email, code)` is called with incorrect code
- THEN the function returns false (failure)

#### Scenario: Expired backup code

- GIVEN an admin has a backup code that has passed its expiration time
- WHEN `validateBackupCode(email, code)` is called
- THEN the function returns false
- AND the stored backup_code and backup_code_expires are cleared

### Requirement: Single-Use Backup Code

Backup codes MUST be single-use. Once successfully used to reset a password, the code SHALL be invalidated (cleared from database).

#### Scenario: Backup code used for password reset

- GIVEN an admin provides valid backup code and new password
- WHEN `resetWithBackupCode(email, code, newPassword)` succeeds
- THEN `backup_code` is set to NULL in database
- AND `backup_code_expires` is set to NULL

### Requirement: Backup Code Expiry

Backup codes MUST expire after 24 hours from generation. After expiry, they MUST NOT be usable for password reset.

#### Scenario: Expired code cannot reset password

- GIVEN a backup code was generated more than 24 hours ago
- WHEN attempting to reset password with that code
- THEN the system returns error "Código de respaldo expirado"
- AND the expired code is cleared

## MODIFIED Requirements

### Requirement: POST /auth/forgot-password (REPLACED)

The previous behavior where sending a valid admin email triggers EmailJS/SMTP password reset link sent to admin's email is REPLACED. The system SHALL now only validate email existence and provide WhatsApp contact instructions.

(Previously: Sent password reset email with UUID token link to admin)

#### Scenario: Valid admin requests password reset

- GIVEN a valid admin email is submitted to `/auth/forgot-password`
- WHEN the email exists in the system
- THEN the response indicates success
- AND includes WhatsApp contact information for backup code retrieval

#### Scenario: Invalid email submitted

- GIVEN a non-existent email is submitted to `/auth/forgot-password`
- WHEN the email does not exist
- THEN the response returns same success (to prevent email enumeration)
- AND no backup code is generated

### Requirement: POST /auth/reset-password (REPLACED)

The previous behavior using UUID token is REPLACED. The system SHALL now accept email + backup code + new password.

(Previously: Accepted UUID token from email link)

#### Scenario: Reset password with valid backup code

- GIVEN email, 6-digit backup code, and new password are submitted
- WHEN the code is valid and not expired
- THEN the password is updated
- AND the backup code is cleared (single-use)
- AND user receives JWT token for immediate login

#### Scenario: Invalid backup code on reset

- GIVEN invalid backup code is submitted
- WHEN the code doesn't match stored hash
- THEN error "Código de respaldo inválido" is returned

#### Scenario: Expired backup code on reset

- GIVEN expired backup code is submitted
- WHEN the code has passed its 24-hour expiry
- THEN error "Código de respaldo expirado" is returned

## Error Scenarios

| Scenario | Input | Expected Error |
|----------|-------|----------------|
| Invalid email on forgot-password | notadmin@test.com | Success (to prevent enumeration) |
| Expired backup code | expired code | "Código de respaldo expirado" |
| Invalid backup code | wrong 6 digits | "Código de respaldo inválido" |
| Code already used | used code | "Código de respaldo inválido" |
| Passwords don't match | different passwords | "Las contraseñas no coinciden" |
| Invalid code format | letters in code | Frontend validation error |