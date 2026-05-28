# Delta for security

## ADDED Requirements

### Requirement: Backup Code Hashing

Backup codes MUST be hashed using bcrypt before storage. Plain-text codes MUST NEVER be stored in the database.

#### Scenario: Backup code stored securely

- GIVEN a backup code is generated for an admin
- WHEN stored in database
- THEN the value is bcrypt hash (not plain text)
- AND cannot be reversed to reveal original code

### Requirement: Atomic Code Validation

Backup code validation and password reset MUST be atomic operations to prevent race conditions.

#### Scenario: Concurrent reset attempts

- GIVEN two concurrent requests try to use the same backup code
- WHEN both arrive at nearly the same time
- THEN only one succeeds
- AND the other receives appropriate error

### Requirement: Input Sanitization

The system MUST validate that backup code contains exactly 6 digits before processing.

#### Scenario: Invalid code format rejected

- GIVEN backup code input contains letters or special characters
- WHEN validation occurs
- THEN request is rejected before database lookup

### Requirement: Email Enumeration Prevention

The `/auth/forgot-password` endpoint MUST NOT reveal whether an email exists in the system.

#### Scenario: Non-existent email submitted

- GIVEN a user submits an email that doesn't exist
- WHEN the endpoint processes the request
- THEN the response is identical to a valid email (success)
- AND no backup code is generated