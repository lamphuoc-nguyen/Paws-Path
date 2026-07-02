# Paws-Path Backend Service — Project Description

This document is the official, single-file description of the current state of the `backend-service` project located at the repository root. It summarizes architecture, key components, database schema, endpoints, security flow, configuration and run/build instructions based on the current source tree.

---

## 1. Project at-a-glance

- Name: backend-service
- Purpose: Authentication backend for the Paws-Path application (register, login, refresh tokens, user management foundations).
- Framework: Spring Boot 3.3.0 (parent)
- Java: 21
- Main packages: `com.pawspath.common` (shared config, security, DTOs, exceptions) and `com.pawspath.features.auth` (authentication feature).

Key dependencies (from `pom.xml`):
- spring-boot-starter-web
- spring-boot-starter-security
- spring-boot-starter-data-jpa
- io.jsonwebtoken (jjwt) 0.12.6 (jjwt-api, jjwt-impl, jjwt-jackson)
- postgresql (runtime)
- flyway-core, flyway-database-postgresql
- spring-boot-starter-validation
- springdoc-openapi-starter-webmvc-ui (OpenAPI / Swagger)
- lombok (optional)
- mapstruct (annotation processor declared)

---

## 2. Repository layout (important files)

- `src/main/java/com/pawspath/BackendServiceApplication.java` — Spring Boot entrypoint.
- `src/main/resources/application.yml` — application configuration (datasource, JPA, Flyway, JWT, springdoc, profiles).
- `src/main/resources/db/migration/V1__init_schema.sql` — Flyway migration that creates DB extensions and `users` table.
- `src/main/java/com/pawspath/common/config/` — `JpaConfig`, `SecurityConfig`, `OpenApiConfig`.
- `src/main/java/com/pawspath/common/security/` — `JwtUtil`, `JwtAuthFilter`, `UserDetailsServiceImpl`.
- `src/main/java/com/pawspath/common/dto/` — `ApiResponse`, `PageResponse`.
- `src/main/java/com/pawspath/common/exception/` — `AppException`, `GlobalExceptionHandler`.
- `src/main/java/com/pawspath/features/auth/` — `UserEntity`, `UserRepository`, `AuthController`, `AuthService`, DTOs (`RegisterRequest`, `LoginRequest`, `RefreshTokenRequest`, `AuthResponse`), `AuthMapper`.
- `pom.xml` — project descriptor and build config.
- `Dockerfile` — containerization (present in repo root).

---

## 3. Database schema (migration)

The Flyway migration `V1__init_schema.sql` performs the following high-level actions:

- Installs useful extensions:
  - `uuid-ossp` (UUID generation)
  - `pg_trgm` (trigram index support)

- Creates `users` table:

```sql
CREATE TABLE IF NOT EXISTS users (
  id UUID NOT NULL DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT pk_users PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email)
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
```

Comments exist describing the table and `role` column (USER | ADMIN).

---

## 4. Domain model — Entities

1) `BaseEntity` (`com.pawspath.common.entity.BaseEntity`)
- Abstract mapped superclass used by entities.
- Fields:
  - `UUID id` (generated with `GenerationType.UUID`)
  - `LocalDateTime createdAt` — annotated `@CreatedDate`
  - `LocalDateTime updatedAt` — annotated `@LastModifiedDate`

2) `UserEntity` (`com.pawspath.features.auth.UserEntity`)
- Mapped to `users` table.
- Fields (high level):
  - `UUID id` (from BaseEntity)
  - `String email` (unique, not null)
  - `String fullName` (not null)
  - `String password` (not null, stored hashed)
  - `Role role` (ENUM: USER | ADMIN), stored as string
  - `boolean enabled` (default true)
  - auditing fields `createdAt`, `updatedAt`
- Implements `UserDetails` — `getUsername()` returns email; `getAuthorities()` returns `ROLE_<role>`.

---

## 5. Persistence — Repositories

- `UserRepository extends JpaRepository<UserEntity, UUID>`
  - `Optional<UserEntity> findByEmail(String email)`
  - `boolean existsByEmail(String email)`

These are Spring Data JPA interfaces; no custom implementation required.

---

## 6. DTOs and mappers

- `RegisterRequest` — `fullName`, `email`, `password` with validation annotations.
- `LoginRequest` — `email`, `password`.
- `RefreshTokenRequest` — `refreshToken`.
- `AuthResponse` — `accessToken`, `refreshToken`, nested `UserInfo` (id, email, fullName, role).
- `ApiResponse<T>` — wrapper for all API responses with `success`, `message`, `data`, `error`, `timestamp` and static helpers.
- `PageResponse<T>` — helper for paginated responses.
- `AuthMapper` — maps `UserEntity` + tokens to `AuthResponse` (implemented as a Spring component — manual mapping, not generated MapStruct code).

---

## 7. API — Controllers and endpoints

Primary surface: `AuthController` mapped under `/api/auth`.

Endpoints (high level):

- POST `/api/auth/register`
  - Request: `RegisterRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: validates input, ensures email is unique, hashes password, persists user and returns tokens.

- POST `/api/auth/login`
  - Request: `LoginRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: authenticates with `AuthenticationManager`, issues access + refresh tokens.

- POST `/api/auth/refresh`
  - Request: `RefreshTokenRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: validates refresh token and issues new access (and possibly new refresh) tokens.

- POST `/api/auth/logout`
  - Request: Authorization header with Bearer token
  - Response: `ApiResponse<Void>`
  - Behavior: lightweight logout endpoint (typically client-side token removal; server logs or can be extended for revocation).

OpenAPI/Swagger is configured to expose and document these endpoints; the OpenAPI config adds a `bearerAuth` security scheme to Swagger UI.

---

## 8. Service layer

`AuthService` handles core auth logic. Main method signatures:

- `AuthResponse register(RegisterRequest request)` — transactional; checks existence, creates `UserEntity` (password encoded), persists and returns tokens mapped to `AuthResponse`.
- `AuthResponse login(LoginRequest request)` — uses `AuthenticationManager` to authenticate then builds token response.
- `AuthResponse refreshToken(RefreshTokenRequest request)` — validates refresh token using `JwtUtil` and returns a new `AuthResponse`.

Internals:
- Uses `PasswordEncoder` (BCrypt configured in `SecurityConfig`) to hash passwords.
- Uses `JwtUtil` to generate and validate JWT access and refresh tokens.
- Uses `AuthMapper` to build response DTOs.

---

## 9. Security

Important classes:

- `JwtUtil` — builds and validates JWTs using `io.jsonwebtoken` (jjwt 0.12.6).
  - Configured via `application.yml` properties: `jwt.secret`, `jwt.expiration-ms`, `jwt.refresh-expiration-ms`.
  - Notes: implementation builds a `SecretKey` using `Keys.hmacShaKeyFor(...)` and encodes/decodes the configured secret — ensure secret is long enough (recommend at least 256-bit key material).

- `JwtAuthFilter` — servlet filter that extracts `Authorization: Bearer <token>`, validates token, loads `UserDetails` and sets `SecurityContext`.

- `UserDetailsServiceImpl` — loads user by email via `UserRepository` for Spring Security.

- `SecurityConfig` — Spring Security configuration:
  - Disables CSRF, enables CORS configuration, sets session management to STATELESS.
  - Configures `DaoAuthenticationProvider` with `UserDetailsServiceImpl` and `BCryptPasswordEncoder`.
  - Registers `JwtAuthFilter` before `UsernamePasswordAuthenticationFilter`.
  - Public paths allowed: `/api/auth/**`, Swagger UI paths, `/v3/api-docs/**`, and actuator health/info.

Token lifetime defaults (from `application.yml`):
- access token: 24 hours (86400000 ms)
- refresh token: 7 days (604800000 ms)

Security flow:
1. Client registers or logs in → server authenticates (or creates) user.
2. Server issues access token (shorter) and refresh token (longer).
3. Client sends `Authorization: Bearer <access-token>` for protected endpoints.
4. `JwtAuthFilter` validates token and populates `SecurityContext`.
5. When access token expires, client calls `/api/auth/refresh` with refresh token to obtain new access token.

---

## 10. Global error handling

- `GlobalExceptionHandler` centralizes error responses.
  - Handles `MethodArgumentNotValidException` (validation errors) and returns `ApiResponse.fail(...)` with field-specific messages.
  - Handles `AppException` (custom) and maps to provided HTTP status.
  - Handles `BadCredentialsException`, `AccessDeniedException`, and generic exceptions.

`AppException` provides static factory methods for common HTTP statuses: `notFound`, `badRequest`, `unauthorized`, `forbidden`, `conflict`.

---

## 11. Configuration details (application.yml highlights)

Key config areas present in `application.yml`:
- Datasource: `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`, `driver-class-name`.
- JPA: `spring.jpa.*` (open-in-view disabled), Hibernate DDL handling left to Flyway migration.
- Flyway: migrations located at `classpath:db/migration`, `baseline-on-migrate: true`.
- JWT: `jwt.secret`, `jwt.expiration-ms`, `jwt.refresh-expiration-ms` (environment variables supported).
- Springdoc: packages to scan and UI settings; Swagger UI enabled outside `prod` profile.
- Actuator: health endpoints exposed for Docker healthchecks.

Important environment variables commonly used to run the app (documented in `application.yml` using placeholders):
- `DB_HOST`, `DB_PORT`, `POSTGRES_DB`, `DB_USERNAME`, `DB_PASSWORD` — for Postgres connection
- `JWT_SECRET` — secret used for signing tokens (must be kept secure)
- `JWT_EXPIRATION_MS`, `JWT_REFRESH_MS` — override token lifetimes

---

## 12. Build, run and testing

Build using the included Maven wrapper:

For development (from project root):

```
./mvnw -DskipTests clean package
```

Run tests:

```
./mvnw test
```

Run locally (assuming env vars set for DB):

```
./mvnw spring-boot:run
```

There is a `Dockerfile` in the repository root — the service can be containerized; ensure the runtime Postgres DB and environment variables are provided to the container.

---

## 13. OpenAPI / Swagger

- `OpenApiConfig` registers a `bearerAuth` security scheme so the Swagger UI can accept a JWT token.
- Swagger is configured to scan `com.pawspath.features` and expose `/api/**` paths.

---

## 14. Notes, caveats and suggested improvements

- Jwt secret handling: `JwtUtil` builds a SecretKey by encoding and decoding the configured secret. Verify the final byte length; for HMAC SHA algorithms 256-bit minimum recommended. Consider using a strong, base64-encoded key in env var `JWT_SECRET` or use KeyStore/remote secret manager for production.
- MapStruct is declared in `pom.xml` but mapping in `AuthMapper` is manual. If MapStruct is intended, consider annotating and generating mappers for consistency.
- `lombok` is optional in `pom.xml` — ensure IDE has Lombok enabled or compile-time annotation processing is active.
- Token revocation: current logout endpoint is lightweight. Add token blacklist or store refresh tokens (with revocation capability) if you need server-side logout/revocation.
- Add integration tests for auth flow (register → login → access protected endpoint → refresh) and tests for JwtAuthFilter behavior.

---

## 15. How to extend (quick guide)

1. Add a new feature package under `com.pawspath.features.<feature>`.
2. Create JPA entities extending `BaseEntity` and add migrations in `src/main/resources/db/migration`.
3. Add repository interfaces extending `JpaRepository`.
4. Add service classes for business logic and controllers under `/api` routes.
5. Secure endpoints by roles; use `@PreAuthorize` or method-level security (enable if needed).

---

If you need, I can also produce:
- a smaller README.md tuned for developers and operators,
- example `.env` file and Docker Compose to run Postgres + this service locally,
- integration test scaffolding for the auth flows.

---

## 16. User Management (merged design summary)

This project currently implements core authentication (register/login/refresh) under `/api/auth`.
The team has a comprehensive user-management design (consolidated as `user-management-official.md`) that should be applied to extend this service.
Below is a concise, actionable summary of the design and recommended changes to the codebase and DB to implement user-management features.

16.1 Core principles
- Students have minimal personal data: only `full_name` and `birth_year`. Students never have emails or phone numbers in the primary `users` table.
- Guardians, Teachers, School Admins and Admins have emails (unique) and must register with email + password.
- Guardians may create and manage up to 2 Students; each Student has a single managing party (`managed_by`).

16.2 Roles (values stored in `roles` or `users.role`)
- ADMIN — full system access (MFA required)
- SCHOOL_ADMIN — manages a school (MFA required)
- TEACHER — manages class workspace
- GUARDIAN — manages student(s) (MFA required)
- STUDENT — limited account, username-based login, no email

16.3 Identity & profile model (recommended DB tables)
- `users` (core identity)
  - id UUID PK, email (nullable for STUDENT), username (nullable for non-students), password_hash, role_id (FK to roles), is_active, must_change_password, mfa_enabled, managed_by_type, managed_by_id, consent_given_by, consent_given_at, created_at
- `student_profiles` (student-only profile)
  - user_id PK FK→users(id), full_name, birth_year, age_bracket, avatar_code, updated_at
- `user_profiles` (parent/teacher/admin profiles)
  - user_id PK FK→users(id), full_name, phone_number, relationship_type, updated_at
- `parent_student_links`
  - id, parent_id FK→users(id), student_id FK→users(id), verification_code, status, created_at

16.4 Recommended API endpoints (surface)
- Auth (existing):
  - POST `/api/auth/register` — register GUARDIAN / SCHOOL_ADMIN / TEACHER / ADMIN (email flow)
  - POST `/api/auth/login` — login with email/password (or username/password for STUDENT)
  - POST `/api/auth/refresh` — refresh tokens
  - POST `/api/auth/logout` — lightweight logout
- User management (new):
  - POST `/api/users/parents` — parent self-registration (email, password, full_name, relationship_type)
  - POST `/api/users/students` — create a student (GUARDIAN or SCHOOL_ADMIN) (full_name, birth_year, managed_by_type/id) → returns generated username + temporary password
  - POST `/api/users/link-parent` — parent links to a school-created student using username + verification_code
  - GET `/api/users` — (ADMIN) list users (paged)
  - GET `/api/users/{id}` — get user by id (secured)
  - PUT `/api/users/{id}` — update profile (roles and authorization enforced)
  - POST `/api/users/{id}/reset-password` — ADMIN / Guardian / School Admin reset student password

16.5 Security & MFA rules
- MFA is mandatory for ADMIN, SCHOOL_ADMIN and GUARDIAN before activation (enforced in business logic). TEACHER recommended.
- Students do not use MFA; classroom PIN/QR flows are supported for shared devices.

16.6 Migrations
Add Flyway migrations under `src/main/resources/db/migration` to create `roles`, `student_profiles`, `user_profiles`, and `parent_student_links` tables following the data model described above. Keep `V1__init_schema.sql` and add `V2__add_profile_and_link.sql`.

16.7 Implementation notes & integration
- Reuse `PasswordEncoder`, `JwtUtil`, `JwtAuthFilter`, and `UserRepository` patterns found in `com.pawspath.features.auth` and `com.pawspath.common.security`.
- Add new services under `com.pawspath.features.user`:
  - `UserService` — business logic for user creation, student creation, parent linking, password resets.
  - `StudentProfileRepository`, `UserProfileRepository`, `GuardianStudentLinkRepository` — Spring Data JPA interfaces.
- Add controllers under `com.pawspath.features.user` and annotate with OpenAPI tags.
- Secure endpoints with role-based checks using `@PreAuthorize` and/or route rules in `SecurityConfig`.

16.8 Testability and QA
- Add integration tests for the full flows:
  - Guardian registration → create Student → Guardian resets Student password → Student first login (must change password)
  - School bulk-create students → Guardian linking via verification code
  - Classroom PIN/QR session creation and student login via PIN

---

End of file.

