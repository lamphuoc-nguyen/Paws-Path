# Paws & Path — API Test Suite (JUnit5 + Rest Assured + Testcontainers)

Bộ test này generate từ `Kich_ban_Test_API_Paws_and_Path.md` (7 flow A–G) và Postman Collection thật của dự án. Mục tiêu: chạy `mvn test` một lần là bao phủ hết các luồng chính, không cần viết/chạy test tay từng cái.

## 1. Cách gắn vào project hiện có (KHÔNG phải project mới)

1. Copy toàn bộ `src/test/java/com/pawspath/apitest/` vào project của bạn, **đổi package** cho khớp base package thật (vd `com.yourteam.pawspath`) — dùng "Refactor > Rename Package" trong IDE để tránh sai sót thủ công.
2. Nếu `Application.java` chính không nằm cùng package gốc, thêm `classes = YourApplication.class` vào `@SpringBootTest` trong `BaseApiTest.java`.
3. Thêm dependency từ `pom-dependencies-snippet.xml` vào `pom.xml` hiện tại (không ghi đè, chỉ bổ sung).
4. Copy `.github/workflows/api-tests.yml` vào thư mục `.github/workflows/` của repo (nếu đã có workflow khác, merge job vào, đừng đè).
5. Chạy thử local: `mvn test -Dtest=P0_AuthFlowTest` trước để xác nhận kết nối Testcontainers + app context OK, rồi mới chạy full suite.

## 2. Cấu trúc & mức độ ưu tiên

| Nhóm | File | Số test | Bắt buộc pass? |
|---|---|---|---|
| P0 | `P0_AuthFlowTest`, `P0_ParentFlowTest`, `P0_SchoolAdminFlowTest`, `P0_TeacherFlowTest`, `P0_StudentFlowTest` | ~35 | **Có** — chặn merge nếu fail |
| P1 | `P1_EarthPublicApiTest` (data-driven), `P1_ReportAndParentTrackingTest` | ~15 | **Có** |
| P2 | `P2_MiscApiTest` | ~2 | Không — chạy nhưng không chặn CI (`continue-on-error: true`) |

`BaseApiTest` seed dữ liệu **1 lần duy nhất** cho cả suite (`@BeforeAll` + `@TestInstance(PER_CLASS)`), các test class dùng lại `parentToken`, `classId`, `studentId`... thay vì tự tạo lại — đây là phần giúp giảm thời gian chạy/viết so với cách viết test độc lập từng cái.

## 3. ⚠️ Assumption cần bạn xác nhận trước khi tin tưởng 100% kết quả

Mình chỉ có Postman collection + response mẫu đã lưu sẵn, **chưa chạy được thật** (không có quyền truy cập server của bạn). Những chỗ sau là suy đoán hợp lý nhất từ dữ liệu có sẵn — cần bạn chạy thử và sửa nếu sai:

1. **Envelope response không đồng nhất** (phát hiện quan trọng nhất):
   - `auth/*`, `users/*`, `earth/*` → `{"success":true,"data":{...}}`
   - `school-admin/school`, `school-admin/classes`, `teacher/.../sessions/start` → trả thẳng object, **không có** `data` wrapper
   - Các endpoint còn lại (attendances, homeworks, feedbacks, student/submit...) **không có response mẫu** trong collection → test hiện assert `statusCode` là chính, chưa assert sâu vào field. Nên bổ sung assertion sau khi bạn xác nhận format thật.

2. **Lấy password học sinh để test đăng nhập Student** (`P0_StudentFlowTest`): mình dùng `POST /users/students/{id}/reset-password` và giả định response trả password mới ở `data` (string) hoặc `data.newPassword`. Nếu BE không bao giờ trả password qua API (gửi qua kênh khác vì bảo mật), **test Student flow sẽ fail ngay ở `@BeforeAll`** — cần bạn cung cấp cơ chế thay thế cho môi trường test (vd seed password cố định qua SQL script, hoặc endpoint riêng cho QA).

3. **Business rule chưa rõ, test chỉ assert "không lỗi 500"** thay vì assert status code cụ thể:
   - Enrol học sinh trùng lặp vào cùng lớp (`P0_SchoolAdminFlowTest.enrol_trung_lap_...`)
   - Học sinh nộp bài 2 lần cùng 1 homework (`P0_StudentFlowTest.nop_bai_lan_2_...`)
   - Logic AND/OR khi `earth/search` kết hợp `minerals` + `climates`

   Sau khi confirm với BE, nên sửa các test này sang assert status code chính xác (409/400 hay 200 idempotent).

4. **Role ADMIN**: Postman collection chỉ cho đăng ký PARENT/TEACHER/SCHOOL_ADMIN qua `/auth/register`, không thấy cách tạo tài khoản ADMIN. `P2_MiscApiTest` hiện dùng tạm token SchoolAdmin để kiểm tra bị từ chối (403) — chưa test được case ADMIN thật gọi thành công.

## 4. Thứ tự chạy khuyến nghị

```
P0_AuthFlowTest
P0_ParentFlowTest        (cần BaseApiTest.seedOnce đã chạy)
P0_SchoolAdminFlowTest
P0_TeacherFlowTest       (tạo homeworkId dùng chung)
P0_StudentFlowTest       (cần homeworkId từ Teacher flow + password từ reset)
P1_EarthPublicApiTest    (độc lập, public API)
P1_ReportAndParentTrackingTest  (cần dữ liệu từ Teacher + Student flow)
P2_MiscApiTest
```

JUnit5 mặc định không đảm bảo thứ tự giữa các test **class**. Nếu CI chạy sai thứ tự và fail do phụ thuộc dữ liệu chéo giữa class, có 2 lựa chọn:
- Dùng Maven Surefire `<runOrder>alphabetical</runOrder>` (tên file đã đặt P0 → P1 → P2 nên alphabetical là đúng thứ tự mong muốn), hoặc
- Gộp các flow phụ thuộc nhau vào chung 1 class với `@TestMethodOrder` (đã áp dụng bên trong từng flow).

Thêm vào `pom.xml` nếu muốn ép thứ tự chạy giữa các class:
```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-surefire-plugin</artifactId>
    <configuration>
        <runOrder>alphabetical</runOrder>
    </configuration>
</plugin>
```

## 5. Chạy local

```bash
# Yêu cầu: Docker đang chạy (Testcontainers cần Docker daemon)
mvn test -Dtest=P0_AuthFlowTest        # test nhanh 1 class để xác nhận setup OK
mvn test -Dtest="P0_*Test"             # toàn bộ P0
mvn test                               # toàn bộ suite
```

## 6. Việc CHƯA cover (theo đúng gap đã ghi trong test plan)

- Import Excel hàng loạt, sinh QR/PDF thẻ học sinh, dashboard giờ tương tác 3D, cấu hình giờ chơi của Parent, tính năng "thả tim" feedback, WebSocket STOMP session sync — **chưa có API tương ứng trong collection** nên chưa thể viết test tự động. Xem mục 11 trong `Kich_ban_Test_API_Paws_and_Path.md` để biết danh sách cần confirm với BE.
