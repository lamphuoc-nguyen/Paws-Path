# Hướng dẫn chạy Paws-Path bằng Docker (Dev)

Mục tiêu của guide này là chạy **frontend + backend + database** bằng Docker Compose local:

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

> Stack không còn build hoặc chạy `ai-module`; backend gọi Google Gemini trực tiếp.

---

## 1. Yêu cầu cài đặt

- Docker Desktop 24.x+ đang chạy
- Git 2.x+
- Java JDK 21 (chỉ cần nếu bạn muốn chạy/đọc source backend local)
- Terminal: PowerShell, Git Bash, hoặc WSL

---

## 2. Clone source code

```bash
git clone https://github.com/your-org/Paws-Path.git
cd Paws-Path
```

---

## 3. Tạo file `.env` cho Docker Compose

Copy file mẫu:

```bash
cp Paws-Path-Docker/.env.example Paws-Path-Docker/.env
```

Mở `Paws-Path-Docker/.env` và kiểm tra/cập nhật các giá trị chính:

```env
POSTGRES_DB=pawspath_db
POSTGRES_USER=pawspath_user
POSTGRES_PASSWORD=pawspath
JWT_SECRET=your-very-long-random-secret-key-at-least-256-bits
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_MS=604800000
SPRING_PROFILES_ACTIVE=dev
GEMINI_API_KEY=your-google-ai-studio-key
GEMINI_MODEL=gemini-2.5-flash
VITE_API_BASE_URL=http://localhost:8080/api
LOG_LEVEL=info
```

### Ý nghĩa nhanh
- `POSTGRES_*`: thông tin DB của container `postgres`
- `JWT_*`: cấu hình token cho backend
- `GEMINI_API_KEY`: API key Google AI Studio, chỉ được truyền vào backend
- `GEMINI_MODEL`: model Gemini dùng cho NPC Mai
- `VITE_API_BASE_URL`: dùng khi build frontend

> Lưu ý: backend trong Docker sẽ kết nối DB qua service name `postgres`, không dùng `localhost`.

---

## 4. Chạy Docker Desktop

Đảm bảo Docker Desktop đang mở và status là running.

---

## 5. Chạy frontend + backend + database bằng một lệnh

Từ thư mục `Paws-Path-Docker`:

```bash
cd Paws-Path-Docker
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

Lệnh này sẽ:
- tạo/khởi động container `postgres`
- tạo/khởi động container `backend`
- tạo/khởi động container `frontend`
- backend gọi Gemini qua HTTPS, không có container AI riêng

---

## 6. Kiểm tra trạng thái

Xem service nào đang chạy:

```bash
docker compose ps
```

Xem log backend nếu cần debug:

```bash
docker compose logs -f backend
```

Xem log Postgres:

```bash
docker compose logs -f postgres
```

---

## 7. Mở ứng dụng

Khi backend đã sẵn sàng, mở Swagger:

```text
http://localhost:8080/swagger-ui.html
```

---

## 8. Dừng toàn bộ stack

```bash
docker compose down
```

Nếu muốn xóa luôn dữ liệu DB để tạo lại từ đầu:

```bash
docker compose down -v
```

---

## 9. Khi nào cần chạy thêm service khác

### Build lại frontend và backend

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build backend frontend
```

---

## 10. Backup và restore database

> Nên chạy các lệnh này trong **Git Bash** hoặc **WSL** để dùng redirect `>` và `<` thuận tiện hơn.

### Backup

```bash
docker compose exec -T postgres pg_dump -U pawspath_user -d pawspath_db --format=custom > backup/backup.dump
```

### Restore

```bash
docker compose exec -T postgres pg_restore -U pawspath_user -d pawspath_db --clean --if-exists < backup/backup.dump
```

---

## 11. Default account cho dev

| Email | Password | Role |
|---|---|---|
| `admin@pawspath.com` | `Admin@123` | ADMIN |

Tài khoản này được tạo từ `Paws-Path-Docker/postgres/init.sql` khi database khởi tạo lần đầu.

---

## 12. Xử lý sự cố thường gặp

### Lỗi `password authentication failed`

Nguyên nhân thường là mật khẩu trong `.env` không khớp với volume Postgres cũ.

```bash
docker compose down -v
docker compose up -d
```

### Lỗi `Port 5432 already in use`

Có thể Postgres local đang chạy song song với Docker.

- Tắt Postgres local
- Hoặc đổi port local trước khi chạy compose

### Lỗi `Port 8080 already in use`

Backend local hoặc ứng dụng khác đang chiếm port 8080.

- Dừng process đó
- Hoặc đổi port host trong compose nếu cần

### Backend không lên

Kiểm tra log:

```bash
docker compose logs -f backend
```

---

## 13. Tóm tắt nhanh

Chỉ cần nhớ 3 bước:

1. Tạo `Paws-Path-Docker/.env`
2. Vào thư mục `Paws-Path-Docker`
3. Chạy:

```bash
docker compose up -d
```
