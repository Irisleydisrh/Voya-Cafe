# Delta for env-config

## MODIFIED Requirements

### Requirement: Environment Variables Cleanup

The following environment variables MUST be removed from all .env files:
- EMAILJS_PUBLIC_KEY
- EMAILJS_SERVICE_ID
- EMAILJS_TEMPLATE_ID

(Previously: These were used for password reset emails)

#### Scenario: Env vars removed

- GIVEN backend starts
- WHEN EMAILJS_* variables are not defined
- THEN the system functions normally without EmailJS

### Requirement: WhatsApp Configuration

The system SHALL use existing WHATSAPP_PHONE environment variable for backup code flow.

#### Scenario: WhatsApp phone configured

- GIVEN WHATSAPP_PHONE is set in environment
- WHEN ForgotPasswordModal is used
- THEN the WhatsApp link uses this phone number

#### Scenario: WhatsApp phone not configured

- GIVEN WHATSAPP_PHONE is not set
- WHEN ForgotPasswordModal is used
- THEN the system displays fallback instructions or a default phone number

## Files Affected

| File | Change |
|------|--------|
| backend/.env | Remove EMAILJS_* vars |
| backend/.env.example | Remove EMAILJS_* vars |
| backend/.env.production.example | Remove EMAILJS_* vars |