# Delta for database

## MODIFIED Requirements

### Requirement: Prisma Schema Changes

The Prisma schema MUST be modified:
- REMOVE: `PasswordResetToken` model entirely
- ADD: `backup_code` (String?, nullable) to AdminUser
- ADD: `backup_code_expires` (DateTime?, nullable) to AdminUser

#### Scenario: Migration removes PasswordResetToken

- GIVEN Prisma migration is applied
- WHEN migration runs
- THEN `password_reset_tokens` table is dropped
- AND `admin_users` table gains `backup_code` and `backup_code_expires` columns

### Requirement: AdminUser fields

The AdminUser model SHALL contain:

```
backup_code       String?   @map("backup_code") @db.VarChar(255)
backup_code_expires DateTime? @map("backup_code_expires")
```

- `backup_code`: Stores bcrypt hash of 6-digit code
- `backup_code_expires`: UTC timestamp when code expires (24h from generation)

#### Scenario: Fields are nullable

- GIVEN an admin has no pending backup code request
- WHEN their record is queried
- THEN `backup_code` is NULL
- AND `backup_code_expires` is NULL