# Source: `frontend-app/nginx.conf`

````nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip để tăng tốc load
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    # Cache static assets (JS, CSS, images) 1 năm
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Quan trọng: fallback về index.html cho React Router (SPA)
    # Không có dòng này thì F5 trên /dashboard sẽ báo 404
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API calls sang backend (tránh CORS trong development)
    # Uncomment nếu muốn dùng nginx làm reverse proxy thay vì CORS header
    # location /api/ {
    #     proxy_pass http://backend:8080/api/;
    #     proxy_set_header Host $host;
    #     proxy_set_header X-Real-IP $remote_addr;
    # }
}
````
