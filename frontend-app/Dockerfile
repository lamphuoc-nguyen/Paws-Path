# ─── Stage 1: Build React app ───────────────────────────────────────────────
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files trước để tận dụng Docker layer cache
# Chỉ re-install khi package.json thay đổi, không phải mỗi lần sửa code
COPY public/data/ /app/public/data/
COPY package*.json ./
RUN npm install

# Truyền API URL vào lúc build (Vite cần biết lúc compile)
ARG VITE_API_BASE_URL=http://localhost:8080/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL

ARG VITE_AI_BASE_URL=http://localhost:8005
ENV VITE_AI_BASE_URL=$VITE_AI_BASE_URL

COPY . .
RUN npm run build
# Output: /app/dist

# ─── Stage 2: Serve bằng Nginx ──────────────────────────────────────────────
FROM nginx:1.25-alpine AS runner
WORKDIR /usr/share/nginx/html

# Xóa trang mặc định của nginx
RUN rm -rf ./*

# Copy static files từ stage builder
COPY --from=builder /app/dist .

# Copy config nginx custom (xử lý React Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Chạy nginx ở foreground (không daemon) để Docker theo dõi process
CMD ["nginx", "-g", "daemon off;"]