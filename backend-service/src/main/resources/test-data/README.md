# Test Data: Teacher Seed Data

This folder contains test data for local development and testing.

## Files

- `teacher_seed_data.sql` — Comprehensive seed data for Teacher Portal (Classes, Students, Sessions, Homeworks, Attendances, Feedbacks, 3D Map Activities)

## How to Use

### Prerequisites
- PostgreSQL running locally
- Database `pawspath` created
- Flyway migrations V1–V7 already applied (run the backend once to create schema)

### Apply Seed Data

```bash
# From project root
psql -h localhost -U pawspath -d pawspath -f backend-service/src/main/resources/test-data/teacher_seed_data.sql
```

Or using Docker:
```bash
# If using docker-compose for postgres
docker exec -i pawspath-postgres psql -U pawspath -d pawspath < backend-service/src/main/resources/test-data/teacher_seed_data.sql
```

### What It Creates

| Entity | Count | Details |
|--------|-------|---------|
| School | 1 | "Trường THCS Phan Bội Châu" |
| Teacher | 1 | lan.nguyen@phanboichau.edu.vn (password: password123) |
| Parent | 1 | parent.nguyen@gmail.com (password: password123) |
| Students | 12 | Real profiles + 38 mock for class counts |
| Classes | 3 | Class 6A (28), 6B (25), 6C (30) students |
| Live Sessions | 3 | Active (6A), Ended (6B, 6C) |
| 3D Map Activities | 15+ | VIEW_CLIMATE, CLICK_MINERAL, VIEW_SPECIES |
| Homeworks | 6 | Active: 2, Completed: 3, Draft: 1 |
| Submissions | 100+ | With scores for graded homeworks |
| Attendances | 3 days | With PRESENT/ABSENT_EXCUSED/ABSENT_UNEXCUSED |
| Feedbacks | 4 | KUDOS + REMINDERs |

### Reset & Re-seed

```bash
# 1. Drop & recreate schema (keeps Flyway history)
psql -h localhost -U pawspath -d pawspath -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# 2. Restart backend (Flyway runs V1-V7)

# 3. Re-apply seed data
psql -h localhost -U pawspath -d pawspath -f backend-service/src/main/resources/test-data/teacher_seed_data.sql
```

### Credentials

| Role | Email / Username | Password |
|------|-----------------|----------|
| Teacher | lan.nguyen@phanboichau.edu.vn | password123 |
| Parent | parent.nguyen@gmail.com | password123 |
| Student | an.nguyen.0001 | password123 |

All passwords are BCrypt hashed: `$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcwh7p/2H.P4uS1iKwgOGw5y9iO`