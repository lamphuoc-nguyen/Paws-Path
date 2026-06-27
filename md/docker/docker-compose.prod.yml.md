# Source: `docker/docker-compose.prod.yml`

````yaml
# Dùng kết hợp với file dev:
# docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

version: '3.9'

services:

  postgres:
    restart: always
    ports: []            # Không expose port DB ra ngoài internet

  ai-module:
    restart: always
    environment:
      LOG_LEVEL: warning
    volumes:
      - model_weights:/app/models    # Chỉ giữ volume model, bỏ hot-reload code
    ports: []            # Backend gọi nội bộ qua app-network, không cần expose

  backend:
    restart: always
    environment:
      SPRING_PROFILES_ACTIVE: prod
    ports: []            # Đặt sau reverse proxy (Nginx/Traefik), không expose trực tiếp

  frontend:
    restart: always
    ports:
      - "80:80"
      - "443:443"
````
