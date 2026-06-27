# Source: `backend-service/Dockerfile`

````dockerfile
# ─── Stage 1: Build JAR ─────────────────────────────────────────────────────
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Copy pom.xml và download dependencies trước
# Tận dụng Docker layer cache — chỉ re-download khi pom.xml thay đổi
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code và build
COPY src ./src
RUN mvn package -DskipTests -B
# Output: /app/target/*.jar

# ─── Stage 2: Runtime image nhỏ gọn ────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine AS runner
WORKDIR /app

# Tạo user non-root để tăng bảo mật (không chạy app bằng root)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy JAR từ stage builder
COPY --from=builder /app/target/*.jar app.jar

# Đổi owner file sang appuser
RUN chown appuser:appgroup app.jar
USER appuser

EXPOSE 8080

# JVM options: tối ưu cho container
# -XX:+UseContainerSupport — tự nhận RAM limit từ Docker
# -XX:MaxRAMPercentage=75.0 — dùng tối đa 75% RAM được cấp
ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
````
