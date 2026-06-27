# Kiến trúc hệ thống (System Architecture)

## Tổng quan

Hệ thống gồm 4 thành phần chính được container hóa bằng Docker, giao tiếp qua mạng nội bộ `app-network`.

```
Browser (Client)
     │
     │  HTTPS / HTTP
     ▼
┌─────────────────┐
│  frontend-app   │  React + TypeScript  (port 3000 → nginx :80)
└────────┬────────┘
         │  Axios / REST API
         ▼
┌─────────────────────┐
│  backend-service    │  Spring Boot (port 8080)
│                     │──────── JPA/JDBC ──────────▶ PostgreSQL (port 5432)
│                     │──────── HTTP REST ──────────▶ ai-module  (port 8000)
└─────────────────────┘
         │                         │
         ▼                         ▼
┌─────────────────┐     ┌──────────────────┐
│   PostgreSQL    │     │    ai-module      │
│   (port 5432)   │     │  FastAPI + Model  │
└─────────────────┘     └──────────────────┘
```

## Vai trò từng service

| Service | Công nghệ | Cổng | Vai trò |
|---|---|---|---|
| `frontend-app` | React + TypeScript + Nginx | 3000 | Giao diện người dùng |
| `backend-service` | Spring Boot (Java 21) | 8080 | API trung tâm, business logic |
| `ai-module` | FastAPI (Python 3.11) | 8000 | Inference model AI |
| `postgres` | PostgreSQL 16 | 5432 | Lưu trữ dữ liệu |

## Nguyên tắc thiết kế
- Thiết kế theo kiến trúc Feature.
- **Frontend** chỉ giao tiếp với **Backend** (không gọi thẳng AI module hay DB).
- **Backend** là trung tâm xử lý — nhận request, query DB, gọi AI khi cần, trả kết quả.
- **AI module** là service thuần inference — nhận input, trả prediction, không kết nối DB.
- Mỗi service có `Dockerfile` riêng, build multi-stage để tối ưu image size.
- **Lưu ý:** Setup chưa có db và backend nên tạm thời chạy local, chưa thực hiện chạy docker.
## Cấu trúc thư mục

```
my-project/
├── .github/workflows/         # CI/CD pipelines
├── frontend-app/              # React TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/          # Axios API calls
│   │   ├── hooks/
│   │   ├── types/
│   │   └── utils/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── .env.example
├── backend-service/           # Spring Boot
│   ├── src/main/java/.../
│   │   ├── controller/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   ├── dto/
│   │   ├── config/
│   │   └── exception/
│   ├── Dockerfile
│   └── .env.example
├── ai-module/                 # FastAPI + AI Model
│   ├── src/
│   │   ├── app.py
│   │   ├── train.py
│   │   ├── evaluate.py
│   │   └── predict.py
│   ├── models/                # .gitignore — dùng Git LFS hoặc S3
│   ├── Dockerfile
│   └── .env.example
├── docker/
│   ├── docker-compose.yml     # Dev stack
│   ├── docker-compose.prod.yml
│   └── postgres/init.sql
└── docs/
    ├── architecture.md        # File này
    ├── swagger.md             # Hướng dẫn Swagger/OpenAPI
    └── docker-guide.md        # Hướng dẫn Docker & đồng bộ dữ liệu
```