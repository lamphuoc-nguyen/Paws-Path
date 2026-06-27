# Source: `docs/DockerGuide.md`

````markdown
# Docker — Hướng dẫn sử dụng & Đồng bộ dữ liệu

## 1. Yêu cầu cài đặt

| Công cụ | Phiên bản tối thiểu | Tải về |
|---|---|---|
| Docker Desktop | 24.x trở lên | https://www.docker.com/products/docker-desktop |
| Docker Compose | V2 (tích hợp sẵn trong Docker Desktop) | Đi kèm Docker Desktop |
| Git | 2.x | https://git-scm.com |

Kiểm tra sau khi cài:

```bash
docker --version          # Docker version 24.x.x
docker compose version    # Docker Compose version v2.x.x
```

---

## 2. Cấu trúc Docker trong project

```
my-project/
├── frontend-app/
│   ├── Dockerfile            # Multi-stage: node build → nginx serve
│   └── nginx.conf
├── backend-service/
│   └── Dockerfile            # Multi-stage: maven build → JRE run
├── ai-module/
│   └── Dockerfile            # Python slim + model weights
└── docker/
    ├── docker-compose.yml        # Dev: tất cả service
    ├── docker-compose.prod.yml   # Prod: override cho production
    └── postgres/
        └── init.sql              # Script khởi tạo DB lần đầu
```

---

## 3. File `.env` — Biến môi trường

Tạo file `.env` trong thư mục `docker/` (copy từ `.env.example`):

```bash
cp docker/.env.example docker/.env
```

Nội dung `docker/.env`:

```env
# PostgreSQL
POSTGRES_DB=myproject_db
POSTGRES_USER=myproject_user
POSTGRES_PASSWORD=SuperSecretPassword123!

# Backend
SPRING_PROFILES_ACTIVE=dev
JWT_SECRET=your-jwt-secret-key-at-least-256-bits
AI_MODULE_URL=http://ai-module:8000

# Frontend
VITE_API_BASE_URL=http://localhost:8080/api
```

> **Quan trọng:** Không commit file `.env` vào Git. Đảm bảo `.env` đã có trong `.gitignore`.

---

## 4. `docker-compose.yml` (Dev)

```yaml
# docker/docker-compose.yml
version: '3.9'

networks:
  app-network:
    driver: bridge

volumes:
  postgres_data:
  model_weights:       # Volume riêng cho model AI

services:

  # ── PostgreSQL ──────────────────────────────────────
  postgres:
    image: postgres:16-alpine
    container_name: myproject-postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    ports:
      - "5432:5432"
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # ── Backend (Spring Boot) ───────────────────────────
  backend:
    build:
      context: ../backend-service
      dockerfile: Dockerfile
    container_name: myproject-backend
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE:-dev}
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/${POSTGRES_DB}
      SPRING_DATASOURCE_USERNAME: ${POSTGRES_USER}
      SPRING_DATASOURCE_PASSWORD: ${POSTGRES_PASSWORD}
      AI_MODULE_URL: ${AI_MODULE_URL}
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "8080:8080"
    networks:
      - app-network
    depends_on:
      postgres:
        condition: service_healthy   # Chỉ start khi Postgres sẵn sàng
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health"]
      interval: 15s
      timeout: 10s
      retries: 5

  # ── AI Module (FastAPI) ─────────────────────────────
  ai-module:
    build:
      context: ../ai-module
      dockerfile: Dockerfile
    container_name: myproject-ai
    restart: unless-stopped
    volumes:
      - model_weights:/app/models   # Persist model weights qua restart
    ports:
      - "8000:8000"
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 15s
      timeout: 10s
      retries: 5

  # ── Frontend (React + Nginx) ────────────────────────
  frontend:
    build:
      context: ../frontend-app
      dockerfile: Dockerfile
      args:
        VITE_API_BASE_URL: ${VITE_API_BASE_URL:-http://localhost:8080/api}
    container_name: myproject-frontend
    restart: unless-stopped
    ports:
      - "3000:80"
    networks:
      - app-network
    depends_on:
      backend:
        condition: service_healthy
```

---

## 5. `docker-compose.prod.yml` (Production Override)

```yaml
# docker/docker-compose.prod.yml
# Dùng kết hợp: docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

version: '3.9'

services:
  postgres:
    restart: always
    # Không expose port 5432 ra ngoài trong prod
    ports: []

  backend:
    restart: always
    environment:
      SPRING_PROFILES_ACTIVE: prod
    # Không expose 8080 trực tiếp — đi qua Nginx reverse proxy

  ai-module:
    restart: always
    ports: []    # Chỉ backend gọi nội bộ, không expose ra ngoài

  frontend:
    restart: always
    ports:
      - "80:80"
      - "443:443"
```

---

## 6. Các lệnh Docker thường dùng

### Khởi động toàn bộ stack

```bash
# Chạy từ thư mục docker/
cd docker/

# Build và start tất cả service (chạy lần đầu hoặc sau khi thay đổi code)
docker compose up --build -d

# Start lại (không build lại)
docker compose up -d

# Xem log tất cả service
docker compose logs -f

# Xem log một service cụ thể
docker compose logs -f backend
docker compose logs -f ai-module
```

### Dừng và xóa

```bash
# Dừng tất cả (giữ nguyên data)
docker compose down

# Dừng và xóa volumes (MẤT DATA — cẩn thận!)
docker compose down -v

# Chỉ dừng một service
docker compose stop backend
```

### Build lại một service cụ thể

```bash
# Khi chỉ thay đổi code backend, không cần build lại toàn bộ
docker compose up --build backend -d

# Tương tự cho frontend
docker compose up --build frontend -d
```

### Kiểm tra trạng thái

```bash
# Xem tất cả container đang chạy
docker compose ps

# Xem resource usage (CPU, RAM)
docker stats

# Xem health status
docker inspect myproject-backend | grep -A 10 '"Health"'
```

### Truy cập vào container

```bash
# Shell vào backend
docker exec -it myproject-backend sh

# Shell vào postgres (chạy psql)
docker exec -it myproject-postgres psql -U myproject_user -d myproject_db

# Shell vào ai-module
docker exec -it myproject-ai bash
```

---

## 7. Đồng bộ dữ liệu PostgreSQL

### 7.1 Backup database

```bash
# Backup toàn bộ database ra file .sql
docker exec myproject-postgres pg_dump \
  -U myproject_user \
  -d myproject_db \
  --format=plain \
  --no-owner \
  > backup/backup_$(date +%Y%m%d_%H%M%S).sql

# Backup dạng nén (nhỏ hơn nhiều)
docker exec myproject-postgres pg_dump \
  -U myproject_user \
  -d myproject_db \
  --format=custom \
  > backup/backup_$(date +%Y%m%d_%H%M%S).dump
```

### 7.2 Restore database

```bash
# Restore từ file .sql
docker exec -i myproject-postgres psql \
  -U myproject_user \
  -d myproject_db \
  < backup/backup_20240101_120000.sql

# Restore từ file .dump (dạng custom)
docker exec -i myproject-postgres pg_restore \
  -U myproject_user \
  -d myproject_db \
  --clean \
  --if-exists \
  < backup/backup_20240101_120000.dump
```

### 7.3 Đồng bộ dữ liệu giữa môi trường Dev → Staging

```bash
# Bước 1: Backup từ dev
docker exec myproject-postgres pg_dump \
  -U myproject_user myproject_db \
  --format=custom > /tmp/dev_export.dump

# Bước 2: Copy file sang máy staging
scp /tmp/dev_export.dump user@staging-server:/tmp/dev_export.dump

# Bước 3: Restore trên staging
ssh user@staging-server
docker exec -i myproject-postgres pg_restore \
  -U myproject_user \
  -d myproject_db \
  --clean --if-exists \
  < /tmp/dev_export.dump
```

### 7.4 Script backup tự động (cron job)

Tạo file `docker/postgres/backup.sh`:

```bash
#!/bin/bash
# Chạy hàng ngày lúc 2:00 AM
# Thêm vào crontab: 0 2 * * * /path/to/backup.sh

BACKUP_DIR="/var/backups/myproject"
DATE=$(date +%Y%m%d_%H%M%S)
KEEP_DAYS=7   # Giữ backup trong 7 ngày

mkdir -p "$BACKUP_DIR"

# Tạo backup mới
docker exec myproject-postgres pg_dump \
  -U "${POSTGRES_USER}" \
  -d "${POSTGRES_DB}" \
  --format=custom \
  > "${BACKUP_DIR}/backup_${DATE}.dump"

echo "[$(date)] Backup thành công: backup_${DATE}.dump"

# Xóa backup cũ hơn KEEP_DAYS ngày
find "$BACKUP_DIR" -name "*.dump" -mtime +${KEEP_DAYS} -delete
echo "[$(date)] Đã dọn backup cũ hơn ${KEEP_DAYS} ngày"
```

```bash
chmod +x docker/postgres/backup.sh

# Thêm vào crontab
crontab -e
# Thêm dòng: 0 2 * * * /path/to/my-project/docker/postgres/backup.sh
```

### 7.5 Khởi tạo schema lần đầu (`init.sql`)

```sql
-- docker/postgres/init.sql
-- File này chạy tự động khi container Postgres khởi tạo lần đầu (khi volume trống)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";   -- Hỗ trợ full-text search tiếng Việt

-- Tạo schema riêng nếu cần
-- CREATE SCHEMA IF NOT EXISTS app;

-- Các bảng sẽ được tạo bởi Hibernate (spring.jpa.hibernate.ddl-auto=update)
-- hoặc Flyway/Liquibase migration
```

---

## 8. Quản lý model AI (`ai-module/models/`)

File model `.pth`, `.onnx` không được commit vào Git (kích thước lớn).

### Tùy chọn 1: Docker Volume (đơn giản nhất)

Model được mount vào container qua volume `model_weights`, persist qua các lần restart.

```bash
# Copy model vào volume sau khi train xong
docker cp ai-module/models/best_model.pth myproject-ai:/app/models/

# Kiểm tra
docker exec myproject-ai ls -lh /app/models/
```

### Tùy chọn 2: Git LFS (cho team nhỏ)

```bash
# Cài Git LFS
git lfs install

# Track file model
git lfs track "ai-module/models/*.pth"
git lfs track "ai-module/models/*.onnx"

# Add .gitattributes
git add .gitattributes
git commit -m "chore: add Git LFS tracking for model files"

# Push model
git add ai-module/models/best_model.pth
git commit -m "feat: add trained model v1.0"
git push  # Tự động upload qua LFS
```

### Tùy chọn 3: AWS S3 / Cloudflare R2 (Production)

```bash
# Download model khi deploy (thêm vào Dockerfile hoặc entrypoint.sh)
aws s3 cp s3://your-bucket/models/best_model.pth /app/models/best_model.pth

# Upload model sau khi train
aws s3 cp ai-module/models/best_model.pth s3://your-bucket/models/best_model.pth
```

---

## 9. Workflow phát triển hàng ngày

```bash
# Sáng: Pull code mới và start
git pull origin main
cd docker/
docker compose up -d

# Kiểm tra tất cả service đã healthy chưa
docker compose ps

# Trong ngày: Xem log khi debug
docker compose logs -f backend

# Khi sửa code backend, build lại chỉ backend
docker compose up --build backend -d

# Tối: Dừng
docker compose down
```

---

## 10. Xử lý sự cố thường gặp

### Port đã bị chiếm

```bash
# Tìm process đang dùng port 8080
lsof -i :8080        # macOS/Linux
netstat -ano | findstr :8080   # Windows

# Đổi port trong docker-compose.yml nếu cần
ports:
  - "8081:8080"   # map port 8081 máy host → 8080 container
```

### Container không start được — kiểm tra log

```bash
docker compose logs backend --tail=50
docker compose logs postgres --tail=20
```

### Postgres lỗi "role does not exist"

```bash
# Xóa volume và tạo lại từ đầu
docker compose down -v
docker compose up -d
# init.sql sẽ chạy lại tự động
```

### Backend không kết nối được Postgres

```bash
# Kiểm tra Postgres có healthy không
docker compose ps postgres

# Test kết nối thủ công
docker exec myproject-backend \
  nc -zv postgres 5432
```

### Hết dung lượng Docker

```bash
# Xem dung lượng
docker system df

# Dọn dẹp image, container, volume không dùng
docker system prune -f

# Dọn cả volume không dùng (cẩn thận)
docker system prune --volumes -f
```
````
