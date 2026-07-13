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

| Role | Email | Password |
|------|-------|----------|
| Teacher | `teacher_test_2@pawspath.com` | `Password123` |
| Teacher | `teacher@pawspath.com` | `Password123` |
| Student | `an.nguyen.0001` | `password123` |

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
