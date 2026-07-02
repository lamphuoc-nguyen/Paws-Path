# Paws-Path — Business Design Document
> Phiên bản: 2.2 | Cập nhật lần cuối: 2026

---

## 1. Tổng quan sản phẩm

Paws-Path là nền tảng EdTech SaaS hỗ trợ theo dõi tiến trình học tập của học sinh. Hệ thống phục vụ 3 nhóm người dùng chính trong 2 mô hình sử dụng khác nhau.

### Hai mô hình sử dụng

```
PERSONAL / FAMILY                    SCHOOL PACK
─────────────────                    ───────────
Cá nhân, gia đình                    Trường học, tổ chức

Student tự đăng ký                   Trường tạo / mời Student
Parent link vào theo dõi             Trường quản lý theo lớp, năm học
Thanh toán theo gia đình             Thanh toán theo quy mô trường
```

### Nguyên tắc cốt lõi

- Một Student có thể vừa thuộc School vừa có Parent theo dõi — **2 quan hệ hoàn toàn độc lập**
- **Parent là người trả tiền cho Student** — khi Parent hết hạn, Student mất tính năng nhưng không mất tài khoản
- **School không được xâm phạm tài khoản cá nhân** — chỉ có quyền quản lý trong phạm vi trường

---

## 2. Hệ thống Role

### 4 Role trong hệ thống

| Role | Tên gọi | Mô tả |
|---|---|---|
| `STUDENT` | Học sinh | Người dùng chính — thực hiện hoạt động học tập |
| `PARENT` | Phụ huynh | Theo dõi tiến trình con, trả phí cho con |
| `SCHOOL` | Tài khoản trường | Đại diện trường, quản lý học sinh và lớp học |
| `ADMIN` | Quản trị viên | Quản lý toàn bộ hệ thống |

### Nguyên tắc phân quyền

```
STUDENT   → chỉ thấy và làm việc với dữ liệu của mình
PARENT    → chỉ thấy dữ liệu của Student đã linked (và được confirm)
SCHOOL    → chỉ thấy Student thuộc trường mình, trong giới hạn plan
ADMIN     → toàn quyền hệ thống
```

---

## 3. Hệ thống Gói dịch vụ (Plans)

### 3.1 Triết lý thiết kế

- **Quota và giá tiền lưu trong Database** — không hard-code trong code
- Admin có thể thay đổi giá, hạn mức mà không cần deploy lại hệ thống
- Khi đổi giá: tạo plan mới, ẩn plan cũ — người dùng cũ vẫn giữ giá cũ (**Grandfathering**)

### 3.2 Các gói hiện tại

#### Gói Personal (dành cho cá nhân / gia đình)

| Gói | Giá | Chu kỳ | Student tối đa | Parent tối đa | Tính năng |
|---|---|---|---|---|---|
| **FREE** | 0đ | Không hết hạn | 1 | 1 | Cơ bản |
| **FAMILY** | 99.000đ | Tháng | 5 | 2 | AI Report |

#### Gói School (dành cho trường học)

| Gói | Giá | Chu kỳ | Student tối đa | Tính năng |
|---|---|---|---|---|
| **SCHOOL_BASIC** | 499.000đ | Tháng | 100 | AI Report, Export Excel |
| **SCHOOL_PRO** | 999.000đ | Tháng | 500 | Tất cả + Custom Branding, Priority Support, API Access |

### 3.3 Feature Flags

Mỗi plan có các cờ tính năng (bật/tắt):

| Feature | FREE | FAMILY | SCHOOL_BASIC | SCHOOL_PRO |
|---|---|---|---|---|
| AI Report | ❌ | ✅ | ✅ | ✅ |
| Export Excel | ❌ | ❌ | ✅ | ✅ |
| Custom Branding | ❌ | ❌ | ❌ | ✅ |
| Priority Support | ❌ | ❌ | ❌ | ✅ |
| API Access | ❌ | ❌ | ❌ | ✅ |

### 3.4 Grandfathering — Giữ giá cũ cho khách hàng cũ

```
Tháng 1: User A mua FAMILY giá 99.000đ
          → Lưu price_at_purchase = 99.000đ

Tháng 6: Công ty tăng giá FAMILY lên 149.000đ
          → Plan cũ: ẩn đi (không cho mua mới)
          → Plan mới: tạo với giá 149.000đ

Tháng 7: User A gia hạn
          → Vẫn dùng plan cũ với giá 99.000đ ✅

          User B mua mới
          → Phải mua plan mới giá 149.000đ ✅
```

---

## 4. Luồng đăng ký tài khoản

### 4.1 Student / Parent tự đăng ký

```
1. Điền thông tin: email, mật khẩu, họ tên, role
2. Hệ thống tạo tài khoản
3. Tạo thông tin cá nhân (profile)
4. Tạo gói FREE mặc định (không hết hạn)
5. Nếu là STUDENT: tạo invite_code để Parent dùng sau
6. Đăng nhập được ngay
```

### 4.2 School đăng ký

```
1. Điền thông tin: email, mật khẩu, tên trường, liên hệ
2. Hệ thống tạo tài khoản với role = SCHOOL
3. Tạo thông tin trường (tên, địa chỉ, domain email)
4. Tạo gói SCHOOL_BASIC mặc định
5. Trường bắt đầu thêm học sinh ngay
```

---

## 5. Quan hệ Parent — Student (Family Flow)

### 5.1 Quy tắc

- **1 Student chỉ có đúng 1 Parent ACTIVE tại 1 thời điểm**
- Muốn đổi Parent: Student phải reject/hủy link cũ trước
- Parent FREE: tối đa 1 con | Parent FAMILY: tối đa 5 con
- Link phải được Student đồng ý — Parent không thể tự ý link

### 5.2 Luồng link Parent — Student

```
Bước 1 ── Parent khởi tạo
  Parent nhập invite_code của Student (hoặc email Student)
  Hệ thống kiểm tra:
    ✓ Student tồn tại không?
    ✓ Student đã có Parent ACTIVE chưa?
    ✓ Parent còn trong quota (max_linked_parents) không?
  → Tạo yêu cầu link (trạng thái: PENDING)

Bước 2 ── Student xác nhận
  Student nhận thông báo:
  "Phụ huynh [tên] muốn theo dõi tiến trình của bạn"
  Student chọn:
    ✅ Đồng ý → link chuyển ACTIVE → Parent xem được ngay
    ❌ Từ chối → link chuyển REJECTED → Parent không theo dõi được

Bước 3 ── Sau khi ACTIVE
  Parent xem được toàn bộ tiến trình học tập của Student
  Student vẫn kiểm soát hoàn toàn tài khoản của mình
```

### 5.3 Luồng hủy link

```
Parent hủy:
  → Link xóa / INACTIVE
  → Student không còn trong danh sách của Parent

Student hủy:
  → Link xóa / INACTIVE
  → Parent không còn xem được tiến trình
  → Student có thể link với Parent khác

Khi Parent hết hạn gói:
  → Link vẫn giữ nguyên (không xóa lịch sử)
  → Student về FREE (mất tính năng trả phí)
  → Khi Parent gia hạn → Student tự động có tính năng trở lại
```

---

## 6. Quan hệ School — Student (School Flow)

### 6.1 Quy tắc

- **1 Student chỉ ACTIVE ở 1 trường tại 1 thời điểm** (trong cùng năm học)
- School chỉ quản lý Student trong phạm vi quota của gói
- Quyền của School phụ thuộc vào **nguồn gốc tài khoản Student** (`account_origin`)

### 6.2 Hai loại Student trong trường

| | SELF_REGISTERED | SCHOOL_CREATED |
|---|---|---|
| **Nghĩa là** | Student tự đăng ký trước, trường invite vào | Trường tạo hộ tài khoản |
| **Email** | Email cá nhân | Email do trường cấp |
| **Quyền School** | Xem tiến trình, quản lý lớp | Toàn quyền kể cả đổi mật khẩu |
| **Khi School hết hạn** | Chỉ INACTIVE trong trường, account vẫn sống | Bị khóa login hoàn toàn |
| **Tài khoản thuộc về** | Cá nhân Student | Nhà trường |

### 6.3 Luồng thêm Student vào trường

```
Trường nhập thông tin Student (email, mã HS, lớp, khối, năm học)
                │
                ▼
      Email đã tồn tại trong hệ thống?
                │
        ┌───────┴───────┐
       CÓ              KHÔNG
        │                │
        ▼                ▼
  SELF_REGISTERED    SCHOOL_CREATED
  ───────────────    ──────────────
  Tạo yêu cầu       Tạo tài khoản
  PENDING            mới với email
        │            trường cấp
        ▼            → ACTIVE ngay
  Student nhận
  thông báo:
  "Trường [X] mời
  bạn vào lớp [Y]"
        │
   ┌────┴────┐
  ĐỒNG Ý  TỪ CHỐI
   │           │
   ▼           ▼
 ACTIVE    REJECTED
```

### 6.4 Luồng chuyển trường

```
Bước 1: Trường cũ set Student INACTIVE
  → Lịch sử học tập tại trường cũ vẫn được giữ nguyên
  → Student vẫn login bình thường (nếu SELF_REGISTERED)

Bước 2: Trường mới thêm Student
  Nếu SELF_REGISTERED:
    → Tìm thấy email → Invite & Merge (flow bình thường)
    → Student confirm → ACTIVE ở trường mới

  Nếu SCHOOL_CREATED:
    → Tài khoản cũ bị disabled (do trường cũ hết hạn hoặc xóa)
    → Trường mới tạo tài khoản mới hoàn toàn
    → Email trường mới, mật khẩu mới
    → Tài khoản trường cũ vẫn giữ nguyên (disabled, INACTIVE)
      để bảo toàn lịch sử
```

### 6.5 Khi School hết hạn gói

```
Student SCHOOL_CREATED:
  → Bị khóa login (tài khoản do trường sở hữu)
  → Khi trường gia hạn → mở khóa tự động

Student SELF_REGISTERED:
  → INACTIVE trong trường (không còn thuộc trường)
  → Tài khoản cá nhân vẫn hoạt động bình thường
  → Khi trường gia hạn → ACTIVE trở lại
  → Lịch sử học tập trong trường vẫn còn nguyên
```

---

## 7. Hệ thống Subscription

### 7.1 Vòng đời một Subscription

```
Đăng ký mới
    │
    ▼
  ACTIVE ←──────────────── Gia hạn thành công
    │                              ▲
    │ Hủy (cancelled_at ghi nhận) │
    │ → vẫn ACTIVE đến hết kỳ     │
    │                         Auto-renew
    ▼                         (nếu bật)
  Đến expired_at
    │
    ├── auto_renew = TRUE  → Thử charge tiền
    │                         SUCCESS → ACTIVE tiếp
    │                         FAILED  → Retry 3 lần
    │                                   → EXPIRED
    │
    └── auto_renew = FALSE → EXPIRED
              │
              ▼
          Downgrade về FREE
```

### 7.2 Chính sách hủy gói

```
Nguyên tắc: Dùng đến hết kỳ, không hoàn tiền

User bấm "Hủy gói":
  → Ghi nhận thời điểm hủy
  → Tắt auto-renew
  → Vẫn dùng được tất cả tính năng đến hết kỳ
  → Hết kỳ → tự động về FREE
  → Không hoàn lại tiền những ngày còn lại
```

### 7.3 Auto-renew

```
Mặc định: BẬT khi mua gói
User có thể: Tắt bất kỳ lúc nào

Khi auto-renew BẬT và sắp hết hạn:
  → Hệ thống tự charge tiền
  → Thành công → gia hạn thêm 1 kỳ
  → Thất bại → retry (xem mục 7.4)

Khi auto-renew TẮT:
  → Gửi cảnh báo trước 7 ngày
  → Hết hạn → về FREE
```

### 7.4 Retry khi thanh toán thất bại

```
Lần thất bại 1:
  → Gửi email: "Thanh toán thất bại, thử lại sau 24h"
  → Chờ 24h → retry

Lần thất bại 2:
  → Gửi email: "Thanh toán thất bại lần 2, còn 1 lần thử cuối"
  → Chờ 24h → retry

Lần thất bại 3:
  → Gửi email: "Thanh toán thất bại, gói đã hết hạn"
  → Chuyển EXPIRED
  → Thực hiện Downgrade Logic
  → Không retry thêm
```

### 7.5 Cảnh báo hết hạn

```
Điều kiện gửi cảnh báo:
  → Còn 7 ngày đến ngày hết hạn
  → auto_renew = TẮT (user bật auto-renew sẽ tự gia hạn, không cần cảnh báo)

Nội dung:
  → Email + In-app notification
  → "Gói [tên gói] của bạn sẽ hết hạn vào [ngày]"
  → Link gia hạn
```

---

## 8. Phân quyền chi tiết

### 8.1 Bảng phân quyền tổng hợp

| Hành động | STUDENT | PARENT | SCHOOL | ADMIN |
|---|---|---|---|---|
| **Tài khoản** | | | | |
| Xem profile bản thân | ✅ | ✅ | ✅ | ✅ |
| Sửa profile bản thân | ✅ | ✅ | ✅ | ✅ |
| Đổi mật khẩu bản thân | ✅ | ✅ | ✅ | ✅ |
| Đổi mật khẩu Student SCHOOL_CREATED | ❌ | ❌ | ✅ | ✅ |
| Đổi mật khẩu Student SELF_REGISTERED | ❌ | ❌ | ❌ | ✅ |
| Khóa / Mở khóa tài khoản | ❌ | ❌ | ✅ (own school) | ✅ |
| **Tiến trình học tập** | | | | |
| Xem tiến trình bản thân | ✅ | ❌ | ❌ | ✅ |
| Xem tiến trình con (linked) | ❌ | ✅ | ❌ | ✅ |
| Xem tiến trình Student của trường | ❌ | ❌ | ✅ own only | ✅ |
| **Quan hệ Family** | | | | |
| Chia sẻ invite_code | ✅ | ❌ | ❌ | ❌ |
| Gửi yêu cầu link | ❌ | ✅ within quota | ❌ | ✅ |
| Confirm / Reject link Parent | ✅ | ❌ | ❌ | ✅ |
| Hủy link | ✅ | ✅ | ❌ | ✅ |
| **Quan hệ School** | | | | |
| Invite / Tạo Student vào trường | ❌ | ❌ | ✅ within quota | ✅ |
| Confirm / Reject link School | ✅ | ❌ | ❌ | ✅ |
| Set Student INACTIVE (chuyển trường) | ❌ | ❌ | ✅ own school | ✅ |
| Xóa Student khỏi trường (SCHOOL_CREATED) | ❌ | ❌ | ✅ | ✅ |
| **Subscription** | | | | |
| Xem gói hiện tại | ✅ | ✅ | ✅ | ✅ |
| Mua / Nâng cấp gói | ❌ | ✅ own | ✅ own | ✅ |
| Hủy gói | ❌ | ✅ own | ✅ own | ✅ |
| Bật / Tắt auto-renew | ❌ | ✅ own | ✅ own | ✅ |
| Manual set gói (không qua thanh toán) | ❌ | ❌ | ❌ | ✅ |
| **Admin** | | | | |
| Xem danh sách toàn bộ User | ❌ | ❌ | ❌ | ✅ |
| Khóa / Mở khóa bất kỳ tài khoản | ❌ | ❌ | ❌ | ✅ |
| Xem danh sách toàn bộ trường | ❌ | ❌ | ❌ | ✅ |
| Xem báo cáo doanh thu | ❌ | ❌ | ❌ | ✅ |

---

## 9. Scheduler — Các tác vụ tự động

Hệ thống chạy 3 job tự động hàng đêm lúc 00:00:

### Job 1 — Xử lý Subscription hết hạn

```
Quét toàn bộ subscription đã đến ngày hết hạn

Nếu auto_renew = BẬT và chưa hủy:
  → Thử charge tiền
  → Thành công: gia hạn thêm 1 kỳ, ghi lịch sử RENEWED
  → Thất bại: xem retry logic (mục 7.4)

Nếu auto_renew = TẮT hoặc đã hủy:
  → Chuyển trạng thái EXPIRED
  → Ghi lịch sử EXPIRED
  → Thực hiện Job 2
```

### Job 2 — Downgrade sau khi hết hạn

```
Với Subscription của USER (Parent):
  → Tìm tất cả Student đang linked ACTIVE với Parent này
  → Gửi thông báo cho Student: "Gói của phụ huynh đã hết hạn"
  → Student về FREE (giữ link, mất tính năng trả phí)

Với Subscription của SCHOOL:
  → Tìm tất cả Student ACTIVE của trường

  Student SCHOOL_CREATED:
    → Khóa login (enabled = false)
    → Gửi email thông báo đến School

  Student SELF_REGISTERED:
    → Set INACTIVE trong trường
    → Gửi thông báo cho Student
    → Account cá nhân không bị ảnh hưởng
```

### Job 3 — Cảnh báo sắp hết hạn

```
Điều kiện: còn đúng 7 ngày đến ngày hết hạn
            VÀ auto_renew = TẮT

Hành động:
  → Gửi email nhắc gia hạn
  → Gửi in-app notification
  → Nội dung: ngày hết hạn, link gia hạn, tính năng sẽ mất
```

---

## 10. Những thứ chưa làm — Roadmap

### Giai đoạn MVP (hiện tại)

```
✅ Auth: Đăng ký, đăng nhập, JWT, logout
⬜ User Profile
⬜ Family: Link Parent-Student
⬜ School: Quản lý Student, chuyển trường
⬜ Plans & Subscription: Xem gói, nâng cấp, hủy
⬜ Scheduler: Auto-renew, Downgrade, Cảnh báo
⬜ Admin: Quản lý User, School, manual set gói
```

### Sau MVP (có doanh thu)

```
⬜ Tích hợp thanh toán (VNPay / Momo)
⬜ Invoice / Hóa đơn VAT cho trường (B2B)
⬜ Coupon / Mã giảm giá
⬜ Google / Apple OAuth2 Login
⬜ Thông báo Email (Retry, hết hạn, chào mừng)
```

### Tương lai xa

```
⬜ Multi-currency (mở rộng quốc tế)
⬜ API Access cho School PRO
⬜ Custom Branding cho trường
⬜ Usage-based billing
⬜ Báo cáo nâng cao cho Admin
```

---

## 11. Các quyết định kiến trúc quan trọng

| Quyết định | Lý do |
|---|---|
| Tách `users` và `user_profiles` | Auth layer gọn, bảo mật tốt, profile mở rộng thoải mái |
| Không lưu `school_id` trong `users` | 1 Student có thể thuộc nhiều trường (chuyển trường, lịch sử) |
| `account_origin` trong `school_students` | Phân biệt quyền School với 2 loại tài khoản Student |
| Plans lưu trong DB, không hard-code | Đổi giá/quota không cần deploy, Grandfathering tự nhiên |
| `price_at_purchase` trong subscriptions | Bảo vệ khách hàng cũ khi giá thay đổi |
| `subscription_history` audit trail | Customer support, báo cáo doanh thu, debug |
| `payment_transactions` tách riêng | Đối soát ngân hàng, track từng giao dịch độc lập |
| Retry 3 lần cách 24h | Cân bằng giữa UX (không ngắt đột ngột) và doanh thu |
| Hủy gói: dùng đến hết kỳ | Đơn giản, minh bạch, không cần xử lý hoàn tiền phức tạp |
| Cảnh báo 7 ngày chỉ khi tắt auto-renew | Không spam user đang bật auto-renew |
