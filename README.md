# Paws & Path

Educational platform for geography learning with 3D interactive maps.

## Tech Stack

- **Backend**: Spring Boot 3.3, PostgreSQL + PostGIS, Flyway, JWT, WebSocket
- **Frontend**: React 18, TypeScript, Vite, MapLibre GL, Tailwind CSS
- **Database**: PostgreSQL 16 + PostGIS 3.5
- **Testing**: JUnit 5, Rest Assured, Testcontainers

## Quick Start (Docker)

```bash
cd Paws-Path-Docker
docker-compose up -d
```

Access:
- **Frontend**: http://localhost (via Nginx)
- **Backend API**: http://127.0.0.1:8081/api
- **Swagger UI**: http://127.0.0.1:8081/swagger-ui.html

## Local Development

### Backend
```bash
cd backend-service
cp .env.example .env  # Configure DB credentials
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend-app
npm install
npm run dev
```

## Test Credentials

Seeded by the `V21__seed_users_for_all_roles.sql` migration, so they exist on every fresh database:

| Role | Email / Username | Password |
|------|------------------|----------|
| Admin | `admin@pawspath.com` | `password` |
| School admin | `school@pawspath.com` | `password` |
| Teacher | `teacher@pawspath.com` | `password` |
| Parent | `parent@pawspath.com` | `password` |
| Student | `student.demo` | `password` |

A larger demo class (`lan.nguyen@phanboichau.edu.vn`, `an.nguyen.0001`, ...) can be loaded by hand, see
[backend-service/src/main/resources/test-data/README.md](backend-service/src/main/resources/test-data/README.md).

## Test Suite

```bash
cd backend-service
./mvnw test                    # All tests
./mvnw test -Dtest=P0_TeacherFlowTest  # Specific test
```

## Project Structure

```
├── backend-service/     # Spring Boot API
├── frontend-app/        # React + Vite SPA
├── ai-module/           # Legacy AI bridge (not used by the application or Docker)
├── Paws-Path-Docker/    # Docker Compose configs
└── docs/                # Documentation
```
