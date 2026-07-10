# Backend Code

## pom.xml

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.0</version>
        <relativePath/>
    </parent>

    <groupId>com.pawspath</groupId>
    <artifactId>backend-service</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>backend-service</name>
    <description>Paws-Path Backend Service</description>

    <properties>
        <java.version>21</java.version>
        <jjwt.version>0.12.6</jjwt.version>
        <springdoc.version>2.5.0</springdoc.version>
        <mapstruct.version>1.5.5.Final</mapstruct.version>
        <lombok.version>1.18.32</lombok.version>
    </properties>

    <dependencies>
        <!-- ── Web ───────────────────────────────────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- ── Security ──────────────────────────────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>

        <!-- ── JWT ───────────────────────────────────────────── -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>${jjwt.version}</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.n52.jackson</groupId>
            <artifactId>jackson-datatype-jts</artifactId>
            <version>1.2.10</version>
        </dependency>

        <!-- ── Database ──────────────────────────────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.hibernate.orm</groupId>
            <artifactId>hibernate-spatial</artifactId>
        </dependency>

        <!-- ── Flyway ────────────────────────────────────────── -->
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-database-postgresql</artifactId>
        </dependency>

        <!-- ── Validation ────────────────────────────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- ── Swagger / OpenAPI ─────────────────────────────── -->
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
            <version>${springdoc.version}</version>
        </dependency>

        <!-- ── Actuator (healthcheck cho Docker) ─────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>

        <!-- ── Lombok ────────────────────────────────────────── -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <version>${lombok.version}</version>
            <optional>true</optional>
        </dependency>
        <!-- ── MapStruct (Entity ↔ DTO) ──────────────────────── -->
        <dependency>
            <groupId>org.mapstruct</groupId>
            <artifactId>mapstruct</artifactId>
            <version>${mapstruct.version}</version>
        </dependency>

        <!-- ── Test ──────────────────────────────────────────── -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
            <!-- MapStruct + Lombok cần chạy đúng thứ tự -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <configuration>
                    <annotationProcessorPaths>
                        <path>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                            <version>${lombok.version}</version>
                        </path>
                        <path>
                            <groupId>org.mapstruct</groupId>
                            <artifactId>mapstruct-processor</artifactId>
                            <version>${mapstruct.version}</version>
                        </path>
                    </annotationProcessorPaths>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

## PROJECT_DESCRIPTION.md

```md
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

```

## .mvn/wrapper/maven-wrapper.properties

```ini
wrapperVersion=3.3.4
distributionType=only-script
distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip
```

## src/main/java/com/pawspath/BackendServiceApplication.java

```java
package com.pawspath;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;


@SpringBootApplication
@EnableScheduling

public class BackendServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(BackendServiceApplication.class, args);
    }
}
```

## src/main/java/com/pawspath/common/config/JacksonConfig.java

```java
package com.pawspath.common.config;

import org.n52.jackson.datatype.jts.JtsModule;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JacksonConfig {
    @Bean
    public JtsModule jtsModule() {
        return new JtsModule();
    }
}
```

## src/main/java/com/pawspath/common/config/JpaConfig.java

```java
package com.pawspath.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing
public class JpaConfig {
    // Kích hoạt @CreatedDate và @LastModifiedDate trong BaseEntity
}
```

## src/main/java/com/pawspath/common/config/OpenApiConfig.java

```java
package com.pawspath.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${server.url:http://localhost:8080}")
    private String serverUrl;

    private static final String SECURITY_SCHEME_NAME = "bearerAuth";

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(apiInfo())
                .servers(List.of(
                        new Server().url(serverUrl).description("Current Server"),
                        new Server().url("http://localhost:8080").description("Local Dev")
                ))
                // Áp dụng JWT cho toàn bộ API
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
                .components(new Components()
                        .addSecuritySchemes(SECURITY_SCHEME_NAME, jwtSecurityScheme())
                );
    }

    private Info apiInfo() {
        return new Info()
                .title("Paws-Path API")
                .version("1.0.0")
                .description("""
                        REST API cho hệ thống Paws-Path.
                        
                        **Xác thực:**
                        1. Gọi `POST /api/auth/login` để lấy JWT token
                        2. Click nút **Authorize** ở góc phải
                        3. Nhập `Bearer <token>` vào ô value
                        4. Tất cả request sau đó sẽ tự động gửi kèm token
                        """)
                .contact(new Contact()
                        .name("Paws-Path Dev Team")
                        .email("dev@pawspath.com")
                );
    }

    private SecurityScheme jwtSecurityScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .in(SecurityScheme.In.HEADER)
                .name("Authorization")
                .description("Nhập JWT token. Lấy token từ POST /api/auth/login");
    }
}
```

## src/main/java/com/pawspath/common/config/SecurityConfig.java

```java
package com.pawspath.common.config;

import com.pawspath.common.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity   // Cho phép @PreAuthorize tại Controller — đây là nguồn sự thật RBAC
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    // ── Paths công khai, không cần JWT ─────────────────────────────────────────
    private static final String[] PUBLIC_PATHS = {
            "/api/auth/**",
            "/api/earth/**",        // Map public APIs — không yêu cầu JWT
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**",
            "/v3/api-docs.yaml",
            "/actuator/health",
            "/actuator/info"
    };

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .headers(headers -> headers
                        .contentSecurityPolicy(csp -> csp
                                .policyDirectives("default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://api.maptiler.com ws://localhost:*; worker-src 'self' blob:;")
                        )
                )
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_PATHS).permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/v1/geography/provinces/*/population-density").permitAll()
                        // Các rule RBAC chi tiết được đặt ở @PreAuthorize tại Controller.
                        // Chỉ yêu cầu "đã đăng nhập" ở đây — không duplicate rule role.
                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("http://localhost:3000", "https://*.pawspath.com"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
```

## src/main/java/com/pawspath/common/dto/ApiResponse.java

```java
package com.pawspath.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private final boolean success;
    private final String message;
    private final T data;
    private final String error;
    private final LocalDateTime timestamp;

    public ApiResponse(boolean success, String message, T data, String error, LocalDateTime timestamp) {
        this.success = success;
        this.message = message;
        this.data = data;
        this.error = error;
        this.timestamp = timestamp == null ? LocalDateTime.now() : timestamp;
    }

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public T getData() { return data; }
    public String getError() { return error; }
    public LocalDateTime getTimestamp() { return timestamp; }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, null, data, null, null);
    }

    public static <T> ApiResponse<T> ok(String message, T data) {
        return new ApiResponse<>(true, message, data, null, null);
    }

    public static <T> ApiResponse<T> fail(String error) {
        return new ApiResponse<>(false, null, null, error, null);
    }
}
```

## src/main/java/com/pawspath/common/dto/PageResponse.java

```java
package com.pawspath.common.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public class PageResponse<T> {

    private final List<T> content;
    private final int page;
    private final int size;
    private final long totalElements;
    private final int totalPages;
    private final boolean last;

    public PageResponse(List<T> content, int page, int size, long totalElements, int totalPages, boolean last) {
        this.content = content;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
    }

    public List<T> getContent() { return content; }
    public int getPage() { return page; }
    public int getSize() { return size; }
    public long getTotalElements() { return totalElements; }
    public int getTotalPages() { return totalPages; }
    public boolean isLast() { return last; }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }
}
```

## src/main/java/com/pawspath/common/entity/BaseEntity.java

```java
package com.pawspath.common.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @CreatedDate
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
```

## src/main/java/com/pawspath/common/exception/AppException.java

```java
package com.pawspath.common.exception;

import org.springframework.http.HttpStatus;

public class AppException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public AppException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }

    // Factory methods hay dùng
    public static AppException notFound(String message) {
        return new AppException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    public static AppException badRequest(String message) {
        return new AppException(HttpStatus.BAD_REQUEST, "BAD_REQUEST", message);
    }

    public static AppException unauthorized(String message) {
        return new AppException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", message);
    }

    public static AppException forbidden(String message) {
        return new AppException(HttpStatus.FORBIDDEN, "FORBIDDEN", message);
    }

    public static AppException conflict(String message) {
        return new AppException(HttpStatus.CONFLICT, "CONFLICT", message);
    }
}
```

## src/main/java/com/pawspath/common/exception/GlobalExceptionHandler.java

```java
package com.pawspath.common.exception;

import com.pawspath.common.dto.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // ── Validation lỗi field ─────────────────────────────────────────────────
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(
            MethodArgumentNotValidException ex) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String field = ((FieldError) error).getField();
            errors.put(field, error.getDefaultMessage());
        });

        return ResponseEntity
                .badRequest()
                .body(ApiResponse.fail("Dữ liệu không hợp lệ: " + errors));
    }

    // ── AppException custom ──────────────────────────────────────────────────
    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiResponse<Void>> handleAppException(AppException ex) {
        log.warn("AppException [{}]: {}", ex.getCode(), ex.getMessage());
        return ResponseEntity
                .status(ex.getStatus())
                .body(ApiResponse.fail(ex.getMessage()));
    }

    // ── Sai credentials ─────────────────────────────────────────────────────
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.fail("Email hoặc mật khẩu không đúng"));
    }

    // ── Không có quyền ──────────────────────────────────────────────────────
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.fail("Không có quyền truy cập"));
    }

    // ── Lỗi không xác định ──────────────────────────────────────────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneral(Exception ex) {
        log.error("Unhandled exception: ", ex);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.fail("Lỗi hệ thống, vui lòng thử lại sau"));
    }
}
```

## src/main/java/com/pawspath/common/security/JwtAuthFilter.java

```java
package com.pawspath.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        final String token = extractToken(request);

        if (token == null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            if (jwtUtil.isValid(token)) {
                String subject = jwtUtil.extractSubject(token);

                if (subject != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UserDetails userDetails = userDetailsService.loadUserByUsername(subject);

                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails, null, userDetails.getAuthorities());

                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
        } catch (Exception e) {
            log.error("JWT filter error: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    // Lấy token từ header Authorization: Bearer <token>
    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
```

## src/main/java/com/pawspath/common/security/JwtUtil.java

```java
package com.pawspath.common.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;

@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);

    private final SecretKey secretKey;
    private final long expirationMs;
    private final long refreshExpirationMs;

    public JwtUtil(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration-ms}") long expirationMs,
            @Value("${jwt.refresh-expiration-ms}") long refreshExpirationMs) {

        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    // ── Generate access token ────────────────────────────────────────────────
    public String generateAccessToken(String email, Map<String, Object> extraClaims) {
        return buildToken(email, extraClaims, expirationMs);
    }

    // ── Generate refresh token ───────────────────────────────────────────────
    public String generateRefreshToken(String email) {
        return buildToken(email, Map.of(), refreshExpirationMs);
    }

    private String buildToken(String subject, Map<String, Object> claims, long expiration) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(secretKey)
                .compact();
    }

    // ── Extract email ────────────────────────────────────────────────────────
    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    // ── Validate token ───────────────────────────────────────────────────────
    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (ExpiredJwtException e) {
            log.warn("JWT expired: {}", e.getMessage());
        } catch (JwtException e) {
            log.warn("JWT invalid: {}", e.getMessage());
        }
        return false;
    }

    public boolean isExpired(String token) {
        try {
            return parseClaims(token).getExpiration().before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
```

## src/main/java/com/pawspath/common/security/UserDetailsServiceImpl.java

```java
package com.pawspath.common.security;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Try by email first, then by username to support student logins, then try UUID id
        var byEmailOrUsername = userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email));

        if (byEmailOrUsername.isPresent()) return byEmailOrUsername.get();

        try {
            java.util.UUID id = java.util.UUID.fromString(email);
            return userRepository.findById(id)
                    .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy người dùng với id: " + email));
        } catch (Exception ex) {
            throw new UsernameNotFoundException("Không tìm thấy người dùng với email/username/id: " + email);
        }
    }
}
```

## src/main/java/com/pawspath/features/auth/controller/AuthController.java

```java
package com.pawspath.features.auth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth", description = "Đăng ký, đăng nhập, refresh token, đăng xuất")
@RequiredArgsConstructor
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    // ── Đăng ký ───────────────────────────────────────────────────────────────

    @Operation(summary = "Đăng ký tài khoản Parent mới")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Đăng ký thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Dữ liệu không hợp lệ"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Email đã tồn tại")
    })
    @SecurityRequirements  // Không cần JWT
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse data = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Đăng ký thành công", data));
    }

    // ── Đăng nhập ─────────────────────────────────────────────────────────────

    @Operation(summary = "Đăng nhập bằng email (Parent/Teacher/Admin) hoặc username (Student)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng nhập thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Sai email/username hoặc mật khẩu")
    })
    @SecurityRequirements  // Không cần JWT
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse data = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Đăng nhập thành công", data));
    }

    // ── Refresh token ──────────────────────────────────────────────────────────

    @Operation(summary = "Làm mới access token bằng refresh token")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Token mới"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Refresh token không hợp lệ hoặc đã thu hồi")
    })
    @SecurityRequirements  // Dùng refresh token — không cần access token
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {

        AuthResponse data = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.ok("Token đã được làm mới", data));
    }

    // ── Đăng xuất ─────────────────────────────────────────────────────────────

    @Operation(
            summary = "Đăng xuất",
            description = "Revoke refresh token trên server. Client tự xóa token khỏi bộ nhớ."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Đăng xuất thành công"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Chưa xác thực")
    })
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal UserDetails principal) {

        if (principal != null) {
            try {
                UUID userId = UUID.fromString(principal.getUsername());
                authService.logout(userId);
                log.info("User đăng xuất: {}", userId);
            } catch (IllegalArgumentException e) {
                log.warn("Không thể parse userId khi logout: {}", principal.getUsername());
            }
        }
        return ResponseEntity.ok(ApiResponse.ok("Đăng xuất thành công", null));
    }
}
```

## src/main/java/com/pawspath/features/auth/dto/AuthResponse.java

```java
package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

import java.util.UUID;

@Getter
@Schema(description = "Kết quả đăng nhập / đăng ký")
public class AuthResponse {

    @Schema(description = "Access token JWT (hết hạn sau 24h)")
    private final String accessToken;

    @Schema(description = "Refresh token (hết hạn sau 7 ngày)")
    private final String refreshToken;

    @Schema(description = "Thông tin người dùng")
    private final UserInfo user;

    public AuthResponse(String accessToken, String refreshToken, UserInfo user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;
    }

    @Getter
    @Schema(description = "Thông tin cơ bản của người dùng")
    public static class UserInfo {
        private final UUID id;
        private final String email;
        private final String fullName;
        private final String role;

        public UserInfo(UUID id, String email, String fullName, String role) {
            this.id = id;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
        }

    }
}

```

## src/main/java/com/pawspath/features/auth/dto/LoginRequest.java

```java
package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request đăng nhập")
public class LoginRequest {
    @Schema(description = "Email or username", example = "user@pawspath.com or pth.hs2841", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Identifier không được để trống")
    private String identifier;

    @Schema(description = "Mật khẩu", example = "P@ssword123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu không được để trống")
    private String password;

    public LoginRequest() {}

    public LoginRequest(String identifier, String password) {
        this.identifier = identifier;
        this.password = password;
    }

}

```

## src/main/java/com/pawspath/features/auth/dto/RefreshTokenRequest.java

```java
package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Setter;

@Setter
@Schema(description = "Request refresh token")
public class RefreshTokenRequest {

    @Schema(description = "Refresh token", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Refresh token không được để trống")
    private String refreshToken;

    public RefreshTokenRequest() {}

    public RefreshTokenRequest(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getRefreshToken() { return refreshToken; }
}

```

## src/main/java/com/pawspath/features/auth/dto/RegisterRequest.java

```java
package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request đăng ký tài khoản")
public class RegisterRequest {

    @Schema(description = "Họ tên đầy đủ", example = "Nguyễn Văn A", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Họ tên không được để trống")
    @Size(min = 2, max = 255, message = "Họ tên phải từ 2-255 ký tự")
    private String fullName;

    @Schema(description = "Email đăng nhập", example = "user@pawspath.com", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    private String email;

    @Schema(description = "Mật khẩu tối thiểu 8 ký tự, ít nhất 1 chữ hoa", example = "Password123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Mật khẩu không được để trống")
    @jakarta.validation.constraints.Pattern(regexp = "^(?=.*[A-Z]).{8,}$", message = "Mật khẩu phải chứa ít nhất 1 chữ cái in hoa và dài từ 8 ký tự trở lên")
    private String password;

    @Schema(description = "Mối quan hệ với học sinh (PARENT, GRANDPARENT, LEGAL_GUARDIAN, OTHER)", example = "PARENT", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Loại quan hệ không được để trống")
    private String relationshipType;

    public RegisterRequest() {}

    public RegisterRequest(String fullName, String email, String password) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
    }

}

```

## src/main/java/com/pawspath/features/auth/entity/User.java

```java
package com.pawspath.features.auth.entity;

import com.pawspath.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_username", columnList = "username", unique = true),
        @Index(name = "idx_users_role", columnList = "role")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends BaseEntity implements UserDetails {

    // ── Identity — email XOR username ──────────────────────────────────────────
    @Column(nullable = true, unique = true, length = 255)
    private String email;
    // NULL với STUDENT, bắt buộc với tất cả role khác

    @Column(nullable = true, unique = true, length = 50)
    private String username;
    // Bắt buộc với STUDENT (format: ten.ho.XXXX), NULL với role khác

    @Column(nullable = false)
    private String password;

    // ── Role ───────────────────────────────────────────────────────────────────
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private Role role = Role.STUDENT;

    // ── Account state ──────────────────────────────────────────────────────────
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private boolean mustChangePassword = false;
    // TRUE khi account được tạo bởi bên thứ ba (School/Parent tạo cho Student)
    // Buộc đổi pass lần đầu đăng nhập

    @Column(name = "mfa_enabled", nullable = false)
    @Builder.Default
    private boolean mfaEnabled = false;
    // Bắt buộc = TRUE với PARENT, SCHOOL_ADMIN, ADMIN

    // ── Student management fields ──────────────────────────────────────────────
    @Column(name = "managed_by_type", length = 10)
    private String managedByType;
    // NULL với non-student. PARENT hoặc SCHOOL với STUDENT

    @Column(name = "managed_by_id")
    private UUID managedById;
    // FK tới users.id (parent) hoặc schools.id

    @Column(name = "consent_given_by")
    private UUID consentGivenBy;
    // user_id của Parent/School Admin đã tạo và chịu trách nhiệm pháp lý

    @Column(name = "consent_given_at")
    private LocalDateTime consentGivenAt;

    // ── Session & Tokens ───────────────────────────────────────────────────────
    @Column(name = "refresh_token", length = 512)
    private String refreshToken;

    @Column(name = "refresh_token_expiry")
    private LocalDateTime refreshTokenExpiry;

    @Column(name = "is_refresh_token_revoked", nullable = false)
    @Builder.Default
    private boolean isRefreshTokenRevoked = false;

    // ── Relationships ──────────────────────────────────────────────────────────
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private com.pawspath.features.user.entity.UserProfile profile;

    // ── Enums ──────────────────────────────────────────────────────────────────
    public enum Role {
        STUDENT,
        PARENT,        // Phụ huynh / ông bà / người giám hộ
        TEACHER,       // Giáo viên thuộc trường
        SCHOOL_ADMIN,  // Đại diện pháp lý của trường
        ADMIN          // Quản trị hệ thống
    }

    // ── UserDetails implementation ─────────────────────────────────────────────
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        // Spring Security dùng field này làm principal name
        // STUDENT đăng nhập bằng username, các role khác bằng email
        return username != null ? username : email;
    }

    @Override public boolean isAccountNonExpired()     { return true; }
    @Override public boolean isAccountNonLocked()      { return isActive; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled()               { return isActive; }
}
```

## src/main/java/com/pawspath/features/auth/mapper/AuthMapper.java

```java
package com.pawspath.features.auth.mapper;

import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthMapper {

    private final UserProfileRepository userProfileRepository;

    public AuthResponse toAuthResponse(User user, String accessToken, String refreshToken) {
        String fullName = userProfileRepository.findById(user.getId())
                .map(UserProfile::getFullName)
                .orElse(null); // or user.getUsername() as fallback for students

        return new AuthResponse(
                accessToken,
                refreshToken,
                new AuthResponse.UserInfo(user.getId(), user.getEmail(), fullName, user.getRole().name())
        );
    }
}

```

## src/main/java/com/pawspath/features/auth/repository/UserRepository.java

```java
package com.pawspath.features.auth.repository;

import com.pawspath.features.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    /**
     * Dọn dẹp các refresh token đã bị thu hồi hoặc hết hạn quá lâu.
     * Được gọi bởi TokenCleanupService theo lịch cron hàng đêm.
     *
     * @param cutoffDate token hết hạn trước mốc này sẽ bị xóa
     * @return số bản ghi được cập nhật
     */
    @Modifying
    @Query("""
            UPDATE User u
            SET u.refreshToken = null,
                u.refreshTokenExpiry = null,
                u.isRefreshTokenRevoked = false
            WHERE u.refreshToken IS NOT NULL
              AND (u.isRefreshTokenRevoked = true OR u.refreshTokenExpiry < :cutoffDate)
            """)
    int cleanupTokens(@Param("cutoffDate") LocalDateTime cutoffDate);
}
```

## src/main/java/com/pawspath/features/auth/service/AuthService.java

```java
package com.pawspath.features.auth.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.mapper.AuthMapper;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.entity.UserProfile;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuthMapper authMapper;

    // ── Đăng ký ───────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw AppException.conflict("Email đã được sử dụng");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.PARENT);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setFullName(request.getFullName());
        profile.setRelationshipType(request.getRelationshipType());
        user.setProfile(profile);

        userRepository.save(user);

        log.info("Đăng ký thành công: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // ── Đăng nhập ─────────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getIdentifier();

        // AuthenticationManager tự ném BadCredentialsException nếu sai — GlobalExceptionHandler bắt trả 401
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );

        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByUsername(identifier))
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        log.info("Đăng nhập thành công: {}", user.getEmail() != null ? user.getEmail() : user.getUsername());
        return buildAuthResponse(user);
    }

    // ── Refresh token ──────────────────────────────────────────────────────────

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();

        if (!jwtUtil.isValid(token)) {
            throw AppException.unauthorized("Refresh token không hợp lệ hoặc đã hết hạn");
        }

        UUID userId;
        try {
            userId = UUID.fromString(jwtUtil.extractSubject(token));
        } catch (IllegalArgumentException e) {
            throw AppException.unauthorized("Token subject không hợp lệ");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));

        if (user.getRefreshToken() == null || !user.getRefreshToken().equals(token)) {
            throw AppException.unauthorized("Refresh token không khớp");
        }
        if (user.isRefreshTokenRevoked()) {
            throw AppException.unauthorized("Refresh token đã bị thu hồi");
        }
        if (user.getRefreshTokenExpiry() != null && user.getRefreshTokenExpiry().isBefore(LocalDateTime.now())) {
            throw AppException.unauthorized("Refresh token đã hết hạn");
        }

        return buildAuthResponse(user);
    }

    // ── Đăng xuất ─────────────────────────────────────────────────────────────

    @Transactional
    public void logout(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("Người dùng không tồn tại"));
        user.setRefreshTokenRevoked(true);
        userRepository.save(user);
    }

    // ── Helper (package-private) ───────────────────────────────────────────────

    AuthResponse buildAuthResponse(User user) {
        Map<String, Object> claims = Map.of("role", user.getRole().name());
        String subject = user.getId().toString();

        String accessToken  = jwtUtil.generateAccessToken(subject, claims);
        String refreshToken = jwtUtil.generateRefreshToken(subject);

        user.setRefreshToken(refreshToken);
        user.setRefreshTokenExpiry(LocalDateTime.now().plusDays(7));
        user.setRefreshTokenRevoked(false);
        userRepository.save(user);

        return authMapper.toAuthResponse(user, accessToken, refreshToken);
    }
}
```

## src/main/java/com/pawspath/features/auth/service/TokenCleanupService.java

```java
package com.pawspath.features.auth.service;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class TokenCleanupService {

    private static final Logger log = LoggerFactory.getLogger(TokenCleanupService.class);

    private final UserRepository userRepository;

    // Chạy mỗi ngày lúc 00:00 (nửa đêm)
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void cleanupRevokedOrExpiredTokens() {
        log.info("Bắt đầu dọn dẹp các Refresh Token hết hạn hoặc đã bị thu hồi...");

        // Xóa những token đã hết hạn hoặc bị thu hồi quá 30 ngày trước
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);

        int updatedCount = userRepository.cleanupTokens(cutoffDate);
        log.info("Đã dọn dẹp {} refresh token cũ.", updatedCount);
    }
}
```

## src/main/java/com/pawspath/features/earth/controller/EarthAdminController.java

```java
package com.pawspath.features.earth.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/earth")
@Tag(name = "Earth Admin", description = "Quản trị dữ liệu Bản đồ")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class EarthAdminController {

    // TODO: Implement CRUD for LuClimates, LuMinerals, LuSpecies
    // TODO: Implement PUT endpoints for GeoClimates, GeoMinerals, GeoSpecies
    
    @Operation(summary = "Kiểm tra kết nối Admin API")
    @GetMapping("/ping")
    public String ping() {
        return "Earth Admin API is ready for implementation.";
    }
}
```

## src/main/java/com/pawspath/features/earth/controller/EarthPublicController.java

```java
package com.pawspath.features.earth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.service.EarthGeoDataService;
import com.pawspath.features.earth.service.EarthGeographyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.dto.ProvinceDto;

@RestController
@RequestMapping("/api/earth")
@Tag(name = "Earth Public", description = "Public APIs for Earth 3D Map")
@RequiredArgsConstructor
public class EarthPublicController {

    private final EarthGeographyService geographyService;
    private final EarthGeoDataService geoDataService;

    // ── Navigation ─────────────────────────────────────────────────────────────

    @Operation(summary = "Lấy danh sách các châu lục")
    @GetMapping("/continents")
    public ResponseEntity<ApiResponse<List<Continent>>> getContinents() {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geographyService.getAllContinents()));
    }

    @Operation(summary = "Lấy dữ liệu GeoJSON của các quốc gia trong một châu lục")
    @GetMapping(value = "/continents/{slug}/countries/geojson", produces = "application/json")
    public ResponseEntity<String> getCountriesGeoJsonByContinent(@PathVariable String slug) {
        return ResponseEntity.ok(geographyService.getCountriesGeoJsonByContinentSlug(slug));
    }

    @Operation(summary = "Lấy danh sách tỉnh/bang trong một quốc gia")
    @GetMapping("/countries/{slug}/provinces")
    public ResponseEntity<ApiResponse<List<ProvinceDto>>> getProvinces(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geographyService.getProvincesByCountrySlug(slug)));
    }

    @Operation(summary = "Lấy dữ liệu GeoJSON của các tỉnh/bang trong một quốc gia")
    @GetMapping(value = "/countries/{slug}/provinces/geojson", produces = "application/json")
    public ResponseEntity<String> getProvincesGeoJson(@PathVariable String slug) {
        return ResponseEntity.ok(geographyService.getProvincesGeoJsonByCountrySlug(slug));
    }

    // ── Geo-Data Lazy Loading ──────────────────────────────────────────────────

    @Operation(summary = "Tìm kiếm vùng địa lý theo khoáng sản và khí hậu")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Set<GeoTargetDto>>> searchTargets(
            @RequestParam(required = false) List<String> minerals,
            @RequestParam(required = false) List<String> climates) {
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.searchTargetsByNames(minerals, climates)));
    }

    @Operation(summary = "Lấy dữ liệu khí hậu của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/climates")
    public ResponseEntity<ApiResponse<List<GeoClimate>>> getClimates(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getClimates(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu khoáng sản của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/minerals")
    public ResponseEntity<ApiResponse<List<GeoMineral>>> getMinerals(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getMinerals(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu động/thực vật của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/species")
    public ResponseEntity<ApiResponse<List<GeoSpecies>>> getSpecies(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("Thành công", geoDataService.getSpecies(targetType, targetId)));
    }

    @Operation(summary = "Lấy dữ liệu thống kê lịch sử của một vùng")
    @GetMapping("/entities/{targetType}/{slug}/statistics")
    public ResponseEntity<ApiResponse<List<GeoStatistic>>> getStatistics(
            @PathVariable TargetType targetType,
            @PathVariable String slug,
            @RequestParam(required = false) Integer startYear,
            @RequestParam(required = false) Integer endYear) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(
                ApiResponse.ok("Thành công", geoDataService.getStatistics(targetType, targetId, startYear, endYear)));
    }

    @GetMapping("/provinces/{slug}/population-density")
    public ResponseEntity<String> getProvincePopulationDensity(@PathVariable("slug") String slug) {
        String geoJson = geographyService.getProvincePopulationDensity(slug);

        return ResponseEntity.ok()
                // Explicitly set the content type to JSON so the frontend parses it correctly
                .header("Content-Type", "application/json")
                .body(geoJson);
    }
}
```

## src/main/java/com/pawspath/features/earth/controller/GeographyController.java

```java
package com.pawspath.features.earth.controller;

import com.pawspath.features.earth.service.EarthGeographyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/geography")
@Tag(name = "Geography", description = "Public APIs for Geography Data")
@RequiredArgsConstructor
public class GeographyController {

    private final EarthGeographyService geographyService;

    @Operation(summary = "Get population density GeoJSON by province slug")
    @GetMapping(value = "/provinces/{slug}/population-density", produces = org.springframework.http.MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getProvincePopulationDensityBySlug(@PathVariable("slug") String slug) {
        String geoJson = geographyService.getPopulationDensityGeoJsonBySlug(slug);
        return ResponseEntity.ok(geoJson);
    }
}
```

## src/main/java/com/pawspath/features/earth/dto/GeoTargetDto.java

```java
package com.pawspath.features.earth.dto;

import com.pawspath.features.earth.entity.TargetType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeoTargetDto {
    private TargetType targetType;
    private UUID targetId;
}
```

## src/main/java/com/pawspath/features/earth/dto/ProvinceDto.java

```java
package com.pawspath.features.earth.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProvinceDto {
    private UUID id;
    private String code;
    private String name;
    private String slug;
    private Double centerLat;
    private Double centerLng;
    private String boundingBox;
    private String mapLayerId;
    private Long population;
}
```

## src/main/java/com/pawspath/features/earth/entity/Continent.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import org.locationtech.jts.geom.MultiPolygon;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "continents")
@Getter
@Setter
public class Continent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;

    @Column(name = "geom")
    private MultiPolygon geom;
}
```

## src/main/java/com/pawspath/features/earth/entity/Country.java

```java
package com.pawspath.features.earth.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.locationtech.jts.geom.MultiPolygon;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "countries")
@Getter
@Setter
public class Country {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "continent_id", nullable = false)
    private Continent continent;

    @Column(nullable = false, unique = true, length = 2)
    private String iso2;

    @Column(nullable = false, unique = true, length = 3)
    private String iso3;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;

    @Column(name = "geom")
    private MultiPolygon geom;
}
```

## src/main/java/com/pawspath/features/earth/entity/GeoClimate.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_climates", indexes = {
    @Index(name = "idx_geo_climates_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoClimate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "climate_id", nullable = false)
    private LuClimate climate;
}
```

## src/main/java/com/pawspath/features/earth/entity/GeoMineral.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_minerals", indexes = {
    @Index(name = "idx_geo_minerals_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoMineral {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "mineral_id", nullable = false)
    private LuMineral mineral;
}
```

## src/main/java/com/pawspath/features/earth/entity/GeoSpecies.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_species", indexes = {
    @Index(name = "idx_geo_species_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoSpecies {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "species_id", nullable = false)
    private LuSpecies species;
}
```

## src/main/java/com/pawspath/features/earth/entity/GeoStatistic.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_statistics", indexes = {
    @Index(name = "idx_geo_statistics_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoStatistic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Column(name = "year", nullable = false)
    private Integer year;

    @Column(name = "population")
    private Long population;

    @Column(name = "gdp")
    private Double gdp;

    @Column(name = "forest_area")
    private Double forestArea;
}
```

## src/main/java/com/pawspath/features/earth/entity/LuClimate.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_climates")
@Getter
@Setter
public class LuClimate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(name = "color_code", length = 20)
    private String colorCode;

    @Column(columnDefinition = "TEXT")
    private String description;
}
```

## src/main/java/com/pawspath/features/earth/entity/LuMineral.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_minerals")
@Getter
@Setter
public class LuMineral {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(name = "icon_url", length = 500)
    private String iconUrl;

    @Column(columnDefinition = "TEXT")
    private String description;
}
```

## src/main/java/com/pawspath/features/earth/entity/LuSpecies.java

```java
package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_species")
@Getter
@Setter
public class LuSpecies {

    public enum SpeciesType {
        FLORA, FAUNA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private SpeciesType type;

    @Column(name = "icon_url", length = 500)
    private String iconUrl;

    @Column(columnDefinition = "TEXT")
    private String description;
}
```

## src/main/java/com/pawspath/features/earth/entity/Province.java

```java
package com.pawspath.features.earth.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.locationtech.jts.geom.MultiPolygon;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "provinces")
@Getter
@Setter
public class Province {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;

    @Column(name = "geom")
    private MultiPolygon geom;

    @Column(name = "population")
    private Long population;
}
```

## src/main/java/com/pawspath/features/earth/entity/TargetType.java

```java
package com.pawspath.features.earth.entity;

public enum TargetType {
    CONTINENT,
    COUNTRY,
    PROVINCE
}
```

## src/main/java/com/pawspath/features/earth/repository/ContinentRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Continent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContinentRepository extends JpaRepository<Continent, UUID> {
    Optional<Continent> findBySlug(String slug);
}
```

## src/main/java/com/pawspath/features/earth/repository/CountryRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CountryRepository extends JpaRepository<Country, UUID> {
    Optional<Country> findBySlug(String slug);

    List<Country> findByContinentId(UUID continentId);

    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', c.slug,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(c.geom, 0.05))::jsonb,
                        'properties', jsonb_build_object(
                            'name', c.name,
                            'iso2', c.iso2,
                            'iso3', c.iso3
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM countries c
            WHERE c.continent_id = :continentId AND c.geom IS NOT NULL
            """, nativeQuery = true)
    String getCountriesGeoJsonByContinentId(@Param("continentId") UUID continentId);
}
```

## src/main/java/com/pawspath/features/earth/repository/GeoClimateRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoClimate;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoClimateRepository extends JpaRepository<GeoClimate, UUID> {
    List<GeoClimate> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoClimate g WHERE g.climate.id IN :climateIds")
    List<GeoTargetDto> findTargetsByClimateIds(@Param("climateIds") List<UUID> climateIds);
}
```

## src/main/java/com/pawspath/features/earth/repository/GeoMineralRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoMineral;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoMineralRepository extends JpaRepository<GeoMineral, UUID> {
    List<GeoMineral> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoMineral g WHERE g.mineral.id IN :mineralIds")
    List<GeoTargetDto> findTargetsByMineralIds(@Param("mineralIds") List<UUID> mineralIds);
}
```

## src/main/java/com/pawspath/features/earth/repository/GeoSpeciesRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoSpecies;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoSpeciesRepository extends JpaRepository<GeoSpecies, UUID> {
    List<GeoSpecies> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
}
```

## src/main/java/com/pawspath/features/earth/repository/GeoStatisticRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoStatistic;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoStatisticRepository extends JpaRepository<GeoStatistic, UUID> {
    List<GeoStatistic> findByTargetTypeAndTargetIdOrderByYearAsc(TargetType targetType, UUID targetId);
    List<GeoStatistic> findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(TargetType targetType, UUID targetId, int startYear, int endYear);
}
```

## src/main/java/com/pawspath/features/earth/repository/LuClimateRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuClimate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuClimateRepository extends JpaRepository<LuClimate, UUID> {
    java.util.List<LuClimate> findByNameIn(java.util.List<String> names);
}
```

## src/main/java/com/pawspath/features/earth/repository/LuMineralRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuMineral;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuMineralRepository extends JpaRepository<LuMineral, UUID> {
    java.util.List<LuMineral> findByNameIn(java.util.List<String> names);
}
```

## src/main/java/com/pawspath/features/earth/repository/LuSpeciesRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuSpecies;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuSpeciesRepository extends JpaRepository<LuSpecies, UUID> {
}
```

## src/main/java/com/pawspath/features/earth/repository/ProvinceRepository.java

```java
package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Province;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProvinceRepository extends JpaRepository<Province, UUID> {
    Optional<Province> findBySlug(String slug);

    List<Province> findByCountryId(UUID countryId);

    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', p.slug,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(p.geom, 0.01))::jsonb,
                        'properties', jsonb_build_object(
                            'name', p.name,
                            'code', p.code
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM provinces p
            JOIN countries c ON p.country_id = c.id
            WHERE c.slug = :countrySlug AND p.geom IS NOT NULL
            """, nativeQuery = true)
    String getProvincesGeoJsonByCountrySlug(@Param("countrySlug") String countrySlug);

    // ─── Phase 2: Population Density Grid GeoJSON ───────────────────────────
    @Query(value = """
            SELECT jsonb_build_object(
                'type', 'FeatureCollection',
                'features', COALESCE(jsonb_agg(
                    jsonb_build_object(
                        'type', 'Feature',
                        'id', pg.id,
                        'geometry', ST_AsGeoJSON(ST_SimplifyPreserveTopology(pg.geom, 0.001))::jsonb,
                        'properties', jsonb_build_object(
                            'density_val', pg.density_val
                        )
                    )
                ), '[]'::jsonb)
            )::text
            FROM population_grid pg
            JOIN provinces p ON pg.province_id = p.id
            WHERE p.slug = :provinceSlug AND pg.geom IS NOT NULL
            """, nativeQuery = true)
    String getPopulationDensityGeoJson(@Param("provinceSlug") String provinceSlug);

    @Query(value = """
        SELECT jsonb_build_object(
            'type', 'FeatureCollection',
            'features', COALESCE(jsonb_agg(
                jsonb_build_object(
                    'type', 'Feature',
                    'geometry', ST_AsGeoJSON(mv.geom)::jsonb,
                    'properties', jsonb_build_object('density_val', mv.density_val)
                )
            ), '[]'::jsonb)
        )::text
        FROM mv_province_population_density mv
        WHERE mv.slug = :slug
    """, nativeQuery = true)
    String getPopulationDensityGeoJsonBySlug(@Param("slug") String slug);
}
```

## src/main/java/com/pawspath/features/earth/service/EarthGeoDataService.java

```java
package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import com.pawspath.features.earth.dto.GeoTargetDto;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeoDataService {

    private final GeoClimateRepository geoClimateRepository;
    private final GeoMineralRepository geoMineralRepository;
    private final GeoSpeciesRepository geoSpeciesRepository;
    private final GeoStatisticRepository geoStatisticRepository;
    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuClimateRepository luClimateRepository;

    public UUID resolveTargetId(TargetType targetType, String slug) {
        return switch (targetType) {
            case CONTINENT -> continentRepository.findBySlug(slug)
                    .map(Continent::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy châu lục với slug: " + slug));
            case COUNTRY -> countryRepository.findBySlug(slug)
                    .map(Country::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy quốc gia với slug: " + slug));
            case PROVINCE -> provinceRepository.findBySlug(slug)
                    .map(Province::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException
                            .notFound("Không tìm thấy tỉnh/bang với slug: " + slug));
        };
    }

    public Set<GeoTargetDto> searchTargetsByNames(List<String> mineralNames, List<String> climateNames) {
        List<UUID> mineralIds = null;
        if (mineralNames != null && !mineralNames.isEmpty()) {
            mineralIds = luMineralRepository.findByNameIn(mineralNames).stream()
                    .map(LuMineral::getId)
                    .toList();
            // FIX: If names were provided but no IDs were found, the search must fail
            // immediately
            if (mineralIds.isEmpty())
                return new HashSet<>();
        }

        List<UUID> climateIds = null;
        if (climateNames != null && !climateNames.isEmpty()) {
            climateIds = luClimateRepository.findByNameIn(climateNames).stream()
                    .map(LuClimate::getId)
                    .toList();
            // FIX: Fast-fail for climates as well
            if (climateIds.isEmpty())
                return new HashSet<>();
        }

        return searchTargets(mineralIds, climateIds);
    }

    public List<GeoClimate> getClimates(TargetType targetType, UUID targetId) {
        return geoClimateRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoMineral> getMinerals(TargetType targetType, UUID targetId) {
        return geoMineralRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoSpecies> getSpecies(TargetType targetType, UUID targetId) {
        return geoSpeciesRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoStatistic> getStatistics(TargetType targetType, UUID targetId, Integer startYear, Integer endYear) {
        if (startYear != null && endYear != null) {
            return geoStatisticRepository.findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(targetType, targetId,
                    startYear, endYear);
        }
        return geoStatisticRepository.findByTargetTypeAndTargetIdOrderByYearAsc(targetType, targetId);
    }

    public Set<GeoTargetDto> searchTargets(List<UUID> mineralIds, List<UUID> climateIds) {
        Set<GeoTargetDto> results = new HashSet<>();
        boolean hasMinerals = mineralIds != null && !mineralIds.isEmpty();
        boolean hasClimates = climateIds != null && !climateIds.isEmpty();

        if (!hasMinerals && !hasClimates) {
            return results;
        }

        Set<GeoTargetDto> mineralTargets = null;
        if (hasMinerals) {
            mineralTargets = new HashSet<>(geoMineralRepository.findTargetsByMineralIds(mineralIds));
        }

        Set<GeoTargetDto> climateTargets = null;
        if (hasClimates) {
            climateTargets = new HashSet<>(geoClimateRepository.findTargetsByClimateIds(climateIds));
        }

        if (hasMinerals && hasClimates) {
            mineralTargets.retainAll(climateTargets); // This intersection logic is excellent!
            return mineralTargets;
        } else if (hasMinerals) {
            return mineralTargets;
        } else {
            return climateTargets;
        }
    }
}
```

## src/main/java/com/pawspath/features/earth/service/EarthGeographyService.java

```java
package com.pawspath.features.earth.service;

import com.pawspath.features.earth.dto.ProvinceDto;
import com.pawspath.features.earth.entity.Continent;
import com.pawspath.features.earth.entity.Country;
import com.pawspath.features.earth.entity.Province;
import com.pawspath.features.earth.repository.ContinentRepository;
import com.pawspath.features.earth.repository.CountryRepository;
import com.pawspath.features.earth.repository.ProvinceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeographyService {

    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;

    public List<Continent> getAllContinents() {
        return continentRepository.findAll();
    }

    public List<Country> getCountriesByContinentSlug(String continentSlug) {
        return continentRepository.findBySlug(continentSlug)
                .map(continent -> countryRepository.findByContinentId(continent.getId()))
                .orElse(List.of());
    }

    // ── UPDATED TO MAP TO DTO ──
    public List<ProvinceDto> getProvincesByCountrySlug(String countrySlug) {
        return countryRepository.findBySlug(countrySlug)
                .map(country -> provinceRepository.findByCountryId(country.getId()).stream()
                        .map(province -> ProvinceDto.builder()
                                .id(province.getId())
                                .code(province.getCode())
                                .name(province.getName())
                                .slug(province.getSlug())
                                .centerLat(province.getCenterLat())
                                .centerLng(province.getCenterLng())
                                .boundingBox(province.getBoundingBox())
                                .mapLayerId(province.getMapLayerId())
                                .population(province.getPopulation())
                                .build())
                        .toList())
                .orElse(List.of());
    }

    public String getProvincesGeoJsonByCountrySlug(String countrySlug) {
        return provinceRepository.getProvincesGeoJsonByCountrySlug(countrySlug);
    }

    public String getCountriesGeoJsonByContinentSlug(String continentSlug) {
        return continentRepository.findBySlug(continentSlug)
                .map(continent -> countryRepository.getCountriesGeoJsonByContinentId(continent.getId()))
                .orElse("{\"type\": \"FeatureCollection\", \"features\": []}");
    }

    /**
     * Fetches the population density grid as a GeoJSON string for a specific
     * province.
     */
    public String getProvincePopulationDensity(String provinceSlug) {
        String geoJson = provinceRepository.getPopulationDensityGeoJson(provinceSlug);

        // Fallback to an empty FeatureCollection if no data exists yet
        if (geoJson == null || geoJson.trim().isEmpty()) {
            return "{\"type\":\"FeatureCollection\",\"features\":[]}";
        }

        return geoJson;
    }

    public String getPopulationDensityGeoJsonBySlug(String slug) {
        String geoJson = provinceRepository.getPopulationDensityGeoJsonBySlug(slug);

        if (geoJson == null || geoJson.trim().isEmpty()) {
            return "{\"type\":\"FeatureCollection\",\"features\":[]}";
        }

        return geoJson;
    }
}
```

## src/main/java/com/pawspath/features/earth/service/EarthMasterDataService.java

```java
package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.LuClimate;
import com.pawspath.features.earth.entity.LuMineral;
import com.pawspath.features.earth.entity.LuSpecies;
import com.pawspath.features.earth.repository.LuClimateRepository;
import com.pawspath.features.earth.repository.LuMineralRepository;
import com.pawspath.features.earth.repository.LuSpeciesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthMasterDataService {
    
    private final LuClimateRepository luClimateRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuSpeciesRepository luSpeciesRepository;

    public List<LuClimate> getAllClimates() {
        return luClimateRepository.findAll();
    }

    public List<LuMineral> getAllMinerals() {
        return luMineralRepository.findAll();
    }

    public List<LuSpecies> getAllSpecies() {
        return luSpeciesRepository.findAll();
    }
}
```

## src/main/java/com/pawspath/features/user/controller/UserController.java

```java
package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User", description = "Quản lý học sinh và liên kết phụ huynh")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    // ── Student management ─────────────────────────────────────────────────────

    /**
     * Parent tự tạo tài khoản cho con.
     * Link Parent-Student sẽ là ACTIVE ngay sau khi tạo.
     * Giới hạn tối đa 5 con mỗi Parent.
     */
    @Operation(summary = "Tạo tài khoản học sinh (Parent tạo cho con)")
    @PreAuthorize("hasRole('PARENT') or hasRole('SCHOOL_ADMIN')")
    @PostMapping("/students")
    public ResponseEntity<ApiResponse<StudentResponse>> createStudent(
            @Validated @RequestBody StudentCreateRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        StudentResponse r = userService.createStudent(req, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo tài khoản học sinh thành công", r));
    }

    // ── Parent link flow ───────────────────────────────────────────────────────

    /**
     * Parent link với con do TRƯỜNG tạo, bằng cách nhập verificationCode do Trường cấp.
     * Sau khi nhập đúng mã → link ACTIVE ngay.
     */
    @Operation(summary = "Parent liên kết với học sinh do Trường tạo (nhập mã xác nhận từ Trường)")
    @PreAuthorize("hasRole('PARENT')")
    @PostMapping("/links")
    public ResponseEntity<ApiResponse<String>> linkParentToSchoolStudent(
            @Validated @RequestBody LinkParentRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(userService.linkParent(req, parentId));
    }

    // ── Password reset ─────────────────────────────────────────────────────────

    @Operation(summary = "Đặt lại mật khẩu học sinh (Parent hoặc School Admin thực hiện)")
    @PreAuthorize("hasAnyRole('PARENT', 'SCHOOL_ADMIN', 'ADMIN')")
    @PostMapping("/students/{studentId}/reset-password")
    public ResponseEntity<ApiResponse<String>> resetStudentPassword(
            @PathVariable UUID studentId,
            @RequestBody String newPassword,
            @AuthenticationPrincipal UserDetails principal) {

        UUID operatorId = resolveUserId(principal);
        return ResponseEntity.ok(userService.resetStudentPassword(studentId, newPassword, operatorId));
    }

    // ── Helper ─────────────────────────────────────────────────────────────────

    /**
     * Phân giải UUID của người dùng hiện tại từ principal.
     * JWT subject luôn là UUID (set trong AuthService.buildAuthResponse).
     * Fallback tra DB theo email/username nếu principal trả về dạng khác.
     */
    private UUID resolveUserId(UserDetails principal) {
        if (principal == null) return null;
        try {
            return UUID.fromString(principal.getUsername());
        } catch (IllegalArgumentException e) {
            String identifier = principal.getUsername();
            return userRepository.findByEmail(identifier)
                    .or(() -> userRepository.findByUsername(identifier))
                    .map(User::getId)
                    .orElse(null);
        }
    }
}
```

## src/main/java/com/pawspath/features/user/dto/LinkParentRequest.java

```java
package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;

public class LinkParentRequest {
    @NotBlank
    private String username;
    @NotBlank
    private String verificationCode;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
}

```

## src/main/java/com/pawspath/features/user/dto/ParentRegisterRequest.java

```java
package com.pawspath.features.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ParentRegisterRequest {

    @NotBlank
    @Size(min = 2, max = 255)
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8)
    private String password;

    @NotBlank
    private String relationshipType;

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRelationshipType() { return relationshipType; }
    public void setRelationshipType(String relationshipType) { this.relationshipType = relationshipType; }
}

```

## src/main/java/com/pawspath/features/user/dto/StudentCreateRequest.java

```java
package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class StudentCreateRequest {

    @NotBlank
    private String fullName;

    @NotNull
    private Integer birthYear;

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
}

```

## src/main/java/com/pawspath/features/user/dto/StudentResponse.java

```java
package com.pawspath.features.user.dto;

import java.util.UUID;

public class StudentResponse {
    private UUID id;
    private String username;
    private String fullName;
    private Integer birthYear;
    private String temporaryPassword;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
    public String getTemporaryPassword() { return temporaryPassword; }
    public void setTemporaryPassword(String temporaryPassword) { this.temporaryPassword = temporaryPassword; }
}

```

## src/main/java/com/pawspath/features/user/entity/ParentStudentLink.java

```java
package com.pawspath.features.user.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "parent_student_links")
public class ParentStudentLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "parent_id", nullable = false)
    private UUID parentId;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "verification_code")
    private String verificationCode;

    @Column(name = "status")
    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Entity identity should be based on the DB id only, not all fields.
    // This avoids the hashCode/equals instability @Data causes on JPA entities.
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ParentStudentLink that)) return false;
        return id != null && id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
```

## src/main/java/com/pawspath/features/user/entity/StudentProfile.java

```java
package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class StudentProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @jakarta.persistence.OneToOne
    @jakarta.persistence.MapsId
    @jakarta.persistence.JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "birth_year", nullable = false)
    private Integer birthYear;

    @Column(name = "age_bracket")
    private String ageBracket;

    @Column(name = "avatar_code")
    private String avatarCode;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
    public String getAgeBracket() { return ageBracket; }
    public void setAgeBracket(String ageBracket) { this.ageBracket = ageBracket; }
    public String getAvatarCode() { return avatarCode; }
    public void setAvatarCode(String avatarCode) { this.avatarCode = avatarCode; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public com.pawspath.features.auth.entity.User getUser() { return user; }
    public void setUser(com.pawspath.features.auth.entity.User user) { this.user = user; }
}

```

## src/main/java/com/pawspath/features/user/entity/UserProfile.java

```java
package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "user_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "relationship_type")
    private String relationshipType;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

}

```

## src/main/java/com/pawspath/features/user/repository/ParentStudentLinkRepository.java

```java
package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.ParentStudentLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ParentStudentLinkRepository extends JpaRepository<ParentStudentLink, Long> {

    // Dùng trong linkParent() — check Student đã có Parent ACTIVE chưa
    boolean existsByStudentIdAndStatus(UUID studentId, String status);

    // Dùng trong linkParent() — check Parent đang theo dõi mấy Student
    long countByParentIdAndStatus(UUID parentId, String status);

    // Dùng trong linkParent() — tìm link theo studentId + verificationCode
    Optional<ParentStudentLink> findByStudentIdAndVerificationCode(UUID studentId, String verificationCode);

    // Dùng trong resetStudentPassword() — check Parent có quyền reset không
    boolean existsByParentIdAndStudentIdAndStatus(UUID parentId, UUID studentId, String status);

    // Dùng trong confirmLink() — check Student chưa có Parent ACTIVE
    // (đã có bằng existsByStudentIdAndStatus)

    // Lấy danh sách Student mà Parent đang theo dõi
    java.util.List<ParentStudentLink> findByParentIdAndStatus(UUID parentId, String status);

    // Lấy link PENDING của Student (để hiển thị notification)
    java.util.List<ParentStudentLink> findByStudentIdAndStatus(UUID studentId, String status);
}
```

## src/main/java/com/pawspath/features/user/repository/StudentProfileRepository.java

```java
package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, UUID> {
}

```

## src/main/java/com/pawspath/features/user/repository/UserProfileRepository.java

```java
package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
}

```

## src/main/java/com/pawspath/features/user/service/UserService.java

```java
package com.pawspath.features.user.service;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.entity.ParentStudentLink;
import com.pawspath.features.user.entity.StudentProfile;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final PasswordEncoder passwordEncoder;

    /** Số con tối đa một Parent được quản lý. */
    private static final int MAX_CHILDREN_PER_PARENT = 5;

    // ── Tạo học sinh ──────────────────────────────────────────────────────────

    /**
     * Tạo tài khoản Student.
     * - Nếu người tạo là PARENT: link ACTIVE ngay, không cần mã xác nhận.
     * - Nếu người tạo là SCHOOL: link sẽ do Parent kích hoạt sau bằng verificationCode.
     * - Áp dụng giới hạn MAX_CHILDREN_PER_PARENT = 5 với Parent.
     */
    @Transactional
    public StudentResponse createStudent(StudentCreateRequest req, String createdByIdentifier) {
        // Generate username từ họ tên (loại bỏ dấu tiếng Việt)
        String base = req.getFullName().toLowerCase()
                .replaceAll("[àáạảãâầấậẩẫăằắặẳẵ]", "a")
                .replaceAll("[èéẹẻẽêềếệểễ]", "e")
                .replaceAll("[ìíịỉĩ]", "i")
                .replaceAll("[òóọỏõôồốộổỗơờớợởỡ]", "o")
                .replaceAll("[ùúụủũưừứựửữ]", "u")
                .replaceAll("[ỳýỵỷỹ]", "y")
                .replaceAll("[đ]", "d")
                .replaceAll("\\s+", ".");
        String username    = base + "." + (int) (Math.random() * 9000 + 1000);
        String tempPassword = "Tmp@" + (int) (Math.random() * 90000 + 10000);

        User student = new User();
        student.setEmail(null);
        student.setUsername(username);
        student.setPassword(passwordEncoder.encode(tempPassword));
        student.setRole(User.Role.STUDENT);
        student.setMustChangePassword(true);
        student.setActive(true);

        // Xác định người tạo
        final UUID[] creatorId       = {null};
        final boolean[] isParent     = {false};

        if (createdByIdentifier != null && !createdByIdentifier.isBlank()) {
            userRepository.findByEmail(createdByIdentifier)
                    .or(() -> userRepository.findByUsername(createdByIdentifier))
                    .ifPresent(creator -> {
                        boolean parentCreating = creator.getRole() == User.Role.PARENT;
                        student.setManagedByType(parentCreating ? "PARENT" : "SCHOOL");
                        student.setManagedById(creator.getId());
                        student.setConsentGivenBy(creator.getId());
                        student.setConsentGivenAt(LocalDateTime.now());
                        creatorId[0]   = creator.getId();
                        isParent[0]    = parentCreating;
                    });
        }

        // Kiểm tra giới hạn số con (chỉ với Parent)
        if (isParent[0] && creatorId[0] != null) {
            long activeCount = parentStudentLinkRepository.countByParentIdAndStatus(creatorId[0], "ACTIVE");
            if (activeCount >= MAX_CHILDREN_PER_PARENT) {
                throw new AppException(
                        HttpStatus.BAD_REQUEST,
                        "MAX_CHILDREN_EXCEEDED",
                        "Bạn đã đạt giới hạn " + MAX_CHILDREN_PER_PARENT + " học sinh. Không thể tạo thêm."
                );
            }
        }

        userRepository.save(student);

        // Tạo StudentProfile
        int age = Year.now().getValue() - req.getBirthYear();
        StudentProfile profile = new StudentProfile();
        profile.setUserId(student.getId());
        profile.setFullName(req.getFullName());
        profile.setBirthYear(req.getBirthYear());
        profile.setAgeBracket(age <= 12 ? "11-12" : "13-14");
        studentProfileRepository.save(profile);

        // Parent tự tạo → link ACTIVE ngay (không cần mã xác nhận)
        if (isParent[0] && creatorId[0] != null) {
            ParentStudentLink link = new ParentStudentLink();
            link.setParentId(creatorId[0]);
            link.setStudentId(student.getId());
            link.setStatus("ACTIVE");
            link.setVerificationCode(null);
            link.setCreatedAt(LocalDateTime.now());
            parentStudentLinkRepository.save(link);
        }

        StudentResponse r = new StudentResponse();
        r.setId(student.getId());
        r.setUsername(username);
        r.setFullName(req.getFullName());
        r.setBirthYear(req.getBirthYear());
        r.setTemporaryPassword(tempPassword);
        return r;
    }

    // ── Link Parent với con do Trường tạo ─────────────────────────────────────

    /**
     * Parent nhập verificationCode do Trường cấp để liên kết với học sinh.
     * Link sẽ ACTIVE ngay — không cần Student xác nhận thêm.
     */
    @Transactional
    public ApiResponse<String> linkParent(LinkParentRequest req, UUID parentId) {
        if (parentId == null) {
            return ApiResponse.fail("Không xác định được Parent");
        }

        User student = userRepository.findByUsername(req.getUsername()).orElse(null);
        if (student == null || student.getRole() != User.Role.STUDENT) {
            return ApiResponse.fail("Không tìm thấy học sinh với username: " + req.getUsername());
        }

        if (parentStudentLinkRepository.existsByStudentIdAndStatus(student.getId(), "ACTIVE")) {
            return ApiResponse.fail("Học sinh này đã có phụ huynh đang theo dõi");
        }

        long parentLinkCount = parentStudentLinkRepository.countByParentIdAndStatus(parentId, "ACTIVE");
        if (parentLinkCount >= MAX_CHILDREN_PER_PARENT) {
            return ApiResponse.fail("Bạn đã đạt giới hạn " + MAX_CHILDREN_PER_PARENT + " học sinh theo dõi");
        }

        if (req.getVerificationCode() == null || req.getVerificationCode().isBlank()) {
            return ApiResponse.fail("Cần nhập mã xác nhận do Trường cấp để liên kết với học sinh do Trường tạo");
        }

        ParentStudentLink existing = parentStudentLinkRepository
                .findByStudentIdAndVerificationCode(student.getId(), req.getVerificationCode())
                .orElse(null);
        if (existing == null) {
            return ApiResponse.fail("Mã xác nhận không đúng hoặc đã hết hạn");
        }

        existing.setParentId(parentId);
        existing.setStatus("ACTIVE");
        parentStudentLinkRepository.save(existing);

        return ApiResponse.ok("Liên kết với học sinh thành công", "ACTIVE");
    }

    // ── Đặt lại mật khẩu học sinh ─────────────────────────────────────────────

    @Transactional
    public ApiResponse<String> resetStudentPassword(UUID studentId, String newPassword, UUID operatorId) {
        if (operatorId == null) {
            return ApiResponse.fail("Không xác định được người thực hiện");
        }
        if (newPassword == null || newPassword.length() < 8) {
            return ApiResponse.fail("Mật khẩu mới phải ít nhất 8 ký tự");
        }

        User student = userRepository.findById(studentId).orElse(null);
        if (student == null || student.getRole() != User.Role.STUDENT) {
            return ApiResponse.fail("Không tìm thấy học sinh");
        }

        User operator = userRepository.findById(operatorId).orElse(null);
        if (operator == null) {
            return ApiResponse.fail("Không xác định được người thực hiện");
        }

        boolean hasPermission = switch (operator.getRole()) {
            case ADMIN -> true;
            case PARENT -> parentStudentLinkRepository
                    .existsByParentIdAndStudentIdAndStatus(operatorId, studentId, "ACTIVE");
            case SCHOOL_ADMIN ->
                // TODO: kiểm tra học sinh thuộc trường của School Admin khi có module School
                    false;
            default -> false;
        };

        if (!hasPermission) {
            return ApiResponse.fail("Bạn không có quyền đặt lại mật khẩu cho học sinh này");
        }

        student.setPassword(passwordEncoder.encode(newPassword));
        student.setMustChangePassword(false);
        userRepository.save(student);

        return ApiResponse.ok("Đặt lại mật khẩu thành công", "OK");
    }
}
```

## src/main/resources/application.yml

```yml
# ── Cấu hình chung ───────────────────────────────────────────────────────────
spring:
  application:
    name: pawspath-backend

  datasource:
    url: jdbc:postgresql://${DB_HOST:postgres}:${DB_PORT:5432}/${POSTGRES_DB:pawspath_db}
    username: ${POSTGRES_USER:postgres}
    password: ${POSTGRES_PASSWORD:123}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 2
      connection-timeout: 30000

  jpa:
    open-in-view: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true

  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true

server:
  port: 8080

# ── JWT ───────────────────────────────────────────────────────────────────────
jwt:
  secret: ${JWT_SECRET:pawspath-default-secret-key-must-change-in-production-256bits}
  expiration-ms: ${JWT_EXPIRATION_MS:86400000}       # 24 giờ
  refresh-expiration-ms: ${JWT_REFRESH_MS:604800000} # 7 ngày

# ── Actuator (healthcheck cho Docker) ────────────────────────────────────────
management:
  endpoints:
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      show-details: when-authorized

# ── AI Module URL ─────────────────────────────────────────────────────────────
ai:
  module:
    url: ${AI_MODULE_URL:}   # Để trống = tắt tính năng AI

# ── Swagger ───────────────────────────────────────────────────────────────────
springdoc:
  api-docs:
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
    enabled: true
    tags-sorter: alpha
    operations-sorter: alpha
  packages-to-scan: com.pawspath.features
  paths-to-match: /api/**

---
# ── Profile: dev ──────────────────────────────────────────────────────────────
spring:
  config:
    activate:
      on-profile: dev
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: true

logging:
  level:
    com.pawspath: DEBUG
    org.hibernate.SQL: DEBUG

---
# ── Profile: prod ─────────────────────────────────────────────────────────────
spring:
  config:
    activate:
      on-profile: prod
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

springdoc:
  swagger-ui:
    enabled: false   # Tắt Swagger ở production
  api-docs:
    enabled: false

logging:
  level:
    com.pawspath: INFO
```

## src/main/resources/db/migration/V10__create_precomputed_density_layer.sql

```sql
-- V10__create_precomputed_density_layer.sql

-- 1. Create the empty physical table for the cache
CREATE TABLE IF NOT EXISTS mv_province_population_density (
    slug VARCHAR(255),
    density_val INT,
    geom GEOMETRY(MultiPolygon, 4326)
);

-- 2. Add indexes so the API can query this cached table in milliseconds
CREATE INDEX IF NOT EXISTS idx_mv_prov_density_slug ON mv_province_population_density (slug);
CREATE INDEX IF NOT EXISTS idx_mv_prov_density_geom ON mv_province_population_density USING GIST (geom);
```

## src/main/resources/db/migration/V1_1__init_schema.sql

```sql
-- V1__init_schema.sql
-- Khởi tạo extensions và bảng users

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "postgis"; 

CREATE TABLE IF NOT EXISTS users (
                                     id                  UUID         NOT NULL DEFAULT uuid_generate_v4(),
    email               VARCHAR(255),                          -- NULL cho STUDENT
    username            VARCHAR(50)  UNIQUE,                   -- chỉ dùng cho STUDENT
    password            VARCHAR(255) NOT NULL,
    role                VARCHAR(50)  NOT NULL DEFAULT 'STUDENT',
    -- STUDENT | PARENT | SCHOOL_ADMIN | TEACHER | ADMIN
    is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
    must_change_password BOOLEAN     NOT NULL DEFAULT FALSE,
    mfa_enabled         BOOLEAN      NOT NULL DEFAULT FALSE,
    managed_by_type     VARCHAR(10),                           -- PARENT | SCHOOL (chỉ STUDENT)
    managed_by_id       UUID,                                  -- FK tới parent user.id hoặc school.id
    consent_given_by    UUID,                                  -- user_id của người tạo account Student
    consent_given_at    TIMESTAMP,
    refresh_token           VARCHAR(512),                      -- lưu hashed refresh token hiện tại
    refresh_token_expiry    TIMESTAMP,                         -- thời điểm hết hạn
    is_refresh_token_revoked BOOLEAN     NOT NULL DEFAULT FALSE, -- đã bị thu hồi chưa
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email     UNIQUE (email),
    CONSTRAINT uq_users_username  UNIQUE (username),

    -- email bắt buộc với PARENT/SCHOOL_ADMIN/TEACHER/ADMIN
    -- username bắt buộc với STUDENT
    -- enforce ở application layer vì SQL CHECK không đủ linh hoạt với role-based logic
    CONSTRAINT chk_identity CHECK (
(email IS NOT NULL AND username IS NULL)    -- non-student
    OR
(username IS NOT NULL AND email IS NULL)    -- student
    )
    );

CREATE INDEX IF NOT EXISTS idx_users_email    ON users (email)    WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_username ON users (username) WHERE username IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_role     ON users (role);

        COMMENT ON TABLE  users                    IS 'Bảng người dùng hệ thống — tất cả roles';
        COMMENT ON COLUMN users.email              IS 'Bắt buộc với PARENT/SCHOOL_ADMIN/TEACHER/ADMIN. NULL với STUDENT';
        COMMENT ON COLUMN users.username           IS 'Bắt buộc với STUDENT (format: ten.ho.XXXX). NULL với non-student';
        COMMENT ON COLUMN users.managed_by_type    IS 'PARENT hoặc SCHOOL — chỉ áp dụng với STUDENT';
        COMMENT ON COLUMN users.managed_by_id      IS 'FK tới users.id (parent) hoặc schools.id — chỉ áp dụng với STUDENT';
        COMMENT ON COLUMN users.consent_given_by   IS 'user_id của Guardian/School Admin đã tạo account này';
```

## src/main/resources/db/migration/V2__add_profile_and_link.sql

```sql
-- V2__add_profiles_and_links.sql
-- student_profiles, user_profiles, parent_student_links

-- ── student_profiles — chỉ cho STUDENT ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_profiles (
                                                user_id     UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name   VARCHAR(100) NOT NULL,
    birth_year  INTEGER      NOT NULL,
    -- Chỉ lưu năm sinh, không lưu ngày tháng đầy đủ (data minimization)
    age_bracket VARCHAR(10),
    -- Computed/cached: '11-12' hoặc '13-14' — dùng để filter nội dung
    avatar_code VARCHAR(30),
    -- Mã avatar preset — không cho upload ảnh thật
    updated_at  TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  student_profiles            IS 'Profile của STUDENT — không chứa email hay SĐT';
        COMMENT ON COLUMN student_profiles.birth_year IS 'Chỉ lưu năm sinh, không lưu ngày tháng đầy đủ';
        COMMENT ON COLUMN student_profiles.age_bracket IS 'Cached: 11-12 hoặc 13-14, dùng cho age-gated content';

-- ── user_profiles — cho PARENT, SCHOOL_ADMIN, TEACHER, ADMIN ──────────────────
CREATE TABLE IF NOT EXISTS user_profiles (
                                             user_id           UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name         VARCHAR(100) NOT NULL,
    phone_number      VARCHAR(15),
    relationship_type VARCHAR(20),
    -- Chỉ áp dụng với PARENT: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER
    updated_at        TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  user_profiles                   IS 'Profile của PARENT/SCHOOL_ADMIN/TEACHER/ADMIN';
        COMMENT ON COLUMN user_profiles.relationship_type IS 'PARENT only: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER';

-- ── parent_student_links — quan hệ Parent ↔ Student ──────────────────────────
-- Tên bảng dùng "parent" theo quy ước internal của dự án
CREATE TABLE IF NOT EXISTS parent_student_links (
                                                    id                BIGSERIAL    PRIMARY KEY,
                                                    parent_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id        UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_code VARCHAR(32),
    -- Student chia sẻ code này cho Parent để link
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | REJECTED | INACTIVE
    created_at        TIMESTAMP    NOT NULL DEFAULT NOW(),

    -- 1 cặp parent-student chỉ có 1 record
    CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id)
    );

-- 1 Student chỉ có 1 Parent ACTIVE tại 1 thời điểm
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_one_parent
    ON parent_student_links (student_id)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_psl_parent_id  ON parent_student_links (parent_id);
CREATE INDEX IF NOT EXISTS idx_psl_student_id ON parent_student_links (student_id);

        COMMENT ON TABLE  parent_student_links                   IS 'Quan hệ Parent theo dõi Student — tối đa 2 Student mỗi Parent';
        COMMENT ON COLUMN parent_student_links.verification_code IS 'Student tạo code để chia sẻ cho Parent link vào';
        COMMENT ON COLUMN parent_student_links.status            IS 'PENDING: chờ Student confirm | ACTIVE: đang theo dõi | REJECTED/INACTIVE: không hoạt động';
```

## src/main/resources/db/migration/V3__add_schools_and_school_students.sql

```sql
-- V3__add_schools_and_school_students.sql

-- ── schools ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schools (
                                       id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id      UUID         NOT NULL REFERENCES users(id),
    -- User có role = SCHOOL_ADMIN sở hữu record này
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    -- Email domain của trường (vd: truongx.edu.vn)
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address       TEXT,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_schools_owner ON schools (owner_id);

        COMMENT ON TABLE  schools        IS 'Thông tin trường học / trung tâm';
        COMMENT ON COLUMN schools.domain IS 'Email domain, dùng để validate khi tạo account Student qua trường';

-- ── school_students — quan hệ School ↔ Student ────────────────────────────────
CREATE TABLE IF NOT EXISTS school_students (
                                               id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id             UUID        NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    student_id            UUID        NOT NULL REFERENCES users(id)   ON DELETE CASCADE,

    -- ── Thông tin lớp học ──────────────────────────────────────────────────────
    student_code          VARCHAR(50),
    -- Mã học sinh do trường tự đặt
    class_name            VARCHAR(100),
    grade                 VARCHAR(20),
    academic_year         VARCHAR(10) NOT NULL,
    -- "2025-2026" — bắt buộc, phân tách lịch sử theo năm học

    -- ── Trạng thái ─────────────────────────────────────────────────────────────
    status                VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | INACTIVE
    account_origin        VARCHAR(20) NOT NULL,
    -- SELF_REGISTERED: Student tự đăng ký trước, trường invite vào
    -- SCHOOL_CREATED : Trường tạo account bằng email/SĐT học sinh/phụ huynh

    -- ── Workspace control ──────────────────────────────────────────────────────
    class_workspace_locked BOOLEAN    NOT NULL DEFAULT FALSE,
    -- TRUE khi school subscription EXPIRED → chỉ khóa Class Workspace
    -- KHÔNG ảnh hưởng đến users.is_active hay Personal Workspace

    enrolled_at           TIMESTAMP,
    -- Thời điểm chuyển sang ACTIVE

    CONSTRAINT uq_school_student_year UNIQUE (school_id, student_id, academic_year)
    -- Cho phép cùng student, cùng trường nhưng khác năm học (lịch sử chuyển trường)
    );

-- 1 Student chỉ ACTIVE ở 1 trường trong cùng 1 năm học
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_active_school
    ON school_students (student_id, academic_year)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_ss_school_id   ON school_students (school_id);
CREATE INDEX IF NOT EXISTS idx_ss_student_id  ON school_students (student_id);
CREATE INDEX IF NOT EXISTS idx_ss_academic_yr ON school_students (academic_year);

        COMMENT ON TABLE  school_students                        IS 'Quan hệ School quản lý Student theo lớp và năm học';
        COMMENT ON COLUMN school_students.account_origin         IS 'SELF_REGISTERED: invite flow | SCHOOL_CREATED: tạo mới bằng email/SĐT học sinh';
        COMMENT ON COLUMN school_students.class_workspace_locked IS 'TRUE khi school subscription hết hạn — chỉ ảnh hưởng Class Workspace, không khóa login';
```

## src/main/resources/db/migration/V4__add_plan_and_subscriptions.sql

```sql
-- V4__add_plans_and_subscriptions.sql

-- ── plans — catalog gói cước ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS plans (
                                     id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                VARCHAR(50)    NOT NULL,
    -- Mã định danh: FREE | PREMIUM_MONTHLY | PREMIUM_YEARLY | SCHOOL
    target_audience     VARCHAR(10)    NOT NULL,
    -- PERSONAL | SCHOOL
    name                VARCHAR(100)   NOT NULL,
    description         TEXT,
    price               DECIMAL(12,2)  NOT NULL DEFAULT 0,
    currency            VARCHAR(5)     NOT NULL DEFAULT 'VND',
    billing_cycle       VARCHAR(10)    NOT NULL DEFAULT 'MONTHLY',
    -- MONTHLY | YEARLY | ONCE | FREE

    -- ── Quotas ────────────────────────────────────────────────────────────────
    max_students        INT            NOT NULL DEFAULT 1,
    -- -1 = không giới hạn (gói SCHOOL)
    max_linked_students INT            NOT NULL DEFAULT 2,
    -- Số Student tối đa 1 Parent được theo dõi
    storage_limit_mb    INT            NOT NULL DEFAULT 100,

    -- ── Feature flags — schema cứng ───────────────────────────────────────────
    -- Keys bắt buộc: ai_report, export_excel, custom_branding,
    --                priority_support, api_access, class_workspace
    features            JSONB          NOT NULL DEFAULT '{}',

    is_active           BOOLEAN        NOT NULL DEFAULT TRUE,
    -- FALSE = ngừng bán mới, user cũ vẫn giữ nguyên (Grandfathering)
    created_at          TIMESTAMP      NOT NULL DEFAULT NOW()
    );

-- Seed data theo giá thực tế
INSERT INTO plans (code, target_audience, name, price, billing_cycle,
                   max_students, max_linked_students, storage_limit_mb, features)
VALUES
    ('FREE',            'PERSONAL', 'Miễn phí',       0,          'FREE',
     1, 2, 100,
     '{"ai_report":false,"export_excel":false,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_MONTHLY', 'PERSONAL', 'Premium Tháng',  149000,     'MONTHLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_YEARLY',  'PERSONAL', 'Premium Năm',    1490000,    'YEARLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('SCHOOL',          'SCHOOL',   'School Pack',    50000000,   'YEARLY',
     -1, 0, 100000,
     '{"ai_report":true,"export_excel":true,"custom_branding":true,"priority_support":true,"api_access":true,"class_workspace":true}')
    ON CONFLICT DO NOTHING;

-- ── subscriptions — gói đang dùng ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
                                             id                UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id          UUID          NOT NULL,
    -- users.id (Student) hoặc schools.id (School)
    owner_type        VARCHAR(10)   NOT NULL,
    -- USER | SCHOOL
    plan_id           UUID          NOT NULL REFERENCES plans(id),
    price_at_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
    -- Snapshot giá lúc mua → Grandfathering

    status            VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE',
    -- ACTIVE | EXPIRED | CANCELLED

    auto_renew        BOOLEAN       NOT NULL DEFAULT TRUE,
    retry_count       INT           NOT NULL DEFAULT 0,
    -- Số lần retry thanh toán thất bại (tối đa 3)
    last_retry_at     TIMESTAMP,

    cancelled_at      TIMESTAMP,
    -- NULL = chưa hủy. Khi hủy: status vẫn ACTIVE đến expired_at (dùng hết kỳ)

    started_at        TIMESTAMP     NOT NULL DEFAULT NOW(),
    expired_at        TIMESTAMP,
    -- NULL = FREE plan không hết hạn

    created_at        TIMESTAMP     NOT NULL DEFAULT NOW()
    );

-- Mỗi owner chỉ có 1 subscription ACTIVE
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscription_active
    ON subscriptions (owner_id, owner_type)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_sub_owner    ON subscriptions (owner_id, owner_type);
CREATE INDEX IF NOT EXISTS idx_sub_plan     ON subscriptions (plan_id);
CREATE INDEX IF NOT EXISTS idx_sub_expires  ON subscriptions (expired_at) WHERE status = 'ACTIVE';

-- ── subscription_history — audit trail ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscription_history (
                                                    id              BIGSERIAL    PRIMARY KEY,
                                                    subscription_id UUID         NOT NULL REFERENCES subscriptions(id),
    plan_id         UUID         NOT NULL REFERENCES plans(id),
    action          VARCHAR(20)  NOT NULL,
    -- CREATED | UPGRADED | DOWNGRADED | RENEWED | CANCELLED | EXPIRED
    price_paid      DECIMAL(12,2) NOT NULL DEFAULT 0,
    note            TEXT,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
    );

-- ── payment_transactions — lịch sử thanh toán ────────────────────────────────
CREATE TABLE IF NOT EXISTS payment_transactions (
                                                    id                      UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id         UUID         NOT NULL REFERENCES subscriptions(id),
    owner_id                UUID         NOT NULL,
    -- Denormalize để query nhanh
    amount                  DECIMAL(12,2) NOT NULL,
    currency                VARCHAR(5)   NOT NULL DEFAULT 'VND',
    payment_method          VARCHAR(20),
    -- VNPAY | MOMO | STRIPE | BANK_TRANSFER | FREE
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | SUCCESS | FAILED | REFUNDED
    gateway_transaction_id  VARCHAR(255),
    -- Mã giao dịch từ payment gateway để đối soát
    gateway_response        JSONB,
    -- Raw response từ gateway (debug/audit)
    paid_at                 TIMESTAMP,
    created_at              TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_pt_subscription ON payment_transactions (subscription_id);
CREATE INDEX IF NOT EXISTS idx_pt_owner        ON payment_transactions (owner_id);
CREATE INDEX IF NOT EXISTS idx_pt_status       ON payment_transactions (status);
```

## src/main/resources/db/migration/V5__add_earth_schema.sql

```sql
-- =============================================================================
-- V6__add_earth_schema.sql — Khởi tạo cấu trúc bảng cho tính năng Bản đồ (Earth CMS)
-- =============================================================================

-- ── Nhánh 1: Core Geography (Địa lý cốt lõi) ─────────────────────────────────

CREATE TABLE continents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326)
);
CREATE INDEX idx_continents_geom ON continents USING GIST (geom);

CREATE TABLE countries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    continent_id UUID NOT NULL REFERENCES continents(id),
    iso2 VARCHAR(2) UNIQUE NOT NULL,
    iso3 VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326) -- <--- ADD SPATIAL DATA RIGHT INTO CORE
);
CREATE INDEX idx_countries_geom ON countries USING GIST (geom);

CREATE TABLE provinces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID NOT NULL REFERENCES countries(id),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255),
    geom geometry(MultiPolygon, 4326) -- <--- ADD SPATIAL DATA RIGHT INTO CORE
);
CREATE INDEX idx_provinces_geom ON provinces USING GIST (geom);

-- ── Nhánh 2: Advanced Geo-Data DBML (Từ điển gốc & Đa hình) ────────────────

-- 2.1 Bảng Master Data (Từ điển Lookup)
CREATE TABLE lu_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    color_code VARCHAR(20),
    description TEXT
);

CREATE TABLE lu_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    icon_url VARCHAR(500),
    description TEXT
);

CREATE TABLE lu_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'FLORA' hoặc 'FAUNA'
    icon_url VARCHAR(500),
    description TEXT
);

-- 2.2 Bảng Junction (Liên kết đa hình)
-- target_type sẽ chứa 'CONTINENT', 'COUNTRY', hoặc 'PROVINCE'
CREATE TABLE geo_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    climate_id UUID NOT NULL REFERENCES lu_climates(id)
);
CREATE INDEX idx_geo_climates_target ON geo_climates(target_type, target_id);

CREATE TABLE geo_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    mineral_id UUID NOT NULL REFERENCES lu_minerals(id)
);
CREATE INDEX idx_geo_minerals_target ON geo_minerals(target_type, target_id);

CREATE TABLE geo_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    species_id UUID NOT NULL REFERENCES lu_species(id)
);
CREATE INDEX idx_geo_species_target ON geo_species(target_type, target_id);

-- 2.3 Time-series Data (Lịch sử thống kê)
CREATE TABLE geo_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    year INT NOT NULL,
    population BIGINT,
    gdp DOUBLE PRECISION,
    forest_area DOUBLE PRECISION
);
CREATE INDEX idx_geo_statistics_target ON geo_statistics(target_type, target_id);
```

## src/main/resources/db/migration/V6__seed_earth_data.sql

```sql
-- V6__seed_earth_data.sql

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM continents LIMIT 1) THEN

        -- 1. Seed Dictionaries
        INSERT INTO lu_climates (id, name, color_code, description) VALUES
            ('c1111111-1111-1111-1111-111111111111', 'Nhiệt đới gió mùa', '#FF5733', 'Khí hậu nhiệt đới với mùa mưa và mùa khô rõ rệt.');

        INSERT INTO lu_minerals (id, name, icon_url, description) VALUES
            ('b1111111-1111-1111-1111-111111111111', 'Bauxite', 'icons/bauxite.png', 'Quặng nhôm chính.'),
            ('b2222222-2222-2222-2222-222222222222', 'Cà phê', 'icons/coffee.png', 'Cây công nghiệp lâu năm, đặc sản Tây Nguyên.');

        INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
            ('f1111111-1111-1111-1111-111111111111', 'Voi Bản Đôn', 'FAUNA', 'icons/elephant.png', 'Biểu tượng của Tây Nguyên, Việt Nam.');

        -- 2. Seed Continents
        INSERT INTO continents (id, code, name, slug, center_lat, center_lng) VALUES
            ('a1111111-1111-1111-1111-111111111111', 'AS', 'Châu Á', 'chau-a', 34.0479, 100.6197);

        -- 3. Seed Countries (Injecting Vietnam here so the Province script can find it!)
        INSERT INTO countries (id, continent_id, iso2, iso3, name, slug, center_lat, center_lng, geom)
        SELECT 
            uuid_generate_v4(),
            (SELECT id FROM continents LIMIT 1), 
            'VN', 
            'VNM', 
            'Vietnam', 
            'viet-nam', 
            14.0583, 
            108.2772, 
            wkb_geometry
        FROM temp_countries 
        WHERE adm0_a3 = 'VNM'
        ON CONFLICT (iso2) DO NOTHING;

        -- 4. Seed 34 Provinces Dynamically
        INSERT INTO provinces (id, country_id, code, name, slug, center_lat, center_lng, geom)   
        SELECT
            uuid_generate_v4(), 
            (SELECT id FROM countries WHERE iso2 = 'VN' LIMIT 1), -- Look up by ISO2 code
            'VN-' || UPPER(SUBSTRING(province_name FROM 1 FOR 2)) || '-' || ROW_NUMBER() OVER (ORDER BY province_name), 
            province_name,
            LOWER(REPLACE(province_name, ' ', '-')), 
            ST_Y(ST_Centroid(geom)), 
            ST_X(ST_Centroid(geom)), 
            geom 
        FROM vietnam_provinces_2025;

    END IF;
END $$;
```

## src/main/resources/db/migration/V7__add_population_to_provinces.sql

```sql
-- V8__add_population_to_provinces.sql

-- 1. Ensure the column exists
ALTER TABLE provinces ADD COLUMN IF NOT EXISTS population BIGINT DEFAULT 0;

-- 2. Seed the population data matching the exact diacritic-hyphen slug convention
UPDATE provinces SET population = 14002598 WHERE slug = 'hồ-chí-minh';
UPDATE provinces SET population = 8807523  WHERE slug = 'hà-nội';
UPDATE provinces SET population = 4952238  WHERE slug = 'an-giang';
UPDATE provinces SET population = 4664124  WHERE slug = 'hải-phòng';
UPDATE provinces SET population = 4491408  WHERE slug = 'đồng-nai';
UPDATE provinces SET population = 4412264  WHERE slug = 'ninh-bình';
UPDATE provinces SET population = 4370046  WHERE slug = 'đồng-tháp';
UPDATE provinces SET population = 4324783  WHERE slug = 'thanh-hóa';
UPDATE provinces SET population = 4257581  WHERE slug = 'vĩnh-long';
UPDATE provinces SET population = 4199824  WHERE slug = 'cần-thơ';
UPDATE provinces SET population = 4022638  WHERE slug = 'phú-thọ';
UPDATE provinces SET population = 3872999  WHERE slug = 'lâm-đồng';
UPDATE provinces SET population = 3831694  WHERE slug = 'nghệ-an';
UPDATE provinces SET population = 3619433  WHERE slug = 'bắc-ninh';
UPDATE provinces SET population = 3583693  WHERE slug = 'gia-lai';
UPDATE provinces SET population = 3567943  WHERE slug = 'hưng-yên';
UPDATE provinces SET population = 3346853  WHERE slug = 'đắk-lắk';
UPDATE provinces SET population = 3254170  WHERE slug = 'tây-ninh';
UPDATE provinces SET population = 3065628  WHERE slug = 'đà-nẵng';
UPDATE provinces SET population = 2606672  WHERE slug = 'cà-mau';
UPDATE provinces SET population = 2243554  WHERE slug = 'khánh-hòa';
UPDATE provinces SET population = 2161755  WHERE slug = 'quảng-ngãi';
UPDATE provinces SET population = 1870845  WHERE slug = 'quảng-trị';
UPDATE provinces SET population = 1865270  WHERE slug = 'tuyên-quang';
UPDATE provinces SET population = 1799489  WHERE slug = 'thái-nguyên';
UPDATE provinces SET population = 1778785  WHERE slug = 'lào-cai';
UPDATE provinces SET population = 1622901  WHERE slug = 'hà-tĩnh';
UPDATE provinces SET population = 1497447  WHERE slug = 'quảng-ninh';
UPDATE provinces SET population = 1432986  WHERE slug = 'huế';
UPDATE provinces SET population = 1404587  WHERE slug = 'sơn-la';
UPDATE provinces SET population = 881384   WHERE slug = 'lạng-sơn';
UPDATE provinces SET population = 673091   WHERE slug = 'điện-biên';
UPDATE provinces SET population = 573119   WHERE slug = 'cao-bằng';
UPDATE provinces SET population = 512601   WHERE slug = 'lai-châu';
```

## src/main/resources/db/migration/V8__create_population_grid.sql

```sql
CREATE TABLE population_grid (
    id BIGSERIAL PRIMARY KEY,
    province_id UUID REFERENCES provinces(id) ON DELETE CASCADE,
    density_val INT NOT NULL, -- Population count inside this tiny cell
    geom GEOMETRY(Polygon, 4326) NOT NULL
);

-- Crucial for sub-second performance when querying spatial data
CREATE INDEX idx_population_grid_geom ON population_grid USING gist(geom);
CREATE INDEX idx_population_grid_province ON population_grid(province_id);
```

## src/main/resources/db/migration/V9__add_unaccent_and_clean_province_slugs.sql

```sql
-- V9__add_unaccent_and_clean_province_slugs.sql

-- 1. Enable the unaccent extension (Flyway runs as postgres user so it has permission)
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 2. Create the function that cleans the text
CREATE OR REPLACE FUNCTION generate_clean_slug()
RETURNS TRIGGER AS $$
BEGIN
    -- Convert to lowercase, strip accents, fix the 'đ', and replace spaces/symbols with hyphens
    NEW.slug := REGEXP_REPLACE(
        LOWER(REPLACE(REPLACE(unaccent(NEW.name), 'đ', 'd'), 'Đ', 'd')), 
        '[^a-z0-9]+', '-', 'g'
    );
    -- Trim any trailing hyphens
    NEW.slug := TRIM(BOTH '-' FROM NEW.slug);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Attach the function to your provinces table
DROP TRIGGER IF EXISTS trigger_auto_slug ON provinces;

CREATE TRIGGER trigger_auto_slug
BEFORE INSERT OR UPDATE OF name ON provinces
FOR EACH ROW
EXECUTE FUNCTION generate_clean_slug();

-- 4. FORCE UPDATE EXISTING DATA
-- By updating the name to itself, we force the trigger to fire on all 33 existing rows,
-- instantly converting 'hồ-chí-minh' to 'ho-chi-minh' across the entire database!
UPDATE provinces SET name = name;
```

## src/test/java/com/pawspath/BackendServiceApplicationTests.java

```java
package com.pawspath;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class BackendServiceApplicationTests {

	@Test
	void contextLoads() {
	}

}
```

