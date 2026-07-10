# Kịch bản Test API — Paws & Path (Happy Path / Success Case)

> Mục tiêu: Với mỗi luồng nghiệp vụ mô tả trong `user_role_flows_suggestion.md`, ánh xạ sang các API thực tế có trong `Paws_Path_Postman_Collection.json` và định nghĩa test case đảm bảo API trả về **success** (HTTP 2xx, đúng schema, đúng business rule).
>
> **Base URL:** `http://localhost:8080/api`
> **Auth:** Bearer JWT — header `Authorization: Bearer {{jwt_token}}` (lấy từ response của `POST /auth/login`)
> **Quy ước status mong đợi:** `200 OK` cho GET/PUT, `201 Created` cho POST tạo mới (nếu BE trả 200 cho POST cũng chấp nhận, ghi chú lại), `204 No Content` cho DELETE.

---

## 0. Ma trận đối chiếu Flow (MD) ↔ API (Postman)

| Flow trong tài liệu | Vai trò | API thực tế tương ứng | Ghi chú độ khớp |
|---|---|---|---|
| 1.1 Khởi tạo & cấp phát tài khoản hàng loạt | School Admin | `POST /school-admin/classes`, `POST /school-admin/students/enrol` | **Chưa khớp hoàn toàn**: collection **không có** API import Excel hàng loạt, không có API sinh QR/PDF thẻ học sinh. Cần làm rõ với BE hoặc test thủ công từng học sinh qua `POST /users/students` + `POST /school-admin/students/enrol`. |
| 1.2 Báo cáo tổng quan toàn trường | School Admin | `GET /school-admin/reports/attendance`, `GET /school-admin/reports/homework` | Có sẵn nhưng **không có** API "dashboard tổng hợp giờ tương tác 3D" — hiện chỉ có báo cáo điểm danh & bài tập. |
| 2.1 Dùng bản đồ làm giáo cụ (Presentation Mode) | Teacher | `GET /earth/*` (public) | API Earth là public, không có tham số "Presentation Mode" riêng — FE tự xử lý UI. |
| 2.2 Giao nhiệm vụ khám phá | Teacher | `POST /teacher/classes/{classId}/homeworks` | Khớp. `type: EXPLORE` dùng cho nhiệm vụ khám phá bản đồ. |
| 2.3 Theo dõi & nhận xét (Kudos/Nhắc nhở) | Teacher | `POST /teacher/students/{studentId}/feedbacks` (`type: KUDOS`) | Khớp. Cần xác nhận BE có type `REMINDER`/nhắc nhở hay chỉ có `KUDOS`. |
| 3.1 Liên kết tài khoản & cấu hình giờ dùng | Parent | `POST /auth/register`, `POST /users/students` (Cách A), `POST /users/links` (Cách B) | **Thiếu API**: không có endpoint cấu hình "khung giờ cho phép / giới hạn phút/ngày" trong collection. Cần bổ sung hoặc xác nhận đây là tính năng chưa triển khai BE. |
| 3.2 Theo dõi lộ trình khám phá | Parent | `GET /parent/children/{childId}/activities` | Khớp. |
| 3.3 Tương tác với nhà trường | Parent | `GET /parent/children/{childId}/feedbacks` | Khớp cho phần xem nhận xét; phần "thả tim/like" **chưa có API**. |

**Kết luận nhanh:** ~70% luồng có API tương ứng đầy đủ, phần còn lại (import hàng loạt, cấu hình giờ chơi, like feedback, dashboard tổng hợp) là **gap** cần confirm với đội BE trước khi viết test case chi tiết cho các phần đó — bên dưới các API này được đánh dấu `[CHƯA CÓ API]`.

---

## 1. Chuẩn bị dữ liệu test (Test Data & Biến môi trường)

| Biến Postman | Mô tả | Nguồn lấy giá trị |
|---|---|---|
| `baseUrl` | `http://localhost:8080/api` | Có sẵn |
| `jwt_token` / `refresh_token` | Token đăng nhập | Set tự động qua script `Tests` của request Login |
| `studentId` | ID học sinh vừa tạo | Lấy từ response `POST /users/students` |
| `classId` | ID lớp vừa tạo | Lấy từ response `POST /school-admin/classes` |
| `homeworkId` | ID bài tập vừa giao | Lấy từ response `POST /teacher/classes/{classId}/homeworks` |
| `childId` | ID con (dưới góc nhìn Parent) | = `studentId` sau khi link/tạo |
| `continentSlug` / `countrySlug` | `asia` / `vietnam` | Có sẵn, dữ liệu mẫu |

**Tài khoản test cần chuẩn bị trước (do `role`/`SCHOOL_ADMIN`/`TEACHER` là mock-register nên môi trường thật có thể yêu cầu Admin tạo sẵn):**
- 1 Parent (tự đăng ký)
- 1 School Admin
- 1 Teacher (đã được gán vào ít nhất 1 lớp, hoặc tạo lớp gán teacherId = chính họ)
- 1 Student (được tạo bởi Parent hoặc enrol bởi School Admin)

**Postman Test Script mẫu để auto-lưu token (gắn vào tab Tests của `POST /auth/login`):**
```javascript
const res = pm.response.json();
pm.collectionVariables.set("jwt_token", res.accessToken);
pm.collectionVariables.set("refresh_token", res.refreshToken);
```

---

## 2. FLOW A — Parent: Đăng ký → Đăng nhập → Tạo con → Xem hồ sơ

**Vai trò:** Parent | **Bám sát mục 3.1 (Cách A)** trong tài liệu flow

| # | API | Method & Path | Precondition | Request Body / Params | Expected Result (Success) |
|---|---|---|---|---|---|
| A1 | Đăng ký Parent | `POST /auth/register` | Email chưa tồn tại | `{"fullName":"Nguyen Van A","email":"parent01@test.com","password":"Password123","relationshipType":"PARENT"}` | `201/200`, response chứa `id`, `email`, `role: PARENT`. Không lộ `password` trong response. |
| A2 | Đăng nhập | `POST /auth/login` | Tài khoản A1 đã tồn tại | `{"identifier":"parent01@test.com","password":"Password123"}` | `200`, response có `accessToken`, `refreshToken`, TTL hợp lệ. Lưu `jwt_token`. |
| A3 | Tạo học sinh (con) | `POST /users/students` | Có `jwt_token` của Parent | `{"fullName":"Tran Thi B","birthYear":2015}` | `201/200`, trả về `studentId`, `username` tự sinh, liên kết `parentId` = user A1. Lưu `studentId`. |
| A4 | Xem profile bản thân | `GET /users/me` | Có `jwt_token` | — | `200`, `role: PARENT`, đúng `email` đã đăng ký. |
| A5 | Danh sách học sinh của Parent | `GET /users/students` | Đã có A3 | — | `200`, mảng chứa đúng 1 phần tử với `id = studentId` ở A3. |
| A6 | Chi tiết 1 học sinh | `GET /users/students/{studentId}` | `studentId` hợp lệ, thuộc Parent hiện tại | — | `200`, đầy đủ thông tin `fullName`, `birthYear`, `username`. |
| A7 | Reset mật khẩu học sinh | `POST /users/students/{studentId}/reset-password` | Student thuộc Parent | — | `200`, trả về mật khẩu mới (hoặc thông báo đã gửi), không lỗi 403. |

**Assertion chung cho mọi bước:** response time < 1s (môi trường local), `Content-Type: application/json`, không có field `null` bất thường ở các field bắt buộc.

---

## 3. FLOW B — School Admin: Tạo lớp → Enrol học sinh → Báo cáo

**Vai trò:** School Admin | **Bám sát mục 1.1 & 1.2**

| # | API | Method & Path | Precondition | Request Body | Expected Result |
|---|---|---|---|---|---|
| B1 | Đăng nhập School Admin | `POST /auth/login` | Tài khoản School Admin có sẵn | `{"identifier":"admin@school.com","password":"Password123"}` | `200`, `role: SCHOOL_ADMIN`, có `jwt_token`. |
| B2 | Xem thông tin trường | `GET /school-admin/school` | Đã login | — | `200`, trả về `schoolId`, `name`, `address`. |
| B3 | Tạo lớp học mới | `POST /school-admin/classes` | teacherId hợp lệ đã tồn tại | `{"name":"Lop 5A","grade":"5","academicYear":"2024-2025","teacherId":"<teacherId có thật>"}` | `201/200`, trả `classId`. Lưu `classId`. |
| B4 | Danh sách lớp học | `GET /school-admin/classes` | Sau B3 | — | `200`, mảng chứa lớp vừa tạo. |
| B5 | Cập nhật lớp học | `PUT /school-admin/classes/{classId}` | `classId` tồn tại | `{"name":"Lop 5A - Updated","grade":"5"}` | `200`, field `name` đã đổi đúng. |
| B6 | Thêm học sinh vào lớp | `POST /school-admin/students/enrol` | `studentId`, `classId` hợp lệ, cùng trường | `{"studentId":"<studentId>","classId":"<classId>","academicYear":"2024-2025"}` | `201/200`, không lỗi trùng enrol. |
| B7 | Học sinh trong lớp | `GET /school-admin/classes/{classId}/students` | Sau B6 | — | `200`, danh sách chứa `studentId` vừa enrol. |
| B8 | Báo cáo điểm danh | `GET /school-admin/reports/attendance` | Có dữ liệu điểm danh (chạy sau Flow C) | Query gợi ý: `?classId=&from=&to=` (xác nhận với BE) | `200`, cấu trúc báo cáo hợp lệ, tổng số khớp dữ liệu đã nộp. |
| B9 | Báo cáo bài tập | `GET /school-admin/reports/homework` | Có dữ liệu bài tập | tương tự B8 | `200`, số liệu tổng hợp đúng. |
| B10 | Xóa học sinh (dọn dẹp test) | `DELETE /school-admin/students/{studentId}` | Cuối kịch bản, không ảnh hưởng flow khác | — | `204`, học sinh không còn xuất hiện ở B7 khi gọi lại. |
| B11 | Xóa lớp học (dọn dẹp test) | `DELETE /school-admin/classes/{classId}` | Sau B10, lớp không còn học sinh | — | `204`. |

---

## 4. FLOW C — Teacher: Dạy học trực tuyến / Điểm danh / Giao bài / Nhận xét

**Vai trò:** Teacher | **Bám sát mục 2.1, 2.2, 2.3**

| # | API | Method & Path | Precondition | Request Body | Expected Result |
|---|---|---|---|---|---|
| C1 | Đăng nhập Teacher | `POST /auth/login` | Tài khoản Teacher có sẵn, đã gán lớp | `{"identifier":"teacher@pawspath.com","password":"Password123"}` | `200`, `role: TEACHER`. |
| C2 | Lớp học của giáo viên | `GET /teacher/classes` | Đã login | — | `200`, danh sách chứa `classId` đã tạo ở B3. |
| C3 | Bắt đầu buổi học live | `POST /teacher/classes/{classId}/sessions/start` | `classId` thuộc giáo viên | (body rỗng hoặc metadata tùy BE) | `200/201`, trả `sessionId`, `status: LIVE`. |
| C4 | Học sinh trong lớp (Teacher xem) | `GET /teacher/classes/{classId}/students` | — | — | `200`, khớp danh sách đã enrol ở B6. |
| C5 | Sử dụng bản đồ 3D làm giáo cụ | `GET /earth/entities/COUNTRY/vietnam/climates`, `.../minerals`, `.../species` | Public, không cần token | — | `200` cho mỗi API, dữ liệu địa lý hiển thị đúng để trình chiếu. |
| C6 | Nộp điểm danh | `POST /teacher/classes/{classId}/attendances` | Buổi học đã start (C3), có ≥1 học sinh | `{"date":"2024-09-15","students":[{"studentId":"<id>","status":"PRESENT"}]}` | `201/200`, không trùng lặp điểm danh cùng ngày. |
| C7 | Giao nhiệm vụ khám phá | `POST /teacher/classes/{classId}/homeworks` | — | `{"title":"Kham pha Chau A","description":"...","type":"EXPLORE","dueDate":"2024-12-31T23:59:00"}` | `201/200`, trả `homeworkId`. Lưu lại. **Lưu ý:** `dueDate` phải ở tương lai để test flow nộp bài (Flow D) hợp lệ. |
| C8 | Danh sách bài tập trong lớp | `GET /teacher/classes/{classId}/homeworks` | Sau C7 | — | `200`, chứa bài vừa tạo. |
| C9 | Xem bài nộp (sau khi học sinh nộp — chạy sau Flow D) | `GET /teacher/classes/{classId}/homeworks/{homeworkId}/submissions` | Học sinh đã nộp bài (D-flow) | — | `200`, danh sách bài nộp có `studentId`, `score`. |
| C10 | Gửi nhận xét (Kudos) | `POST /teacher/students/{studentId}/feedbacks` | — | `{"type":"KUDOS","message":"Em hoc rat cham chi..."}` | `201/200`, feedback xuất hiện sau ở Parent (`GET /parent/children/{childId}/feedbacks`) và Student (`GET /student/feedbacks`). |
| C11 | Kết thúc buổi học live | `POST /teacher/classes/{classId}/sessions/end` | Session đang LIVE (C3) | — | `200`, `status: ENDED`. |

---

## 5. FLOW D — Student: Đăng nhập → Xem lớp/bài tập → Nộp bài

**Vai trò:** Student | **Bám sát mô tả "học sinh vào app để chơi và hoàn thành nhiệm vụ" (mục 2.2, bước 4)**

| # | API | Method & Path | Precondition | Request Body | Expected Result |
|---|---|---|---|---|---|
| D1 | Đăng nhập bằng username | `POST /auth/login` | Học sinh đã có username/password (sinh ra ở A3) | `{"identifier":"<username tự sinh>","password":"<mật khẩu tự sinh hoặc đã reset>"}` | `200`, `role: STUDENT`. |
| D2 | Thông tin lớp học của tôi | `GET /student/class` | Học sinh đã enrol vào lớp (B6) | — | `200`, đúng `classId` = B3. |
| D3 | Bài tập của tôi | `GET /student/homeworks` | Sau C7 | — | `200`, chứa `homeworkId` với `type: EXPLORE`, chưa nộp (`submitted: false`). |
| D4 | Nộp bài tập | `POST /student/homeworks/{homeworkId}/submit` | `homeworkId` còn hạn (`dueDate` > hiện tại) | `{"score":8.5}` | `201/200`, `status: SUBMITTED`. **Test bổ sung:** gọi lại lần 2 để kiểm tra hệ thống có chặn nộp trùng hay cho phép cập nhật điểm (xác nhận business rule). |
| D5 | Điểm danh của tôi | `GET /student/attendance` | Sau C6 | — | `200`, thấy bản ghi `PRESENT` ngày 2024-09-15. |
| D6 | Nhận xét từ giáo viên | `GET /student/feedbacks` | Sau C10 | — | `200`, chứa feedback `KUDOS` vừa gửi. |

---

## 6. FLOW E — Parent: Liên kết học sinh trường & Theo dõi tiến độ con

**Vai trò:** Parent | **Bám sát mục 3.1 (Cách B), 3.2, 3.3**

| # | API | Method & Path | Precondition | Request Body | Expected Result |
|---|---|---|---|---|---|
| E1 | Đăng nhập Parent | `POST /auth/login` | — | như A2 | `200` |
| E2 | Liên kết với học sinh trường qua mã | `POST /users/links` | Trường đã cấp `username` + `verificationCode` hợp lệ cho học sinh | `{"username":"pth.hs2841","verificationCode":"ABC123"}` | `201/200`, học sinh xuất hiện trong `GET /users/students` của Parent. **Test âm cần bổ sung riêng:** mã sai → phải trả lỗi 4xx (không thuộc phạm vi "success" nhưng nên test kèm). |
| E3 | Danh sách con (đã bao gồm cả B6-C-D) | `GET /users/students` | — | — | `200`, chứa `childId` |
| E4 | Điểm danh của con | `GET /parent/children/{childId}/attendance` | Sau D5 | — | `200`, khớp dữ liệu điểm danh |
| E5 | Bài tập của con | `GET /parent/children/{childId}/homeworks` | Sau D4 | — | `200`, thấy bài đã nộp và điểm |
| E6 | Nhận xét giáo viên về con | `GET /parent/children/{childId}/feedbacks` | Sau C10 | — | `200`, thấy feedback Kudos |
| E7 | Hoạt động Earth của con | `GET /parent/children/{childId}/activities` | Cần dữ liệu activity log (xác nhận nguồn ghi log — có thể sinh tự động khi Student dùng Earth Map) | — | `200`, danh sách hoạt động khám phá bản đồ |

---

## 7. FLOW F — Earth Map (Public API, không cần JWT)

**Bám sát mục 2.1** — dùng làm giáo cụ trực quan

| # | API | Method & Path | Params | Expected Result |
|---|---|---|---|---|
| F1 | Danh sách châu lục | `GET /earth/continents` | — | `200`, mảng châu lục có `slug`, `name` |
| F2 | GeoJSON quốc gia theo châu lục | `GET /earth/continents/{continentSlug}/countries/geojson` | `continentSlug=asia` | `200`, `Content-Type` chứa `geo+json` hoặc `json`, cấu trúc `FeatureCollection` hợp lệ |
| F3 | Tỉnh/bang trong quốc gia | `GET /earth/countries/{countrySlug}/provinces` | `countrySlug=vietnam` | `200`, danh sách tỉnh không rỗng |
| F4 | GeoJSON tỉnh/bang | `GET /earth/countries/{countrySlug}/provinces/geojson` | `countrySlug=vietnam` | `200`, `FeatureCollection` hợp lệ |
| F5 | Khí hậu của vùng | `GET /earth/entities/{targetType}/{targetSlug}/climates` | `COUNTRY/vietnam` | `200`, danh sách khí hậu |
| F6 | Khoáng sản của vùng | `GET /earth/entities/{targetType}/{targetSlug}/minerals` | `COUNTRY/vietnam` | `200` |
| F7 | Động thực vật của vùng | `GET /earth/entities/{targetType}/{targetSlug}/species` | `COUNTRY/vietnam` | `200` |
| F8 | Thống kê lịch sử của vùng | `GET /earth/entities/{targetType}/{targetSlug}/statistics` | `COUNTRY/vietnam` | `200`, dữ liệu theo mốc thời gian (vd 1900–2024) |
| F9 | Tìm theo khoáng sản | `GET /earth/search?minerals=gold` | — | `200`, kết quả chỉ chứa vùng có khoáng sản `gold` — **đúng với kịch bản 2.1** (Giáo viên lọc "Vàng") |
| F10 | Tìm theo khí hậu | `GET /earth/search?climates=tropical` | — | `200`, kết quả chỉ chứa vùng khí hậu `tropical` — **đúng với kịch bản 2.1** (Giáo viên lọc "Nhiệt đới") |
| F11 | Tìm kết hợp | `GET /earth/search?minerals=gold&climates=tropical` | — | `200`, kết quả là giao của F9 ∩ F10 (AND logic) — cần xác nhận với BE là AND hay OR |

---

## 8. FLOW G — Token lifecycle (bổ trợ, chạy xen kẽ mọi flow)

| # | API | Precondition | Expected Result |
|---|---|---|---|
| G1 | `POST /auth/refresh` | Có `refresh_token` hợp lệ, `access_token` sắp hết hạn hoặc đã hết hạn | `200`, trả `accessToken` mới, `refresh_token` cũ vẫn hoạt động hoặc được xoay vòng (rotate) tùy chính sách |
| G2 | `POST /auth/logout` | Có `jwt_token` hợp lệ | `200/204`, gọi lại API cần auth sau đó phải trả `401` (kiểm tra token đã bị revoke) |

---

## 9. Ma trận phân quyền cần test kèm (Negative — nhưng bổ trợ để đảm bảo "success" đúng nghĩa)

Để đảm bảo response 2xx chỉ xảy ra **đúng đối tượng**, nên bổ sung các case sau song song (không tính là phần chính của "happy path" nhưng cần thiết để coverage đầy đủ):

| Case | Mô tả |
|---|---|
| Teacher gọi API của School Admin (`POST /school-admin/classes`) | Phải trả `403`, không phải `200` |
| Parent gọi API của Teacher (`POST /teacher/classes/{classId}/attendances`) | Phải trả `403` |
| Student gọi API xem con của Parent (`GET /parent/children/{childId}/...`) | Phải trả `403` |
| Gọi bất kỳ API có `Authorization` sai/hết hạn | Phải trả `401` |
| School Admin của trường X thao tác lớp thuộc trường Y | Phải trả `403`/`404` tùy thiết kế |

---

## 10. Trình tự chạy đề xuất (Execution Order) trong Postman/Newman

```
1. Flow A (Parent tạo con)          → sinh studentId (self-managed)
2. Flow B (School Admin tạo lớp)    → sinh classId, teacherId
3. Flow C (Teacher dạy/giao bài)    → sinh sessionId, homeworkId
4. Flow D (Student nộp bài)         → dùng homeworkId từ Flow C
5. Flow E (Parent theo dõi + link)  → dùng childId/classId từ B, C, D
6. Flow F (Earth public)            → độc lập, chạy bất kỳ lúc nào
7. Flow G (Token lifecycle)         → chạy chen giữa hoặc cuối
8. Cleanup (B10, B11)               → chạy cuối cùng
```

Có thể dùng **Newman CLI** để tự động hoá:
```bash
newman run Paws_Path_Postman_Collection.json \
  --folder "10. Test Flows - End to End" \
  --env-var "baseUrl=http://localhost:8080/api" \
  --reporters cli,json \
  --reporter-json-export result.json
```

---

## 11. Các điểm cần xác nhận thêm với đội Backend trước khi chốt test case

1. Import Excel hàng loạt học sinh/giáo viên (mục 1.1) — chưa thấy endpoint trong collection.
2. API sinh/xuất mã QR hoặc PDF thẻ học sinh (mục 1.1, bước 5).
3. Dashboard thống kê "giờ tương tác bản đồ 3D trung bình" cấp trường (mục 1.2) — hiện chỉ có report điểm danh/bài tập.
4. API cấu hình khung giờ & giới hạn thời gian sử dụng của Parent (mục 3.1, bước 3).
5. Tính năng "thả tim/like" nhận xét của Parent (mục 3.3, bước 2).
6. Loại feedback "Nhắc nhở" ngoài `KUDOS` có tồn tại trong enum BE không (mục 2.3, bước 3).
7. Logic AND/OR khi `earth/search` kết hợp nhiều tham số `minerals` + `climates`.
8. Business rule khi Student nộp bài lần 2 cho cùng `homeworkId` (ghi đè điểm hay chặn).
