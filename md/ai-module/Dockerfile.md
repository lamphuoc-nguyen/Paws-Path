# Source: `ai-module/Dockerfile`

````dockerfile
# ─── Stage 1: Install dependencies ─────────────────────────────────────────
FROM python:3.11-slim AS builder
WORKDIR /app

# Cài build tools cần thiết (một số package cần compile)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements và install vào /install để copy sang stage sau
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install --prefix=/install --no-cache-dir -r requirements.txt

# ─── Stage 2: Runtime image nhỏ gọn ────────────────────────────────────────
FROM python:3.11-slim AS runner
WORKDIR /app

# Tạo user non-root
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Copy packages đã install từ stage builder
COPY --from=builder /install /usr/local

# Copy source code
COPY core/ ./core/
COPY features/ ./features/
COPY main.py .

# Tạo thư mục models và phân quyền
RUN mkdir -p /app/models && chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

# --workers 1: dùng 1 worker vì model load vào RAM (nhiều worker = tốn RAM gấp bội)
# --host 0.0.0.0: lắng nghe mọi interface trong container
CMD ["uvicorn", "main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--workers", "1"]
````
