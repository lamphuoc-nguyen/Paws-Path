# Hướng dẫn sử dụng project DeepSeek -> OpenAI-compatible gateway

Tài liệu này hướng dẫn cách chạy toàn bộ hệ thống và dùng gateway GPT API Gateway (file gptapi_gateway.py).

## 1. Tổng quan

Dự án gồm 2 tầng chính:

1. DeepSeek bridge server
   - File: server.py
   - Dùng để kết nối DeepSeek qua browser automation và expose API tương thích OpenAI.

2. GPT API Gateway
   - File: gptapi_gateway.py
   - Là lớp proxy OpenAI-compatible, giúp các client như Cline, Roo Code, Qwen Companion, hoặc ứng dụng riêng có thể gọi bằng format chuẩn OpenAI.

---

## 2. Yêu cầu hệ thống

- Python 3.8+
- Windows / Linux / macOS
- Có thể cần trình duyệt Chromium cho cloakbrowser

---

## 3. Cài đặt

Vào thư mục project rồi cài dependencies:

```bash
pip install -r requirements.txt
```

Nếu chưa có cloakbrowser, cần tải và giải nén vào thư mục phù hợp theo hướng dẫn trong README. Đây là bước bắt buộc vì server dùng browser automation để đăng nhập DeepSeek.

---

## 4. Cấu hình file .env

Tạo hoặc chỉnh file .env ở thư mục gốc.

Ví dụ mẫu:

```env
# DeepSeek account
DEEPSEEK_EMAIL="your-deepseek-email@example.com"
DEEPSEEK_PASSWORD="your-deepseek-password"

# Hoặc dùng nhiều account ngăn cách bằng dấu phẩy
# DEEPSEEK_ACCOUNTS=email1@gmail.com:pass1,email2@gmail.com:pass2

# API key cho server.py
API_KEY=<your-API_KEY>

# Cấu hình cho server.py
PORT=5001
HOST=0.0.0.0

# Cấu hình cho gptapi_gateway.py
GPTAPI_API_KEY=<your-GPTAPI_API_KEY>
GPTAPI_PORT=8005
DEEPSEEK_SERVER_URL=http://localhost:5001
```

> Nếu bạn chỉ dùng gateway, vẫn cần server.py đang chạy vì gateway sẽ proxy sang server.py.

---

## 5. Chạy server chính (DeepSeek bridge)

Mở terminal ở thư mục project rồi chạy:

```bash
python server.py
```

Nếu chạy thành công, bạn sẽ thấy log như:

- `[auth] Login OK`
- server đang lắng nghe trên cổng 5001

Server này sẽ expose endpoint:

- `http://localhost:5001/v1/chat/completions`
- `http://localhost:5001/health`

---

## 6. Chạy GPT API Gateway

Mở terminal thứ hai ở thư mục project:

```bash
python gptapi_gateway.py
```

Gateway sẽ chạy mặc định trên:

- `http://localhost:8005/v1`
- Docs Swagger: `http://localhost:8005/docs`

### Endpoint chính của gateway

- `GET /health`
- `GET /v1/models`
- `POST /v1/chat/completions`

---

## 7. Test gateway bằng curl

### 7.1 Kiểm tra health

```bash
curl http://localhost:8005/health
```

Kết quả mong đợi:

```json
{"status":"ok","gateway":"GPT API Gateway","upstream":"http://localhost:5001"}
```

### 7.2 Lấy danh sách model

```bash
curl -H "Authorization: Bearer <your-GPTAPI_API_KEY>" http://localhost:8005/v1/models
```

### 7.3 Gọi chat completion

```bash
curl -X POST http://localhost:8005/v1/chat/completions \
  -H "Authorization: Bearer <your-GPTAPI_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Xin chào, viết một câu ngắn bằng tiếng Việt"}],
    "stream": false
  }'
```

### 7.4 Gọi streaming

```bash
curl -X POST http://localhost:8005/v1/chat/completions \
  -H "Authorization: Bearer <your-GPTAPI_API_KEY>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Viết một đoạn văn ngắn"}],
    "stream": true
  }'
```

---

## 8. Dùng gateway trong các tool/agent

Nếu bạn dùng Cline, Roo Code, Qwen Companion hoặc app riêng, cấu hình như sau:

- Provider: OpenAI Compatible / Custom Provider
- Base URL: `http://localhost:8005/v1`
- API Key: `<your-GPTAPI_API_KEY>`
- Model: `gpt-4o`

Ví dụ cho các tool hỗ trợ OpenAI-compatible API.

---

## 9. Model name có thể dùng

Gateway hỗ trợ alias model như sau:

- `gpt-4o`
- `gpt-4o-mini`
- `gpt-4`
- `gpt-4-turbo`
- `gpt-3.5-turbo`
- `o1`
- `o1-mini`
- `o3`
- `o3-mini`
- `deepseek-v4-flash`
- `deepseek-v4-pro`
- `deepseek-chat`
- `deepseek-reasoner`
- `deepseek-r1`
- `deepseek-v3`

Gateway sẽ tự map model ngoài sang model DeepSeek bên trong.

---

## 10. Khởi động theo đúng thứ tự

Để tránh lỗi, nên chạy theo thứ tự:

1. Cài dependency
2. Cấu hình .env
3. Chạy server.py
4. Chạy gptapi_gateway.py
5. Test bằng curl hoặc Swagger UI

---

## 11. Các lỗi thường gặp

### Lỗi: `ModuleNotFoundError`

```bash
pip install -r requirements.txt
```

### Lỗi: không kết nối được tới server.py

- Kiểm tra server.py đã chạy chưa
- Kiểm tra `DEEPSEEK_SERVER_URL=http://localhost:5001`
- Kiểm tra cổng 5001 không bị chiếm

### Lỗi: API key không hợp lệ

- Kiểm tra `Authorization: Bearer ...`
- Kiểm tra `GPTAPI_API_KEY` trong .env và giá trị gửi lên phải khớp

### Lỗi: cloakbrowser / browser không chạy

- Kiểm tra thư mục cloakbrowser đã được giải nén đúng đường dẫn
- Kiểm tra file Chromium/Chrome tồn tại

### Lỗi: port đã được sử dụng

Thay đổi port trong .env:

```env
GPTAPI_PORT=8006
PORT=5002
```

---

## 12. Nếu bạn muốn dùng gateway riêng cho app của mình

Ví dụ code Python gọi gateway:

```python
import requests

url = "http://localhost:8005/v1/chat/completions"
headers = {
    "Authorization": "Bearer <your-GPTAPI_API_KEY>",
    "Content-Type": "application/json",
}
data = {
    "model": "gpt-4o",
    "messages": [{"role": "user", "content": "Hello"}],
    "stream": False,
}

resp = requests.post(url, headers=headers, json=data)
print(resp.json())
```

---

## 13. Ghi chú

- Đây là project bridge, không phải dịch vụ DeepSeek chính thức.
- Nếu tài khoản DeepSeek bị giới hạn hoặc server bị chặn, bạn cần kiểm tra lại cấu hình và môi trường browser.
- Nếu cần, có thể mở thêm endpoint hoặc điều chỉnh cho phù hợp với app của bạn.
