# Tài liệu Kiến trúc Hệ thống (System Architecture)

Tài liệu này mô tả tổng quan về kiến trúc phần mềm, các thành phần chính, luồng giao tiếp và phương pháp triển khai của dự án. Hệ thống được tổ chức theo kiến trúc **Monorepo**, chia cắt rõ ràng giữa giao diện người dùng, máy chủ xử lý nghiệp vụ, khối trí tuệ nhân tạo và hạ tầng cơ sở dữ liệu.

## 1. Công nghệ sử dụng (Tech Stack)

| Thành phần | Công nghệ / Ngôn ngữ | Vai trò chính |
| :--- | :--- | :--- |
| **Frontend** | React, TypeScript, Nginx | Hiển thị giao diện, xử lý tương tác phía client (Type-safe hoàn toàn, không sử dụng JavaScript thuần). |
| **Backend** | Spring Boot, Java, PostgreSQL | Xử lý logic nghiệp vụ, xác thực, giao tiếp cơ sở dữ liệu và điều phối các requests. |
| **AI Module** | Python, FastAPI, Pytest | Huấn luyện mô hình, đánh giá và cung cấp API nội bộ phục vụ dự đoán (Inference). |
| **DevOps** | Docker, GitHub Actions | Container hóa ứng dụng, quản lý môi trường và tự động hóa quy trình CI/CD. |

---

## 2. Thiết kế các Module chính

Hệ thống được chia thành 3 dịch vụ độc lập, chạy trong các container riêng biệt:

### Frontend App (`/frontend-app`)
* **Thiết kế:** Xây dựng dưới dạng Single Page Application (SPA) bằng React và TypeScript.
* **Tương tác API:** Giao tiếp với Backend thông qua thư viện HTTP Client (đặt tại `/services`), sử dụng hệ thống Types/Interfaces chung để đồng bộ dữ liệu.
* **Đóng gói:** Sử dụng Multi-stage Docker build. Mã nguồn được biên dịch thông qua Node.js, sau đó các static files (HTML, CSS, JS đã build) được serve bởi **Nginx** (`nginx.conf`).

### Backend Service (`/backend-service`)
* **Thiết kế:** Hoạt động như một "nhạc trưởng" (API Gateway nội bộ và Business Logic Server). Triển khai theo kiến trúc đa tầng tiêu chuẩn (Controller > Service > Repository).
* **Quản lý dữ liệu:** Tương tác trực tiếp với PostgreSQL qua JPA/Hibernate (đặt tại `/model` và `/repository`).
* **Profile môi trường:** Hỗ trợ cấu hình động qua `application-dev.yml` và `application-prod.yml`.

### AI Module (`/ai-module`)
* **Thiết kế:** Tách biệt hoàn toàn quá trình huấn luyện (`train.py`, `evaluate.py`) và quá trình chạy thực tế (`predict.py`, `app.py`).
* **Web Server:** Mô hình sau khi huấn luyện được nạp vào memory và bọc bởi **FastAPI** (`app.py`), tạo ra một Lightweight REST API để nhận request từ Backend.
* **Lưu trữ:** Trọng số mô hình (`/models`) và tập dữ liệu thô (`/data`) được bỏ qua khỏi Git (quản lý riêng qua Git LFS hoặc Cloud Storage như AWS S3) để tối ưu dung lượng repository.

---

## 3. Luồng dữ liệu (Data Flow & Communication)

Hệ thống giao tiếp theo mô hình Synchronous REST over HTTP.

1. **Client Request:** Người dùng thao tác trên trình duyệt. React App gửi một HTTP Request (kèm JWT/Token nếu có) tới REST API của Backend Spring Boot.
2. **Business Logic & Validation:** Spring Boot tiếp nhận request tại tầng Controller, kiểm tra quyền truy cập và parse request qua DTO.
3. **Database Query (Nếu cần):** Spring Boot truy vấn dữ liệu từ PostgreSQL qua Repository layer.
4. **AI Inference (Nếu cần):** * Nếu nghiệp vụ yêu cầu xử lý AI, Spring Boot sẽ hoạt động như một HTTP Client, đóng gói dữ liệu và gửi một internal request sang địa chỉ của FastAPI (AI Module) trong cùng mạng Docker network.
    * FastAPI nạp dữ liệu vào mô hình (`predict.py`), lấy kết quả suy luận và trả về JSON cho Spring Boot.
5. **Response:** Spring Boot tổng hợp dữ liệu từ Database và kết quả của AI Module, format thành Response DTO và trả về lại cho Frontend App.

---

## 4. Hạ tầng và Triển khai (Infrastructure & Deployment)

Hệ thống sử dụng **Docker Compose** làm nền tảng cốt lõi để đảm bảo sự đồng nhất giữa môi trường Development và Production.

* **Development Environment:** Lập trình viên sử dụng file `/docker/docker-compose.yml` để dựng toàn bộ stack cục bộ. Cơ sở dữ liệu tự động khởi tạo các bảng/dữ liệu mẫu qua script `/docker/postgres/init.sql`.
* **Production Environment:** Quản lý bằng file `/docker/docker-compose.prod.yml` với các overrides về biến môi trường, bảo mật và network isolation.
* **Biến môi trường:** Quản lý tập trung thông qua các file `.env` (được sao chép từ `.env.example`), đảm bảo không rò rỉ credential lên source control.

## 5. Tự động hóa CI/CD (GitHub Actions)

Quy trình phát triển được kiểm soát chất lượng tự động qua 4 workflows chính nằm trong thư mục `.github/workflows/`:

* **`ci-frontend.yml`:** Chạy Linter, Type-check và test mã nguồn React.
* **`ci-backend.yml`:** Build dự án bằng Maven, chạy Unit Test và đóng gói file JAR.
* **`ci-ai.yml`:** Chạy bộ test Pytest cho logic mô hình và kiểm tra các tiêu chuẩn của Python code.
* **`cd-deploy.yml`:** Kích hoạt quá trình build toàn bộ Docker images và deploy phiên bản mới nhất lên server khi code được merge vào nhánh `main`.