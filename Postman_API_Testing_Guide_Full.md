# Paws & Path – Hướng Dẫn Test API Bằng Postman (Complete v2)

Bo suu tap Postman day du va chinh xac cho toan bo backend Paws & Path.

=== HUONG DAN SU DUNG ===
1. Import collection nay vao Postman
2. Chay "Login" de tu dong luu jwt_token va refresh_token
3. Dung bien {{baseUrl}}, {{jwt_token}} cho cac request can auth

=== ROLES ===
PARENT: Phu huynh - dang ky qua /api/auth/register
STUDENT: Hoc sinh - tao boi Parent hoac School Admin
TEACHER: Giao vien - tao boi Admin
SCHOOL_ADMIN: Quan tri truong - tao boi Admin
ADMIN: Quan tri he thong

=== BASE URL ===
http://localhost:8080

=== SWAGGER UI ===
http://localhost:8080/swagger-ui.html

=== WEBSOCKET ===
ws://localhost:8080/ws (STOMP)


## 🛠️ 1. Chuẩn Bị & Cài Đặt

1. **Import Collection:** Mở Postman → File → Import → chọn `Paws_Path_Postman_Collection.json`.
2. **Kiểm tra biến Collection** (tab *Variables* của collection):

| Biến | Giá trị mặc định |
|---|---|
| `baseUrl` | `http://localhost:8080/api` |
| `jwt_token` | `` |
| `refresh_token` | `` |
| `studentId` | `00000000-0000-0000-0000-000000000001` |
| `classId` | `00000000-0000-0000-0000-000000000001` |
| `homeworkId` | `00000000-0000-0000-0000-000000000001` |
| `childId` | `00000000-0000-0000-0000-000000000001` |
| `continentSlug` | `asia` |
| `countrySlug` | `vietnam` |
| `targetType` | `COUNTRY` |
| `targetSlug` | `vietnam` |

3. **Test Scripts:** Collection đã được tích hợp sẵn test script ở API Login để tự động trích xuất và lưu `jwt_token` và `refresh_token` vào biến collection.

## 📁 2. Chi Tiết Các API

### 📂 1. Auth APIs
*Dang ky, dang nhap, refresh token, dang xuat.
Base path: /api/auth
Khong yeu cau JWT (tru /auth/logout).*

#### 🔹 POST /auth/register - Dang ky Parent moi
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "fullName": "Nguyen Van A",
    "email": "parent@pawspath.com",
    "password": "Password123",
    "relationshipType": "PARENT"
}
```
- **Mô tả:**
Dang ky tai khoan Parent moi.

Fields:
- fullName (string, 2-255 ky tu, bat buoc)
- email (string, bat buoc, unique)
- password (string, >= 8 ky tu, co chu hoa, bat buoc)
- relationshipType: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER

Response 201: AuthResponse
Response 400: Du lieu khong hop le
Response 409: Email da ton tai
- **Ví dụ Response:**
  - *Register 201* (Status: 201 Created)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": {
          "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
          "refreshToken": "refresh_token_here...",
          "user": {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "email": "user@pawspath.com",
              "fullName": "Nguyen Van A",
              "role": "PARENT"
          }
      }
  }
  ```

---
#### 🔹 POST /auth/register - Dang ky Teacher (Mock)
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "fullName": "Tran Van Teacher",
    "email": "teacher@pawspath.com",
    "password": "Password123",
    "role": "TEACHER"
}
```
- **Mô tả:**
Dang ky tai khoan Teacher.

Luu y: Hien tai backend /auth/register dang hardcode role PARENT. De su dung duoc endpoint nay cho TEACHER, can cap nhat code backend de nhan field role hoac co API rieng do Admin tao.

---
#### 🔹 POST /auth/register - Dang ky School Admin (Mock)
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "fullName": "Le Thi School Admin",
    "email": "admin@school.com",
    "password": "Password123",
    "role": "SCHOOL_ADMIN"
}
```
- **Mô tả:**
Dang ky tai khoan School Admin.

Luu y: Hien tai backend /auth/register dang hardcode role PARENT. De su dung duoc endpoint nay cho SCHOOL_ADMIN, can cap nhat code backend.

---
#### 🔹 POST /auth/login - Dang nhap
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "identifier": "parent@pawspath.com",
    "password": "Password123"
}
```
- **Mô tả:**
Dang nhap bang email (Parent/Teacher/Admin) hoac username (Student).

Fields:
- identifier (string, bat buoc): Email hoac username
- password (string, bat buoc)

Test Script: Tu dong luu accessToken, refreshToken vao bien collection.

Response 200: AuthResponse
Response 401: Sai email/username hoac mat khau
- **Ví dụ Response:**
  - *Login 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": {
          "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
          "refreshToken": "refresh_token_here...",
          "user": {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "email": "user@pawspath.com",
              "fullName": "Nguyen Van A",
              "role": "PARENT"
          }
      }
  }
  ```

---
#### 🔹 POST /auth/refresh - Lam moi access token
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/refresh`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
    "refreshToken": "{{refresh_token}}"
}
```
- **Mô tả:**
Lam moi access token bang refresh token.

Fields:
- refreshToken (string, bat buoc)

Response 200: AuthResponse moi
Response 401: Refresh token het han hoac bi thu hoi
- **Ví dụ Response:**
  - *Refresh 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": {
          "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
          "refreshToken": "refresh_token_here...",
          "user": {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "email": "user@pawspath.com",
              "fullName": "Nguyen Van A",
              "role": "PARENT"
          }
      }
  }
  ```

---
#### 🔹 POST /auth/logout - Dang xuat
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/logout`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Dang xuat - Revoke refresh token tren server. Client tu xoa token.

Requires: Bearer JWT (moi role)

Response 200: Thanh cong
Response 401: Chua xac thuc
- **Ví dụ Response:**
  - *Logout 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Dang xuat thanh cong",
      "data": null
  }
  ```

---
### 📂 2. User APIs
*Quan ly thong tin user, hoc sinh va lien ket phu huynh.
Base path: /api/users
Yeu cau Bearer JWT cho tat ca endpoints.*

#### 🔹 GET /users/me - Xem profile ban than
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/me`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay thong tin profile cua user dang dang nhap. Moi role deu dung duoc.

Requires: Bearer JWT

Response 200: UserProfileResponse
- **Ví dụ Response:**
  - *Get Me 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": {
          "id": "550e8400-e29b-41d4-a716-446655440000",
          "fullName": "Nguyen Van A",
          "email": "parent@pawspath.com",
          "username": null,
          "role": "PARENT"
      }
  }
  ```

---
#### 🔹 POST /users/students - Tao hoc sinh (Parent/Admin)
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/users/students`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "fullName": "Tran Thi B",
    "birthYear": 2015
}
```
- **Mô tả:**
Parent tao tai khoan cho con. Link Parent-Student ACTIVE ngay. Gioi han 5 con/Parent.

Requires: Bearer JWT (Role: PARENT hoac SCHOOL_ADMIN)

Fields:
- fullName (string, bat buoc, khong rong)
- birthYear (integer, bat buoc)

Response 201: StudentResponse
Response 400: Du lieu khong hop le
- **Ví dụ Response:**
  - *Create Student 201* (Status: 201 Created)
  ```json
  {
      "success": true,
      "message": "Tao tai khoan hoc sinh thanh cong",
      "data": {
          "id": "550e8400-e29b-41d4-a716-446655440002",
          "fullName": "Tran Thi B",
          "username": "pth.hs2841",
          "birthYear": 2015,
          "role": "STUDENT"
      }
  }
  ```

---
#### 🔹 GET /users/students - Danh sach hoc sinh cua Parent
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/students`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay danh sach hoc sinh dang lien ket voi Parent hien tai.

Requires: Bearer JWT (Role: PARENT)

Response 200: List<StudentResponse>
- **Ví dụ Response:**
  - *Get Students 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": [
          {
              "id": "550e8400-e29b-41d4-a716-446655440002",
              "fullName": "Tran Thi B",
              "username": "pth.hs2841",
              "birthYear": 2015,
              "role": "STUDENT"
          }
      ]
  }
  ```

---
#### 🔹 GET /users/students/{studentId} - Chi tiet 1 hoc sinh
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/students/{{studentId}}`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay chi tiet 1 hoc sinh. Chi PARENT co link ACTIVE voi hoc sinh moi duoc.

Requires: Bearer JWT (Role: PARENT)
Path param: studentId (UUID)

Response 200: StudentResponse
Response 403: Khong co quyen
Response 404: Khong ton tai

---
#### 🔹 POST /users/links - Lien ket Parent voi hoc sinh Truong
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/users/links`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "username": "pth.hs2841",
    "verificationCode": "ABC123"
}
```
- **Mô tả:**
Parent lien ket voi hoc sinh do Truong tao bang ma xac nhan. Link ACTIVE ngay sau khi dung ma dung.

Requires: Bearer JWT (Role: PARENT)

Fields:
- username (string, bat buoc): Username hoc sinh do Truong cap
- verificationCode (string, bat buoc): Ma xac nhan do Truong cap cho phu huynh

Response 200: String thong bao
Response 400: Ma sai hoac het han
Response 404: Hoc sinh khong ton tai
- **Ví dụ Response:**
  - *Link 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Lien ket thanh cong",
      "data": "Lien ket thanh cong voi hoc sinh pth.hs2841"
  }
  ```

---
#### 🔹 POST /users/students/{studentId}/reset-password - Reset mat khau hoc sinh
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/users/students/{{studentId}}/reset-password`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
"NewPassword123"
```
- **Mô tả:**
Dat lai mat khau hoc sinh. Parent hoac School Admin thuc hien.

Requires: Bearer JWT (Role: PARENT | SCHOOL_ADMIN | ADMIN)
Path param: studentId (UUID)
Body: Plain JSON string - mat khau moi (vi du: "NewPassword123")

Response 200: ApiResponse<String>

---
### 📂 3. School Admin APIs
*Quan tri truong hoc: classes, students, reports.
Base path: /api/school-admin
Role: SCHOOL_ADMIN*

#### 🔹 GET /school-admin/school - Xem thong tin truong
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/school-admin/school`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay thong tin truong ma School Admin dang quan ly.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)

Response 200: School entity
- **Ví dụ Response:**
  - *Get School 200* (Status: 200 OK)
  ```json
  {
      "id": "550e8400-e29b-41d4-a716-446655440010",
      "name": "Truong THCS Paws Path",
      "address": "123 Duong ABC, Quan 1, TP.HCM",
      "adminId": "550e8400-e29b-41d4-a716-446655440000"
  }
  ```

---
#### 🔹 GET /school-admin/classes - Danh sach lop hoc
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/school-admin/classes`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay danh sach tat ca lop hoc trong truong.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)

Response 200: List<ClassSummaryDto>
- **Ví dụ Response:**
  - *Get Classes 200* (Status: 200 OK)
  ```json
  [
      {
          "id": "550e8400-e29b-41d4-a716-446655440020",
          "name": "Lop 5A",
          "grade": "5",
          "academicYear": "2024-2025",
          "studentCount": 30
      }
  ]
  ```

---
#### 🔹 POST /school-admin/classes - Tao lop hoc moi
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/school-admin/classes`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "name": "Lop 5A",
    "grade": "5",
    "academicYear": "2024-2025",
    "teacherId": "00000000-0000-0000-0000-000000000001"
}
```
- **Mô tả:**
Tao lop hoc moi trong truong.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)

Fields:
- name (string, bat buoc)
- grade (string, bat buoc)
- academicYear (string, bat buoc, vi du: 2024-2025)
- teacherId (UUID, bat buoc)

Response 200: SchoolClass entity

---
#### 🔹 PUT /school-admin/classes/{classId} - Cap nhat lop hoc
- **Method:** `PUT`
- **Endpoint:** `{{baseUrl}}/school-admin/classes/{{classId}}`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "name": "Lop 5A Cap nhat",
    "grade": "5"
}
```
- **Mô tả:**
Cap nhat thong tin lop hoc (ten, khoi lop). Tat ca fields optional.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Path param: classId (UUID)

Fields (optional):
- name: Ten lop moi
- grade: Khoi lop moi

Response 200: SchoolClass entity da cap nhat

---
#### 🔹 DELETE /school-admin/classes/{classId} - Xoa lop hoc
- **Method:** `DELETE`
- **Endpoint:** `{{baseUrl}}/school-admin/classes/{{classId}}`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Xoa lop hoc.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Path param: classId (UUID)

Response 204: No Content

---
#### 🔹 GET /school-admin/classes/{classId}/students - Hoc sinh trong lop
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/school-admin/classes/{{classId}}/students`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay danh sach hoc sinh trong mot lop cu the.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Path param: classId (UUID)

Response 200: List<SchoolStudent>

---
#### 🔹 POST /school-admin/students/enrol - Them hoc sinh vao lop
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/school-admin/students/enrol`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "studentId": "00000000-0000-0000-0000-000000000001",
    "classId": "00000000-0000-0000-0000-000000000002",
    "academicYear": "2024-2025"
}
```
- **Mô tả:**
Them hoc sinh vao lop hoc (enrol).

Requires: Bearer JWT (Role: SCHOOL_ADMIN)

Fields:
- studentId (UUID, bat buoc)
- classId (UUID, bat buoc)
- academicYear (string, bat buoc, vi du: 2024-2025)

Response 200: SchoolStudent entity

---
#### 🔹 DELETE /school-admin/students/{studentId} - Xoa hoc sinh
- **Method:** `DELETE`
- **Endpoint:** `{{baseUrl}}/school-admin/students/{{studentId}}`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Xoa hoc sinh khoi he thong truong.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Path param: studentId (UUID)

Response 204: No Content

---
#### 🔹 GET /school-admin/reports/attendance - Bao cao diem danh
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/school-admin/reports/attendance`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Bao cao diem danh cua mot lop trong khoang thoi gian.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Query params:
- classId (UUID, bat buoc)
- from (yyyy-MM-dd, bat buoc)
- to (yyyy-MM-dd, bat buoc)

Response 200: List<AttendanceReportDto>

---
#### 🔹 GET /school-admin/reports/homework - Bao cao bai tap
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/school-admin/reports/homework`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Bao cao tinh hinh nop bai tap cua mot lop.

Requires: Bearer JWT (Role: SCHOOL_ADMIN)
Query params:
- classId (UUID, bat buoc)

Response 200: Map<String, Object>

---
### 📂 4. Teacher APIs
*Giao vien: lop hoc, live session, diem danh, bai tap, feedback.
Base path: /api/teacher
Role: TEACHER*

#### 🔹 GET /teacher/classes - Lop hoc cua giao vien
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Lay danh sach lop hoc giao vien dang phu trach.

Requires: Bearer JWT (Role: TEACHER)

Response 200: List<SchoolClass>

---
#### 🔹 GET /teacher/classes/{classId}/students - Hoc sinh trong lop (Teacher)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/students`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Giao vien xem danh sach hoc sinh trong lop cua minh.

Requires: Bearer JWT (Role: TEACHER)
Path param: classId (UUID)

Response 200: List<SchoolStudent>

---
#### 🔹 POST /teacher/classes/{classId}/sessions/start - Bat dau buoi hoc live
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/start`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Giao vien bat dau buoi hoc live. Kich hoat che do trinh chieu ban do Earth.

Requires: Bearer JWT (Role: TEACHER, phai la teacher cua lop nay)
Path param: classId (UUID)

Response 200: ClassSessionDto
- id (UUID): ID session
- classId (UUID)
- status: ACTIVE
- isPresentationMode: true
- startedAt: LocalDateTime
- endedAt: null
- **Ví dụ Response:**
  - *Start Session 200* (Status: 200 OK)
  ```json
  {
      "id": "550e8400-e29b-41d4-a716-446655440030",
      "classId": "550e8400-e29b-41d4-a716-446655440020",
      "status": "ACTIVE",
      "isPresentationMode": true,
      "startedAt": "2024-09-15T08:00:00",
      "endedAt": null
  }
  ```

---
#### 🔹 POST /teacher/classes/{classId}/sessions/end - Ket thuc buoi hoc live
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/end`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Giao vien ket thuc buoi hoc live.

Requires: Bearer JWT (Role: TEACHER)
Path param: classId (UUID)

Response 200: Void
Note: WebSocket disconnect cung tu dong ket thuc session qua handleTeacherDisconnect()

---
#### 🔹 POST /teacher/classes/{classId}/attendances - Nop diem danh
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/attendances`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "date": "2024-09-15",
    "students": [
        {
            "studentId": "00000000-0000-0000-0000-000000000001",
            "status": "PRESENT"
        },
        {
            "studentId": "00000000-0000-0000-0000-000000000002",
            "status": "ABSENT_EXCUSED"
        },
        {
            "studentId": "00000000-0000-0000-0000-000000000003",
            "status": "ABSENT_UNEXCUSED"
        }
    ]
}
```
- **Mô tả:**
Giao vien nop diem danh cho buoi hoc.

Requires: Bearer JWT (Role: TEACHER)
Path param: classId (UUID)

Fields:
- date (LocalDate, yyyy-MM-dd, bat buoc)
- students (List, bat buoc):
  - studentId (UUID)
  - status: PRESENT | ABSENT_EXCUSED | ABSENT_UNEXCUSED

Response 200: Void

---
#### 🔹 GET /teacher/classes/{classId}/homeworks - Danh sach bai tap trong lop
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/homeworks`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Giao vien xem danh sach bai tap da giao trong lop.

Requires: Bearer JWT (Role: TEACHER)
Path param: classId (UUID)

Response 200: List<Homework>

---
#### 🔹 POST /teacher/classes/{classId}/homeworks - Giao bai tap
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/homeworks`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "title": "Kham pha Chau A",
    "description": "Tim hieu ve cac quoc gia Chau A trong ban do 3D Earth",
    "type": "EXPLORE",
    "dueDate": "2024-09-22T23:59:00"
}
```
- **Mô tả:**
Giao vien giao bai tap moi cho lop.

Requires: Bearer JWT (Role: TEACHER)
Path param: classId (UUID)

Fields:
- title (string)
- description (string)
- type: QUIZ | EXPLORE
- dueDate (LocalDateTime, yyyy-MM-ddTHH:mm:ss)

Response 200: Homework entity

---
#### 🔹 GET /teacher/classes/{classId}/homeworks/{homeworkId}/submissions - Bai nop
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/homeworks/{{homeworkId}}/submissions`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Giao vien xem danh sach bai nop cho mot bai tap.

Requires: Bearer JWT (Role: TEACHER)
Path params: classId (UUID), homeworkId (UUID)

Response 200: List<HomeworkSubmission>

---
#### 🔹 POST /teacher/students/{studentId}/feedbacks - Gui nhan xet
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/students/{{studentId}}/feedbacks`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "type": "KUDOS",
    "message": "Em hoc rat cham chi va co tien bo ro ret trong tuan nay!"
}
```
- **Mô tả:**
Giao vien gui nhan xet cho hoc sinh.

Requires: Bearer JWT (Role: TEACHER)
Path param: studentId (UUID)

Fields:
- type: KUDOS | REMINDER
- message (string): Noi dung nhan xet

Response 200: TeacherFeedback entity

---
### 📂 5. Parent APIs
*Phu huynh theo doi tien do con cai.
Base path: /api/parent
Role: PARENT*

#### 🔹 GET /parent/children/{childId}/attendance - Diem danh cua con
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/attendance`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Phu huynh xem lich su diem danh cua con.

Requires: Bearer JWT (Role: PARENT)
Path param: childId (UUID)

Response 200: List<AttendanceSummaryDto>

---
#### 🔹 GET /parent/children/{childId}/homeworks - Bai tap cua con
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/homeworks`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Phu huynh xem danh sach bai tap va trang thai nop bai cua con.

Requires: Bearer JWT (Role: PARENT)
Path param: childId (UUID)

Response 200: List<HomeworkStatusDto>

---
#### 🔹 GET /parent/children/{childId}/feedbacks - Nhan xet giao vien ve con
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/feedbacks`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Phu huynh xem nhan xet cua giao vien ve con.

Requires: Bearer JWT (Role: PARENT)
Path param: childId (UUID)

Response 200: List<TeacherFeedback>

---
#### 🔹 GET /parent/children/{childId}/activities - Hoat dong Earth cua con
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/activities`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Phu huynh xem log hoat dong kham pha ban do Earth cua con.

Requires: Bearer JWT (Role: PARENT)
Path param: childId (UUID)

Response 200: List<StudentEarthActivity>

---
### 📂 6. Student APIs
*Hoc sinh: nop bai, xem bai tap, diem danh, feedback, lop hoc.
Base path: /api/student
Role: STUDENT*

#### 🔹 POST /student/homeworks/{homeworkId}/submit - Nop bai tap
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/student/homeworks/{{homeworkId}}/submit`
- **Headers:** `Authorization: Bearer {{jwt_token}}, Content-Type: application/json`
- **Body:**
```json
{
    "score": 8.5
}
```
- **Mô tả:**
Hoc sinh nop bai tap.

Requires: Bearer JWT (Role: STUDENT)
Path param: homeworkId (UUID)

Fields:
- score (Double): Diem so (trong thuc te co the do backend tinh cho quiz)

Response 200: Void

---
#### 🔹 GET /student/homeworks - Bai tap cua toi
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/homeworks`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Hoc sinh xem danh sach bai tap duoc giao va trang thai nop.

Requires: Bearer JWT (Role: STUDENT)

Response 200: List<HomeworkStatusDto>

---
#### 🔹 GET /student/attendance - Diem danh cua toi
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/attendance`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Hoc sinh xem lich su diem danh cua minh.

Requires: Bearer JWT (Role: STUDENT)

Response 200: List<AttendanceSummaryDto>

---
#### 🔹 GET /student/feedbacks - Nhan xet tu giao vien
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/feedbacks`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Hoc sinh xem nhan xet ma giao vien da gui cho minh.

Requires: Bearer JWT (Role: STUDENT)

Response 200: List<TeacherFeedback>

---
#### 🔹 GET /student/class - Thong tin lop hoc cua toi
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/class`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Hoc sinh xem thong tin lop hoc minh dang theo hoc.

Requires: Bearer JWT (Role: STUDENT)

Response 200: SchoolStudent

---
### 📂 7. Earth Map APIs (Public - Khong can JWT)
*Du lieu ban do 3D Earth - public, khong can xac thuc.
Base path: /api/earth*

#### 🔹 GET /earth/continents - Danh sach chau luc
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/continents`
- **Mô tả:**
Lay danh sach tat ca cac chau luc.

Auth: Khong can JWT

Response 200: ApiResponse<List<Continent>>
- **Ví dụ Response:**
  - *Get Continents 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": [
          {
              "id": "1",
              "name": "Chau A",
              "slug": "asia"
          },
          {
              "id": "2",
              "name": "Chau Au",
              "slug": "europe"
          },
          {
              "id": "3",
              "name": "Chau Phi",
              "slug": "africa"
          },
          {
              "id": "4",
              "name": "Chau My",
              "slug": "americas"
          },
          {
              "id": "5",
              "name": "Chau Dai Duong",
              "slug": "oceania"
          }
      ]
  }
  ```

---
#### 🔹 GET /earth/continents/{slug}/countries/geojson - GeoJSON quoc gia theo chau luc
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/continents/{{continentSlug}}/countries/geojson`
- **Mô tả:**
Lay du lieu GeoJSON cua tat ca quoc gia trong mot chau luc.

Auth: Khong can JWT
Path param: continentSlug (string) - slug chau luc: asia, europe, africa, americas, oceania
Produces: application/json (raw GeoJSON string)

Response 200: GeoJSON FeatureCollection

---
#### 🔹 GET /earth/countries/{slug}/provinces - Tinh/bang trong quoc gia
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/countries/{{countrySlug}}/provinces`
- **Mô tả:**
Lay danh sach tinh/bang trong mot quoc gia.

Auth: Khong can JWT
Path param: countrySlug (string) - slug quoc gia: vietnam, japan, china, ...

Response 200: ApiResponse<List<ProvinceDto>>
- **Ví dụ Response:**
  - *Get Provinces 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": [
          {
              "id": "1",
              "name": "Ha Noi",
              "slug": "ha-noi"
          },
          {
              "id": "2",
              "name": "TP Ho Chi Minh",
              "slug": "ho-chi-minh"
          }
      ]
  }
  ```

---
#### 🔹 GET /earth/countries/{slug}/provinces/geojson - GeoJSON tinh/bang
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/countries/{{countrySlug}}/provinces/geojson`
- **Mô tả:**
Lay du lieu GeoJSON cua cac tinh/bang trong mot quoc gia.

Auth: Khong can JWT
Path param: countrySlug (string)
Produces: application/json (raw GeoJSON string)

Response 200: GeoJSON FeatureCollection

---
#### 🔹 GET /earth/search - Tim kiem theo khoang san / khi hau
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/search`
- **Mô tả:**
Tim kiem vung dia ly theo khoang san va/hoac khi hau.

Auth: Khong can JWT
Query params (tat ca optional):
- minerals (List<String>): Ten khoang san (vi du: gold, coal, iron, copper)
- climates (List<String>): Ten khi hau (vi du: tropical, desert, temperate)

Response 200: ApiResponse<Set<GeoTargetDto>>
GeoTargetDto: { targetType, slug, name }
- **Ví dụ Response:**
  - *Search 200* (Status: 200 OK)
  ```json
  {
      "success": true,
      "message": "Thanh cong",
      "data": [
          {
              "targetType": "COUNTRY",
              "slug": "vietnam",
              "name": "Vietnam"
          },
          {
              "targetType": "PROVINCE",
              "slug": "ha-noi",
              "name": "Ha Noi"
          }
      ]
  }
  ```

---
#### 🔹 GET /earth/entities/{targetType}/{slug}/climates - Khi hau cua vung
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/{{targetType}}/{{targetSlug}}/climates`
- **Mô tả:**
Lay du lieu khi hau cua mot vung dia ly.

Auth: Khong can JWT
Path params:
- targetType (TargetType enum): CONTINENT | COUNTRY | PROVINCE
- slug (string): Slug cua vung dia ly

Response 200: ApiResponse<List<GeoClimate>>

---
#### 🔹 GET /earth/entities/{targetType}/{slug}/minerals - Khoang san cua vung
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/{{targetType}}/{{targetSlug}}/minerals`
- **Mô tả:**
Lay du lieu khoang san cua mot vung dia ly.

Auth: Khong can JWT
Path params:
- targetType: CONTINENT | COUNTRY | PROVINCE
- slug: Slug cua vung

Response 200: ApiResponse<List<GeoMineral>>

---
#### 🔹 GET /earth/entities/{targetType}/{slug}/species - Dong thuc vat cua vung
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/{{targetType}}/{{targetSlug}}/species`
- **Mô tả:**
Lay du lieu dong vat va thuc vat cua mot vung dia ly.

Auth: Khong can JWT
Path params:
- targetType: CONTINENT | COUNTRY | PROVINCE
- slug: Slug cua vung

Response 200: ApiResponse<List<GeoSpecies>>

---
#### 🔹 GET /earth/entities/{targetType}/{slug}/statistics - Thong ke lich su cua vung
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/{{targetType}}/{{targetSlug}}/statistics`
- **Mô tả:**
Lay du lieu thong ke lich su (dan so, GDP...) cua mot vung dia ly.

Auth: Khong can JWT
Path params:
- targetType: CONTINENT | COUNTRY | PROVINCE
- slug: Slug cua vung
Query params (optional):
- startYear (Integer): Nam bat dau loc
- endYear (Integer): Nam ket thuc loc

Response 200: ApiResponse<List<GeoStatistic>>

---
### 📂 8. Earth Admin APIs (Role: ADMIN)
*Quan tri du lieu ban do Earth.
Base path: /api/admin/earth
Role: ADMIN*

#### 🔹 GET /admin/earth/ping - Kiem tra ket noi Admin Earth API
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/admin/earth/ping`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Kiem tra ket noi den Earth Admin API.

Requires: Bearer JWT (Role: ADMIN)

Response 200: String (text/plain)

Note: Cac CRUD endpoints cho LuClimates, LuMinerals, LuSpecies
va PUT endpoints cho GeoClimates, GeoMinerals, GeoSpecies
dang duoc phat trien (TODO trong code source).
- **Ví dụ Response:**
  - *Admin Ping 200* (Status: 200 OK)
  ```json
  Earth Admin API is ready for implementation.
  ```

---
### 📂 9. WebSocket - Live Session (STOMP)
*WebSocket STOMP endpoints cho buoi hoc truc tiep (Earth Presentation Mode).

Ket noi: ws://localhost:8080/ws
Protocol: STOMP over WebSocket

Luong hoat dong:
1. Teacher goi REST POST /teacher/classes/{classId}/sessions/start
2. Teacher ket noi WS va subscribe /topic/classes/{classId}/presentation
3. Teacher gui sync: /app/classes/{classId}/sessions/sync
4. Student/Projector subscribe /topic/classes/{classId}/presentation
5. Late joiner subscribe /app/classes/{classId}/presentation (nhan state hien tai ngay)
6. Teacher disconnect -> WS handleTeacherDisconnect() tu dong goi*

#### 🔹 [REST] POST /teacher/classes/{classId}/sessions/start
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/start`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Bat dau buoi hoc live qua REST API truoc khi ket noi WebSocket STOMP.

Response 200: ClassSessionDto

---
#### 🔹 [REST] POST /teacher/classes/{classId}/sessions/end
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/end`
- **Headers:** `Authorization: Bearer {{jwt_token}}`
- **Mô tả:**
Ket thuc buoi hoc live qua REST API.

Response 200: Void

Note: Giao vien disconnect WebSocket cung tu dong goi handleTeacherDisconnect()

---
#### 🔹 [WS STOMP] /app/classes/{classId}/sessions/sync - Teacher Sync (REFERENCE)
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/sync`
- **Headers:** `Content-Type: application/json, Authorization: Bearer {{jwt_token}}`
- **Body:**
```json
{
    "sessionId": "00000000-0000-0000-0000-000000000001",
    "action": "CAMERA_MOVE",
    "cameraPosition": {
        "lat": 21.0285,
        "lng": 105.8542,
        "altitude": 1000000.0,
        "pitch": 0.0,
        "heading": 0.0
    },
    "targetType": null,
    "targetSlug": null,
    "timestamp": 1726387200000
}
```
- **Mô tả:**
WebSocket STOMP endpoint - Khong test truc tiep trong Postman HTTP tab.

=== Cau hinh WebSocket ===
Connection URL: ws://localhost:8080/ws
Protocol: STOMP over WebSocket
Auth: Gui JWT trong header khi STOMP CONNECT

=== STOMP Destinations ===
Teacher GUI (send): /app/classes/{classId}/sessions/sync
Nhan broadcast (subscribe): /topic/classes/{classId}/presentation
Late Joiner (subscribe + nhan state hien tai ngay): /app/classes/{classId}/presentation

=== EarthSyncMessage Schema ===
{
  "sessionId": UUID,
  "action": "CAMERA_MOVE" | "TARGET_CLICK" | "PANEL_OPEN",
  "cameraPosition": {
    "lat": double,
    "lng": double,
    "altitude": double (met),
    "pitch": double,
    "heading": double
  },
  "targetType": string | null (vi du: "animal", "mineral"),
  "targetSlug": string | null,
  "timestamp": long (Unix ms - dung cho LERP jitter handling)
}

=== Security ===
Chi TEACHER la owner cua lop moi duoc gui sync messages.
Moi message duoc kiem tra role va quyen so huu lop.

---
### 📂 10. Test Flows - End to End
*Cac luong test tich hop hoan chinh. Chay theo thu tu de test end-to-end.*

#### 📦 Flow 1: Parent Register Login Create Child
*Luong: Parent dang ky -> dang nhap -> tao tai khoan cho con -> xem danh sach con*

##### 🔹 Step 1: Register Parent
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/register`
- **Body:**
```json
{
    "fullName": "Phu Huynh Test",
    "email": "test.parent@pawspath.com",
    "password": "Password123",
    "relationshipType": "PARENT"
}
```


##### 🔹 Step 2: Login Parent
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/login`
- **Body:**
```json
{
    "identifier": "test.parent@pawspath.com",
    "password": "Password123"
}
```


##### 🔹 Step 3: Create Student (Child)
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/users/students`
- **Body:**
```json
{
    "fullName": "Con Cua Test",
    "birthYear": 2015
}
```


##### 🔹 Step 4: Get My Profile (Parent)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/me`


##### 🔹 Step 5: Get My Children (Parent API)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children`


##### 🔹 Step 6: Get My Students (Users API)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/students`


##### 🔹 Step 7: Get Student Detail
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/users/students/{{studentId}}`


#### 📦 Flow 2: Teacher Session Attendance Homework
*Luong: Teacher dang nhap -> bat dau buoi hoc -> nop diem danh -> giao bai tap -> gui nhan xet -> ket thuc*

##### 🔹 Step 1: Login Teacher
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/login`
- **Body:**
```json
{
    "identifier": "teacher@school.com",
    "password": "Password123"
}
```


##### 🔹 Step 2: Get My Classes
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes`


##### 🔹 Step 3: Start Live Session
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/start`


##### 🔹 Step 4: Get Students in Class
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/students`


##### 🔹 Step 5: Submit Attendance
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/attendances`
- **Body:**
```json
{
    "date": "2024-09-15",
    "students": [
        {
            "studentId": "{{studentId}}",
            "status": "PRESENT"
        }
    ]
}
```


##### 🔹 Step 6: Create Homework
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/homeworks`
- **Body:**
```json
{
    "title": "Kham pha Chau A",
    "description": "Tim hieu cac quoc gia Chau A",
    "type": "EXPLORE",
    "dueDate": "2024-09-22T23:59:00"
}
```


##### 🔹 Step 7: View Homework Submissions
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/homeworks/{{homeworkId}}/submissions`


##### 🔹 Step 8: Send Feedback to Student
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/students/{{studentId}}/feedbacks`
- **Body:**
```json
{
    "type": "KUDOS",
    "message": "Em hoc rat tot!"
}
```


##### 🔹 Step 9: End Live Session
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/teacher/classes/{{classId}}/sessions/end`


#### 📦 Flow 3: Student Login Submit Homework
*Luong: Student dang nhap bang username -> xem bai tap -> nop bai -> xem lich su*

##### 🔹 Step 1: Login Student by Username
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/login`
- **Body:**
```json
{
    "identifier": "pth.hs2841",
    "password": "Password123"
}
```


##### 🔹 Step 2: Get My Class Info
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/class`


##### 🔹 Step 3: Get My Homeworks
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/homeworks`


##### 🔹 Step 4: Submit Homework
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/student/homeworks/{{homeworkId}}/submit`
- **Body:**
```json
{
    "score": 9.0
}
```


##### 🔹 Step 5: Get My Attendance
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/attendance`


##### 🔹 Step 6: Get My Feedbacks
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/student/feedbacks`


#### 📦 Flow 4: Explore Earth Map Public
*Luong: Kham pha du lieu ban do Earth (khong can login)*

##### 🔹 Step 1: Get All Continents
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/continents`


##### 🔹 Step 2: Get Countries GeoJSON (Asia)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/continents/asia/countries/geojson`


##### 🔹 Step 3: Get Provinces (Vietnam)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/countries/vietnam/provinces`


##### 🔹 Step 4: Get Provinces GeoJSON (Vietnam)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/countries/vietnam/provinces/geojson`


##### 🔹 Step 5: Get Vietnam Climates
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/COUNTRY/vietnam/climates`


##### 🔹 Step 6: Get Vietnam Minerals
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/COUNTRY/vietnam/minerals`


##### 🔹 Step 7: Get Vietnam Species
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/COUNTRY/vietnam/species`


##### 🔹 Step 8: Get Vietnam Statistics (1900-2024)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/entities/COUNTRY/vietnam/statistics`


##### 🔹 Step 9: Search by Mineral (gold)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/search`


##### 🔹 Step 10: Search by Climate (tropical)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/search`


##### 🔹 Step 11: Search Combined (gold + tropical)
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/earth/search`


#### 📦 Flow 5: Parent View Child Progress
*Luong: Parent xem tien do hoc tap cua con - diem danh, bai tap, nhan xet, hoat dong Earth*

##### 🔹 Step 1: Login Parent
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/auth/login`
- **Body:**
```json
{
    "identifier": "parent@pawspath.com",
    "password": "Password123"
}
```


##### 🔹 Step 2: Get My Children
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children`


##### 🔹 Step 3: View Child Attendance
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/attendance`


##### 🔹 Step 4: View Child Homeworks
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/homeworks`


##### 🔹 Step 5: View Child Feedbacks
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/feedbacks`


##### 🔹 Step 6: View Child Earth Activities
- **Method:** `GET`
- **Endpoint:** `{{baseUrl}}/parent/children/{{childId}}/activities`


##### 🔹 Step 7: Link to School Student
- **Method:** `POST`
- **Endpoint:** `{{baseUrl}}/users/links`
- **Body:**
```json
{
    "username": "school.student.username",
    "verificationCode": "VERIFY123"
}
```

