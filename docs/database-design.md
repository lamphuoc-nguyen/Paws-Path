# Paws-Path — Thiết kế Database, Luồng & Nghiệp vụ

## 1. Tổng quan hệ thống

Paws-Path hỗ trợ 2 gói sản phẩm:

| Gói | Đối tượng | Mô tả |
|---|---|---|
| **Personal / Family** | Cá nhân, gia đình | Student tự đăng ký, Parent link vào theo dõi |
| **School Pack** | Trường học | Trường tạo/mời Student, quản lý theo lớp |

Một Student có thể vừa thuộc School vừa có Parent theo dõi — 2 quan hệ độc lập, không xung đột.

---

## 2. Thiết kế Database

### 2.1 Sơ đồ quan hệ

```
USERS ──────────── USER_PROFILES        (1-1)
USERS ──────────── PARENT_STUDENT       (1-N, vai trò parent)
USERS ──────────── PARENT_STUDENT       (1-N, vai trò student)
USERS ──────────── SCHOOL_STUDENTS      (1-N, vai trò student)
USERS ──────────── SUBSCRIPTIONS        (1-1, personal plan)
SCHOOLS ─────────── SCHOOL_STUDENTS     (1-N)
SCHOOLS ─────────── SUBSCRIPTIONS       (1-1, school plan)
```

---

### 2.2 Bảng `users` — Auth & Identity

```sql
CREATE TABLE users (
    id         UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20)  NOT NULL DEFAULT 'STUDENT',
    -- STUDENT | PARENT | SCHOOL | ADMIN
    enabled    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

**Lưu ý thiết kế:**
- `users` chỉ chứa thông tin auth — không chứa thông tin cá nhân, không chứa `school_id`
- Một Student có thể thuộc nhiều trường (chuyển trường, học thêm) → không gắn `school_id` cứng vào `users`
- Role `SCHOOL` là tài khoản đại diện của trường (người quản lý), không phải học sinh

**Enum Role:**

| Role | Mô tả |
|---|---|
| `STUDENT` | Học sinh — người dùng chính của nội dung |
| `PARENT` | Phụ huynh — theo dõi tiến trình con |
| `SCHOOL` | Tài khoản trường — quản lý học sinh, lớp |
| `ADMIN` | Quản trị hệ thống toàn bộ |

---

### 2.3 Bảng `user_profiles` — Thông tin cá nhân

```sql
CREATE TABLE user_profiles (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID         NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name     VARCHAR(255) NOT NULL,
    avatar_url    VARCHAR(500),
    phone         VARCHAR(20),
    date_of_birth DATE,
    address       TEXT,
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

**Lý do tách khỏi `users`:**
- Bảng `users` là security layer — càng gọn càng tốt, truy vấn auth nhanh hơn
- Profile có thể mở rộng thêm nhiều trường mà không ảnh hưởng đến auth
- Sau này thêm Student profile riêng (grade, school year...) thì extend từ đây

---

### 2.4 Bảng `schools` — Thông tin trường

```sql
CREATE TABLE schools (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id      UUID         NOT NULL REFERENCES users(id),
    -- User có role=SCHOOL sở hữu bản ghi này
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    -- Email domain của trường (vd: truongx.edu.vn)
    -- Dùng để validate school_email khi tạo Student
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address       TEXT,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

---

### 2.5 Bảng `subscriptions` — Gói dịch vụ

```sql
CREATE TABLE subscriptions (
    id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id     UUID        NOT NULL,
    -- Trỏ đến users.id (Personal) hoặc schools.id (School)
    owner_type   VARCHAR(10) NOT NULL,
    -- USER | SCHOOL
    plan         VARCHAR(20) NOT NULL DEFAULT 'FREE',
    -- FREE | FAMILY | SCHOOL_BASIC | SCHOOL_PRO
    max_students INT         NOT NULL DEFAULT 1,
    -- Số lượng Student được quản lý
    started_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
    expired_at   TIMESTAMP,
    -- NULL = không hết hạn (FREE plan)
    active       BOOLEAN     NOT NULL DEFAULT TRUE
);
```

**Phân gói:**

| Plan | owner_type | max_students | Mô tả |
|---|---|---|---|
| `FREE` | USER | 1 | Mặc định khi đăng ký |
| `FAMILY` | USER | 5 | Parent theo dõi nhiều con |
| `SCHOOL_BASIC` | SCHOOL | 100 | Trường nhỏ |
| `SCHOOL_PRO` | SCHOOL | 1000 | Trường lớn, nhiều tính năng |

---

### 2.6 Bảng `parent_student` — Quan hệ Family

```sql
CREATE TABLE parent_student (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id   UUID        NOT NULL REFERENCES users(id),
    student_id  UUID        NOT NULL REFERENCES users(id),
    status      VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | REJECTED
    invite_code VARCHAR(20) UNIQUE,
    -- Code Student chia sẻ cho Parent để link
    linked_at   TIMESTAMP,
    -- Thời điểm Student confirm → ACTIVE
    CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id)
);
```

---

### 2.7 Bảng `school_students` — Quan hệ School

```sql
CREATE TABLE school_students (
    id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id      UUID        NOT NULL REFERENCES schools(id),
    student_id     UUID        NOT NULL REFERENCES users(id),
    student_code   VARCHAR(50),
    -- Mã học sinh do trường tự đặt
    class_name     VARCHAR(100),
    status         VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | INACTIVE
    account_origin VARCHAR(20) NOT NULL,
    -- SELF_REGISTERED | SCHOOL_CREATED
    school_email   VARCHAR(255),
    -- Chỉ có khi account_origin = SCHOOL_CREATED
    -- (email do trường cấp, vd: hs001@truongx.edu.vn)
    enrolled_at    TIMESTAMP,
    -- Thời điểm ACTIVE
    CONSTRAINT uq_school_student UNIQUE (school_id, student_id)
);
```

**Trường quan trọng nhất — `account_origin`:**

| Giá trị | Ý nghĩa | Trường có quyền |
|---|---|---|
| `SELF_REGISTERED` | Student tự đăng ký trước | Xem tiến trình, quản lý lớp — KHÔNG đổi pass |
| `SCHOOL_CREATED` | Trường tạo hộ | Toàn quyền kể cả đổi pass, reset account |

---

## 3. Migration Plan (Flyway)

```
V1__init_schema.sql              ✅ Đã có — tạo bảng users cơ bản
V2__alter_users_add_role.sql     ← Đổi enum Role: thêm SCHOOL
V3__add_user_profiles.sql        ← Tạo bảng user_profiles
V4__add_schools.sql              ← Tạo bảng schools
V5__add_subscriptions.sql        ← Tạo bảng subscriptions
V6__add_parent_student.sql       ← Tạo bảng parent_student
V7__add_school_students.sql      ← Tạo bảng school_students
```

---

## 4. Luồng nghiệp vụ

### 4.1 Đăng ký tài khoản

```
── Personal Student ─────────────────────────────────────────
Student điền form → POST /api/auth/register (role=STUDENT)
→ Tạo users record
→ Tạo user_profiles record
→ Tạo subscriptions (plan=FREE, max_students=1)
→ Tạo invite_code ngẫu nhiên (Parent dùng để link sau)

── Parent ───────────────────────────────────────────────────
Tương tự Student, role=PARENT
→ Tạo subscriptions (plan=FREE, max_students=1)

── School ───────────────────────────────────────────────────
POST /api/auth/register (role=SCHOOL)
→ Tạo users record
→ Tạo schools record (owner_id = user.id)
→ Tạo subscriptions (owner_type=SCHOOL, plan=SCHOOL_BASIC)
```

---

### 4.2 Parent link Student (Family flow)

```
Bước 1: Student chia sẻ invite_code cho Parent
        (hoặc Parent nhập email Student)

Bước 2: Parent gọi POST /api/family/link
        Body: { inviteCode: "ABC123" } hoặc { studentEmail: "..." }

Bước 3: Hệ thống check
        ├─ Parent có trong subscription limit chưa? (max_students)
        ├─ Student tồn tại không?
        └─ Đã link chưa? (check UNIQUE constraint)

Bước 4: Tạo parent_student (status=PENDING)

Bước 5: Student nhận notification
        "Phụ huynh [tên] muốn theo dõi tiến trình của bạn"

Bước 6: Student confirm → PUT /api/family/link/{id}/confirm
        → status = ACTIVE
        → Parent bắt đầu xem được tiến trình

Bước 7 (optional): Student reject → status = REJECTED
```

---

### 4.3 School thêm Student — Xử lý xung đột tài khoản

```
POST /api/school/students
Body: { email: "...", studentCode: "...", className: "..." }

                    ┌─────────────────────┐
                    │  Email tồn tại       │
                    │  trong hệ thống?     │
                    └──────┬──────────────┘
                           │
              ┌────────────┴────────────┐
             YES                        NO
              │                         │
              ▼                         ▼
   ┌──────────────────┐      ┌─────────────────────┐
   │ Flow Invite &    │      │ Tạo user mới         │
   │ Merge            │      │ email = school_email  │
   │                  │      │ (vd:hs@truong.edu.vn) │
   │ Tạo              │      │                       │
   │ school_students  │      │ Tạo school_students   │
   │ status=PENDING   │      │ status=ACTIVE         │
   │ origin=          │      │ origin=               │
   │ SELF_REGISTERED  │      │ SCHOOL_CREATED        │
   └────────┬─────────┘      └───────────────────────┘
            │
            ▼
   Student nhận notification:
   "Trường [X] mời bạn vào lớp [Y]
    Mã học sinh: [student_code]"
            │
      ┌─────┴─────┐
    ĐỒNG Ý      TỪ CHỐI
      │              │
      ▼              ▼
   ACTIVE        REJECTED
```

**Quyền của School theo `account_origin`:**

| Hành động | SELF_REGISTERED | SCHOOL_CREATED |
|---|---|---|
| Xem tiến trình | ✅ | ✅ |
| Gán lớp, mã HS | ✅ | ✅ |
| Đổi mật khẩu | ❌ | ✅ |
| Xóa tài khoản | ❌ | ✅ |
| Reset account | ❌ | ✅ |

---

### 4.4 Logout

```
POST /api/auth/logout (cần JWT)
→ Server ghi nhận (stateless — client tự xóa token)
→ Tương lai: thêm Redis blacklist nếu cần force logout
```

---

## 5. Phân quyền tổng hợp

| Hành động | STUDENT | PARENT | SCHOOL | ADMIN |
|---|---|---|---|---|
| Xem/sửa profile bản thân | ✅ | ✅ | ✅ | ✅ |
| Xem tiến trình bản thân | ✅ | ❌ | ❌ | ✅ |
| Xem tiến trình con (linked) | ❌ | ✅ | ❌ | ✅ |
| Xem tiến trình Student của trường | ❌ | ❌ | ✅ own | ✅ |
| Chia sẻ invite_code | ✅ | ❌ | ❌ | ❌ |
| Link Student (Family) | ❌ | ✅ | ❌ | ✅ |
| Confirm/Reject link Family | ✅ | ❌ | ❌ | ✅ |
| Invite/Tạo Student (School) | ❌ | ❌ | ✅ within quota | ✅ |
| Confirm/Reject link School | ✅ | ❌ | ❌ | ✅ |
| Đổi pass Student SCHOOL_CREATED | ❌ | ❌ | ✅ | ✅ |
| Đổi pass Student SELF_REGISTERED | ❌ | ❌ | ❌ | ✅ |
| Quản lý Subscription | ❌ | ✅ own | ✅ own | ✅ |
| Quản lý toàn bộ hệ thống | ❌ | ❌ | ❌ | ✅ |

---

## 6. API Endpoints dự kiến

### Auth
| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Đăng ký (mọi role) | Không |
| POST | `/api/auth/login` | Đăng nhập | Không |
| POST | `/api/auth/refresh` | Làm mới token | Không |
| POST | `/api/auth/logout` | Đăng xuất | JWT |

### User Profile
| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| GET | `/api/users/me` | Xem profile bản thân | JWT |
| PUT | `/api/users/me` | Cập nhật profile | JWT |
| PUT | `/api/users/me/password` | Đổi mật khẩu | JWT |

### Family
| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| POST | `/api/family/link` | Parent gửi yêu cầu link | PARENT |
| PUT | `/api/family/link/{id}/confirm` | Student xác nhận | STUDENT |
| PUT | `/api/family/link/{id}/reject` | Student từ chối | STUDENT |
| GET | `/api/family/students` | Parent xem danh sách con | PARENT |
| DELETE | `/api/family/link/{id}` | Hủy liên kết | PARENT/STUDENT |

### School
| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| POST | `/api/school/register` | Đăng ký trường | Không |
| GET | `/api/school/me` | Xem thông tin trường | SCHOOL |
| POST | `/api/school/students` | Thêm/Invite Student | SCHOOL |
| PUT | `/api/school/students/{id}/confirm` | Student confirm | STUDENT |
| GET | `/api/school/students` | Danh sách HS của trường | SCHOOL |
| PUT | `/api/school/students/{id}` | Cập nhật lớp, mã HS | SCHOOL |
| DELETE | `/api/school/students/{id}` | Xóa HS khỏi trường | SCHOOL |

### Admin
| Method | Endpoint | Mô tả | Auth |
|---|---|---|---|
| GET | `/api/admin/users` | Danh sách toàn bộ user | ADMIN |
| PUT | `/api/admin/users/{id}/enable` | Kích hoạt/khóa user | ADMIN |
| GET | `/api/admin/schools` | Danh sách trường | ADMIN |
| GET | `/api/admin/subscriptions` | Quản lý gói dịch vụ | ADMIN |

---

## 7. Tóm tắt những thay đổi so với thiết kế ban đầu

| Hạng mục | Thiết kế cũ | Thiết kế mới | Lý do |
|---|---|---|---|
| `users.account_type` | Có (PERSONAL/SCHOOL) | Bỏ | Dùng `account_origin` trong `school_students` thay thế, linh hoạt hơn |
| `users.school_id` | Có | Bỏ | 1 Student có thể thuộc nhiều trường |
| Xử lý xung đột email | Chưa có | Flow Invite & Merge | Tránh Unique Constraint Violation |
| Quyền School theo loại tài khoản | Chưa có | Phân theo `account_origin` | Bảo vệ tài khoản Student tự đăng ký |
| Gói dịch vụ | Chưa có | Bảng `subscriptions` | Chuẩn bị cho thương mại hóa |
| Giới hạn số Student | Chưa có | `max_students` trong subscriptions | Kiểm soát quota theo gói |
