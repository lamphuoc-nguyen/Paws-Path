# Kiến trúc hệ thống (System Architecture)

## Tổng quan

Hệ thống gồm 3 thành phần được container hóa bằng Docker. NPC AI được backend kết nối trực tiếp tới Google Gemini; API key chỉ tồn tại ở backend.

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
│                     │──────── HTTPS ──────────────▶ Google Gemini API
└─────────────────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│   (port 5432)   │
└─────────────────┘
```

## Vai trò từng service

| Service | Công nghệ | Cổng | Vai trò |
|---|---|---|---|
| `frontend-app` | React + TypeScript + Nginx | 3000 | Giao diện người dùng |
| `backend-service` | Spring Boot (Java 21) | 8080 | API trung tâm, business logic |
| `postgres` | PostgreSQL 16 | 5432 | Lưu trữ dữ liệu |
| Google Gemini | External HTTPS API | 443 | Phản hồi NPC Mai |

## Nguyên tắc thiết kế
- Thiết kế theo kiến trúc Feature.
- **Frontend** chỉ giao tiếp với **Backend** (không gọi thẳng Gemini hay DB).
- **Backend** giữ `GEMINI_API_KEY`, gọi Gemini khi cần và chỉ trả nội dung cần thiết cho frontend.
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
├── ai-module/                 # Legacy, không được build/chạy bởi ứng dụng
├── docker/
│   ├── docker-compose.yml     # Dev stack
│   ├── docker-compose.prod.yml
│   └── postgres/init.sql
└── docs/
    ├── architecture.md        # File này
    ├── swagger.md             # Hướng dẫn Swagger/OpenAPI
    └── docker-guide.md        # Hướng dẫn Docker & đồng bộ dữ liệu
```
