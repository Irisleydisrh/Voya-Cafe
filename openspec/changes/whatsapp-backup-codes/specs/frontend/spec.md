# Delta for frontend

## MODIFIED Requirements

### Requirement: ForgotPasswordModal (REPLACED)

The ForgotPasswordModal SHALL replace email submission with WhatsApp contact flow.

(Previously: Showed email input and "Enviar enlace de recuperación" button)

#### Scenario: User clicks "Olvidé mi contraseña"

- GIVEN ForgotPasswordModal is opened
- WHEN user enters their admin email
- AND clicks "Contactar por WhatsApp"
- THEN a WhatsApp web link opens with pre-filled message
- AND the message includes the admin's email for identification

#### Scenario: WhatsApp link format

- GIVEN user email is "admin@voya-cafe.com" and WHATSAPP_PHONE is configured
- WHEN user clicks WhatsApp button
- THEN the system opens `https://wa.me/{WHATSAPP_PHONE}?text=...`
- AND the text includes "Quiero+recuperar+mi+contraseña:+admin@voya-cafe.com"

#### Scenario: No WhatsApp phone configured

- GIVEN WHATSAPP_PHONE environment variable is not set
- WHEN user attempts WhatsApp flow
- THEN fallback phone number or instructions are displayed

### Requirement: ResetPassword Page (REPLACED)

The ResetPassword page SHALL accept email + 6-digit backup code + new password instead of UUID token from URL.

(Previously: Read token from URL params /reset-password/:token)

#### Scenario: ResetPassword page structure

- GIVEN user navigates to /reset-password (no token in URL)
- WHEN page loads
- THEN user sees form with: Email input, Backup Code input (6 digits), New Password, Confirm Password

#### Scenario: Backup code input validation

- GIVEN user enters backup code
- WHEN input contains non-numeric characters
- THEN frontend shows validation error "El código debe ser numérico"

#### Scenario: Backup code entry format

- GIVEN user enters exactly 6 digits
- WHEN form is submitted
- THEN backend receives: { email, backupCode, newPassword }

#### Scenario: Success after password reset

- GIVEN valid backup code and new password are submitted
- WHEN backend successfully resets password
- THEN user is redirected to /admin and logged in automatically
- AND success toast "Contraseña actualizada correctamente" is shown

#### Scenario: Error handling for invalid/expired code

- GIVEN invalid or expired backup code is submitted
- WHEN backend returns error
- THEN frontend shows error message and keeps form open
- AND user can try again or contact via WhatsApp

## Error Scenarios

| Scenario | Input | Expected Error |
|----------|-------|----------------|
| Invalid code format | letters in code | Frontend validation: "El código debe ser numérico" |
| WhatsApp phone not configured | - | Show instructions instead of link |
| Backend error | invalid/expired code | Show error message and keep form open |