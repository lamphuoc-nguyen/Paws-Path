# Project Source Code



## "ai-module\Dockerfile"

```dockerfile

# â”€â”€â”€ Stage 1: Install dependencies â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
FROM python:3.11-slim AS builder
WORKDIR /app

# CÃ i build tools cáº§n thiáº¿t (má»™t sá»‘ package cáº§n compile)
RUN apt-get update && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements vÃ  install vÃ o /install Ä‘á»ƒ copy sang stage sau
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install --prefix=/install --no-cache-dir -r requirements.txt

# â”€â”€â”€ Stage 2: Runtime image nhá» gá»n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
FROM python:3.11-slim AS runner
WORKDIR /app

# Táº¡o user non-root
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Copy packages Ä‘Ã£ install tá»« stage builder
COPY --from=builder /install /usr/local

# Copy source code
COPY core/ ./core/
COPY features/ ./features/
COPY main.py .

# Táº¡o thÆ° má»¥c models vÃ  phÃ¢n quyá»n
RUN mkdir -p /app/models && chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

# --workers 1: dÃ¹ng 1 worker vÃ¬ model load vÃ o RAM (nhiá»u worker = tá»‘n RAM gáº¥p bá»™i)
# --host 0.0.0.0: láº¯ng nghe má»i interface trong container
CMD ["uvicorn", "main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000", \
     "--workers", "1"]

```


## "backend-service\.mvn\wrapper\maven-wrapper.properties"

```properties

wrapperVersion=3.3.4
distributionType=only-script
distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip


```


## "backend-service\src\main\java\com\pawspath\common\config\JpaConfig.java"

```java

package com.pawspath.common.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@Configuration
@EnableJpaAuditing
public class JpaConfig {
    // KÃ­ch hoáº¡t @CreatedDate vÃ  @LastModifiedDate trong BaseEntity
}


```


## "backend-service\src\main\java\com\pawspath\common\config\OpenApiConfig.java"

```java

package com.pawspath.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

    @Value("${server.url:http://localhost:8080}")
    private String serverUrl;

    private static final String SECURITY_SCHEME_NAME = "bearerAuth";

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(apiInfo())
                .servers(List.of(
                        new Server().url(serverUrl).description("Current Server"),
                        new Server().url("http://localhost:8080").description("Local Dev")
                ))
                // Ãp dá»¥ng JWT cho toÃ n bá»™ API
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
                .components(new Components()
                        .addSecuritySchemes(SECURITY_SCHEME_NAME, jwtSecurityScheme())
                );
    }

    private Info apiInfo() {
        return new Info()
                .title("Paws-Path API")
                .version("1.0.0")
                .description("""
                        REST API cho há»‡ thá»‘ng Paws-Path.
                        
                        **XÃ¡c thá»±c:**
                        1. Gá»i `POST /api/auth/login` Ä‘á»ƒ láº¥y JWT token
                        2. Click nÃºt **Authorize** á»Ÿ gÃ³c pháº£i
                        3. Nháº­p `Bearer <token>` vÃ o Ã´ value
                        4. Táº¥t cáº£ request sau Ä‘Ã³ sáº½ tá»± Ä‘á»™ng gá»­i kÃ¨m token
                        """)
                .contact(new Contact()
                        .name("Paws-Path Dev Team")
                        .email("dev@pawspath.com")
                );
    }

    private SecurityScheme jwtSecurityScheme() {
        return new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .in(SecurityScheme.In.HEADER)
                .name("Authorization")
                .description("Nháº­p JWT token. Láº¥y token tá»« POST /api/auth/login");
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\config\SecurityConfig.java"

```java

package com.pawspath.common.config;

import com.pawspath.common.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity   // Cho phÃ©p @PreAuthorize táº¡i Controller â€” Ä‘Ã¢y lÃ  nguá»“n sá»± tháº­t RBAC
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final UserDetailsService userDetailsService;

    // â”€â”€ Paths cÃ´ng khai, khÃ´ng cáº§n JWT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    private static final String[] PUBLIC_PATHS = {
            "/api/auth/**",
            "/api/earth/**",        // Map public APIs â€” khÃ´ng yÃªu cáº§u JWT
            "/swagger-ui/**",
            "/swagger-ui.html",
            "/v3/api-docs/**",
            "/v3/api-docs.yaml",
            "/actuator/health",
            "/actuator/info"
    };

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(PUBLIC_PATHS).permitAll()
                        // CÃ¡c rule RBAC chi tiáº¿t Ä‘Æ°á»£c Ä‘áº·t á»Ÿ @PreAuthorize táº¡i Controller.
                        // Chá»‰ yÃªu cáº§u "Ä‘Ã£ Ä‘Äƒng nháº­p" á»Ÿ Ä‘Ã¢y â€” khÃ´ng duplicate rule role.
                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOriginPatterns(List.of("http://localhost:3000", "https://*.pawspath.com"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\dto\ApiResponse.java"

```java

package com.pawspath.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private final boolean success;
    private final String message;
    private final T data;
    private final String error;
    private final LocalDateTime timestamp;

    public ApiResponse(boolean success, String message, T data, String error, LocalDateTime timestamp) {
        this.success = success;
        this.message = message;
        this.data = data;
        this.error = error;
        this.timestamp = timestamp == null ? LocalDateTime.now() : timestamp;
    }

    public boolean isSuccess() { return success; }
    public String getMessage() { return message; }
    public T getData() { return data; }
    public String getError() { return error; }
    public LocalDateTime getTimestamp() { return timestamp; }

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, null, data, null, null);
    }

    public static <T> ApiResponse<T> ok(String message, T data) {
        return new ApiResponse<>(true, message, data, null, null);
    }

    public static <T> ApiResponse<T> fail(String error) {
        return new ApiResponse<>(false, null, null, error, null);
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\dto\PageResponse.java"

```java

package com.pawspath.common.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public class PageResponse<T> {

    private final List<T> content;
    private final int page;
    private final int size;
    private final long totalElements;
    private final int totalPages;
    private final boolean last;

    public PageResponse(List<T> content, int page, int size, long totalElements, int totalPages, boolean last) {
        this.content = content;
        this.page = page;
        this.size = size;
        this.totalElements = totalElements;
        this.totalPages = totalPages;
        this.last = last;
    }

    public List<T> getContent() { return content; }
    public int getPage() { return page; }
    public int getSize() { return size; }
    public long getTotalElements() { return totalElements; }
    public int getTotalPages() { return totalPages; }
    public boolean isLast() { return last; }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(), page.getTotalPages(), page.isLast());
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\entity\BaseEntity.java"

```java

package com.pawspath.common.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@MappedSuperclass
@EntityListeners(AuditingEntityListener.class)
public abstract class BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @CreatedDate
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}


```


## "backend-service\src\main\java\com\pawspath\common\exception\AppException.java"

```java

package com.pawspath.common.exception;

import org.springframework.http.HttpStatus;

public class AppException extends RuntimeException {

    private final HttpStatus status;
    private final String code;

    public AppException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }

    // Factory methods hay dÃ¹ng
    public static AppException notFound(String message) {
        return new AppException(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }

    public static AppException badRequest(String message) {
        return new AppException(HttpStatus.BAD_REQUEST, "BAD_REQUEST", message);
    }

    public static AppException unauthorized(String message) {
        return new AppException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", message);
    }

    public static AppException forbidden(String message) {
        return new AppException(HttpStatus.FORBIDDEN, "FORBIDDEN", message);
    }

    public static AppException conflict(String message) {
        return new AppException(HttpStatus.CONFLICT, "CONFLICT", message);
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\exception\GlobalExceptionHandler.java"

```java

package com.pawspath.common.exception;

import com.pawspath.common.dto.ApiResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    // â”€â”€ Validation lá»—i field â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String, String>>> handleValidation(
            MethodArgumentNotValidException ex) {

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String field = ((FieldError) error).getField();
            errors.put(field, error.getDefaultMessage());
        });

        return ResponseEntity
                .badRequest()
                .body(ApiResponse.fail("Dá»¯ liá»‡u khÃ´ng há»£p lá»‡: " + errors));
    }

    // â”€â”€ AppException custom â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @ExceptionHandler(AppException.class)
    public ResponseEntity<ApiResponse<Void>> handleAppException(AppException ex) {
        log.warn("AppException [{}]: {}", ex.getCode(), ex.getMessage());
        return ResponseEntity
                .status(ex.getStatus())
                .body(ApiResponse.fail(ex.getMessage()));
    }

    // â”€â”€ Sai credentials â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ApiResponse<Void>> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(ApiResponse.fail("Email hoáº·c máº­t kháº©u khÃ´ng Ä‘Ãºng"));
    }

    // â”€â”€ KhÃ´ng cÃ³ quyá»n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.fail("KhÃ´ng cÃ³ quyá»n truy cáº­p"));
    }

    // â”€â”€ Lá»—i khÃ´ng xÃ¡c Ä‘á»‹nh â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGeneral(Exception ex) {
        log.error("Unhandled exception: ", ex);
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.fail("Lá»—i há»‡ thá»‘ng, vui lÃ²ng thá»­ láº¡i sau"));
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\security\JwtAuthFilter.java"

```java

package com.pawspath.common.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        final String token = extractToken(request);

        if (token == null) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            if (jwtUtil.isValid(token)) {
                String subject = jwtUtil.extractSubject(token);

                if (subject != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                    UserDetails userDetails = userDetailsService.loadUserByUsername(subject);

                    UsernamePasswordAuthenticationToken auth =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails, null, userDetails.getAuthorities());

                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            }
        } catch (Exception e) {
            log.error("JWT filter error: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }

    // Láº¥y token tá»« header Authorization: Bearer <token>
    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\security\JwtUtil.java"

```java

package com.pawspath.common.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.Map;

@Component
public class JwtUtil {

    private static final Logger log = LoggerFactory.getLogger(JwtUtil.class);

    private final SecretKey secretKey;
    private final long expirationMs;
    private final long refreshExpirationMs;

    public JwtUtil(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.expiration-ms}") long expirationMs,
            @Value("${jwt.refresh-expiration-ms}") long refreshExpirationMs) {

        this.secretKey = Keys.hmacShaKeyFor(secret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        this.expirationMs = expirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    // â”€â”€ Generate access token â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    public String generateAccessToken(String email, Map<String, Object> extraClaims) {
        return buildToken(email, extraClaims, expirationMs);
    }

    // â”€â”€ Generate refresh token â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    public String generateRefreshToken(String email) {
        return buildToken(email, Map.of(), refreshExpirationMs);
    }

    private String buildToken(String subject, Map<String, Object> claims, long expiration) {
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(subject)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(secretKey)
                .compact();
    }

    // â”€â”€ Extract email â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    public String extractSubject(String token) {
        return parseClaims(token).getSubject();
    }

    // â”€â”€ Validate token â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    public boolean isValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (ExpiredJwtException e) {
            log.warn("JWT expired: {}", e.getMessage());
        } catch (JwtException e) {
            log.warn("JWT invalid: {}", e.getMessage());
        }
        return false;
    }

    public boolean isExpired(String token) {
        try {
            return parseClaims(token).getExpiration().before(new Date());
        } catch (ExpiredJwtException e) {
            return true;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}


```


## "backend-service\src\main\java\com\pawspath\common\security\UserDetailsServiceImpl.java"

```java

package com.pawspath.common.security;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Try by email first, then by username to support student logins, then try UUID id
        var byEmailOrUsername = userRepository.findByEmail(email)
                .or(() -> userRepository.findByUsername(email));

        if (byEmailOrUsername.isPresent()) return byEmailOrUsername.get();

        try {
            java.util.UUID id = java.util.UUID.fromString(email);
            return userRepository.findById(id)
                    .orElseThrow(() -> new UsernameNotFoundException("KhÃ´ng tÃ¬m tháº¥y ngÆ°á»i dÃ¹ng vá»›i id: " + email));
        } catch (Exception ex) {
            throw new UsernameNotFoundException("KhÃ´ng tÃ¬m tháº¥y ngÆ°á»i dÃ¹ng vá»›i email/username/id: " + email);
        }
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\auth\controller\AuthController.java"

```java

package com.pawspath.features.auth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Auth", description = "ÄÄƒng kÃ½, Ä‘Äƒng nháº­p, refresh token, Ä‘Äƒng xuáº¥t")
@RequiredArgsConstructor
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    // â”€â”€ ÄÄƒng kÃ½ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "ÄÄƒng kÃ½ tÃ i khoáº£n Parent má»›i")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "ÄÄƒng kÃ½ thÃ nh cÃ´ng"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Dá»¯ liá»‡u khÃ´ng há»£p lá»‡"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Email Ä‘Ã£ tá»“n táº¡i")
    })
    @SecurityRequirements  // KhÃ´ng cáº§n JWT
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request) {

        AuthResponse data = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(ApiResponse.ok("ÄÄƒng kÃ½ thÃ nh cÃ´ng", data));
    }

    // â”€â”€ ÄÄƒng nháº­p â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "ÄÄƒng nháº­p báº±ng email (Parent/Teacher/Admin) hoáº·c username (Student)")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "ÄÄƒng nháº­p thÃ nh cÃ´ng"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Sai email/username hoáº·c máº­t kháº©u")
    })
    @SecurityRequirements  // KhÃ´ng cáº§n JWT
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse data = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("ÄÄƒng nháº­p thÃ nh cÃ´ng", data));
    }

    // â”€â”€ Refresh token â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "LÃ m má»›i access token báº±ng refresh token")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Token má»›i"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Refresh token khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ thu há»“i")
    })
    @SecurityRequirements  // DÃ¹ng refresh token â€” khÃ´ng cáº§n access token
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {

        AuthResponse data = authService.refreshToken(request);
        return ResponseEntity.ok(ApiResponse.ok("Token Ä‘Ã£ Ä‘Æ°á»£c lÃ m má»›i", data));
    }

    // â”€â”€ ÄÄƒng xuáº¥t â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(
            summary = "ÄÄƒng xuáº¥t",
            description = "Revoke refresh token trÃªn server. Client tá»± xÃ³a token khá»i bá»™ nhá»›."
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "ÄÄƒng xuáº¥t thÃ nh cÃ´ng"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "ChÆ°a xÃ¡c thá»±c")
    })
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal UserDetails principal) {

        if (principal != null) {
            try {
                UUID userId = UUID.fromString(principal.getUsername());
                authService.logout(userId);
                log.info("User Ä‘Äƒng xuáº¥t: {}", userId);
            } catch (IllegalArgumentException e) {
                log.warn("KhÃ´ng thá»ƒ parse userId khi logout: {}", principal.getUsername());
            }
        }
        return ResponseEntity.ok(ApiResponse.ok("ÄÄƒng xuáº¥t thÃ nh cÃ´ng", null));
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\auth\dto\AuthResponse.java"

```java

package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

import java.util.UUID;

@Getter
@Schema(description = "Káº¿t quáº£ Ä‘Äƒng nháº­p / Ä‘Äƒng kÃ½")
public class AuthResponse {

    @Schema(description = "Access token JWT (háº¿t háº¡n sau 24h)")
    private final String accessToken;

    @Schema(description = "Refresh token (háº¿t háº¡n sau 7 ngÃ y)")
    private final String refreshToken;

    @Schema(description = "ThÃ´ng tin ngÆ°á»i dÃ¹ng")
    private final UserInfo user;

    public AuthResponse(String accessToken, String refreshToken, UserInfo user) {
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.user = user;
    }

    @Getter
    @Schema(description = "ThÃ´ng tin cÆ¡ báº£n cá»§a ngÆ°á»i dÃ¹ng")
    public static class UserInfo {
        private final UUID id;
        private final String email;
        private final String fullName;
        private final String role;

        public UserInfo(UUID id, String email, String fullName, String role) {
            this.id = id;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
        }

    }
}



```


## "backend-service\src\main\java\com\pawspath\features\auth\dto\LoginRequest.java"

```java

package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request Ä‘Äƒng nháº­p")
public class LoginRequest {
    @Schema(description = "Email or username", example = "user@pawspath.com or pth.hs2841", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Identifier khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    private String identifier;

    @Schema(description = "Máº­t kháº©u", example = "P@ssword123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Máº­t kháº©u khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    private String password;

    public LoginRequest() {}

    public LoginRequest(String identifier, String password) {
        this.identifier = identifier;
        this.password = password;
    }

}



```


## "backend-service\src\main\java\com\pawspath\features\auth\dto\RefreshTokenRequest.java"

```java

package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Setter;

@Setter
@Schema(description = "Request refresh token")
public class RefreshTokenRequest {

    @Schema(description = "Refresh token", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Refresh token khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    private String refreshToken;

    public RefreshTokenRequest() {}

    public RefreshTokenRequest(String refreshToken) {
        this.refreshToken = refreshToken;
    }

    public String getRefreshToken() { return refreshToken; }
}



```


## "backend-service\src\main\java\com\pawspath\features\auth\dto\RegisterRequest.java"

```java

package com.pawspath.features.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
@Schema(description = "Request Ä‘Äƒng kÃ½ tÃ i khoáº£n")
public class RegisterRequest {

    @Schema(description = "Há» tÃªn Ä‘áº§y Ä‘á»§", example = "Nguyá»…n VÄƒn A", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Há» tÃªn khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    @Size(min = 2, max = 255, message = "Há» tÃªn pháº£i tá»« 2-255 kÃ½ tá»±")
    private String fullName;

    @Schema(description = "Email Ä‘Äƒng nháº­p", example = "user@pawspath.com", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Email khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    @Email(message = "Email khÃ´ng Ä‘Ãºng Ä‘á»‹nh dáº¡ng")
    private String email;

    @Schema(description = "Máº­t kháº©u tá»‘i thiá»ƒu 8 kÃ½ tá»±, Ã­t nháº¥t 1 chá»¯ hoa", example = "Password123", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Máº­t kháº©u khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    @jakarta.validation.constraints.Pattern(regexp = "^(?=.*[A-Z]).{8,}$", message = "Máº­t kháº©u pháº£i chá»©a Ã­t nháº¥t 1 chá»¯ cÃ¡i in hoa vÃ  dÃ i tá»« 8 kÃ½ tá»± trá»Ÿ lÃªn")
    private String password;

    @Schema(description = "Má»‘i quan há»‡ vá»›i há»c sinh (PARENT, GRANDPARENT, LEGAL_GUARDIAN, OTHER)", example = "PARENT", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "Loáº¡i quan há»‡ khÃ´ng Ä‘Æ°á»£c Ä‘á»ƒ trá»‘ng")
    private String relationshipType;

    public RegisterRequest() {}

    public RegisterRequest(String fullName, String email, String password) {
        this.fullName = fullName;
        this.email = email;
        this.password = password;
    }

}



```


## "backend-service\src\main\java\com\pawspath\features\auth\entity\User.java"

```java

package com.pawspath.features.auth.entity;

import com.pawspath.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true),
        @Index(name = "idx_users_username", columnList = "username", unique = true),
        @Index(name = "idx_users_role", columnList = "role")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends BaseEntity implements UserDetails {

    // â”€â”€ Identity â€” email XOR username â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Column(nullable = true, unique = true, length = 255)
    private String email;
    // NULL vá»›i STUDENT, báº¯t buá»™c vá»›i táº¥t cáº£ role khÃ¡c

    @Column(nullable = true, unique = true, length = 50)
    private String username;
    // Báº¯t buá»™c vá»›i STUDENT (format: ten.ho.XXXX), NULL vá»›i role khÃ¡c

    @Column(nullable = false)
    private String password;

    // â”€â”€ Role â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    @Builder.Default
    private Role role = Role.STUDENT;

    // â”€â”€ Account state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private boolean mustChangePassword = false;
    // TRUE khi account Ä‘Æ°á»£c táº¡o bá»Ÿi bÃªn thá»© ba (School/Parent táº¡o cho Student)
    // Buá»™c Ä‘á»•i pass láº§n Ä‘áº§u Ä‘Äƒng nháº­p

    @Column(name = "mfa_enabled", nullable = false)
    @Builder.Default
    private boolean mfaEnabled = false;
    // Báº¯t buá»™c = TRUE vá»›i PARENT, SCHOOL_ADMIN, ADMIN

    // â”€â”€ Student management fields â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Column(name = "managed_by_type", length = 10)
    private String managedByType;
    // NULL vá»›i non-student. PARENT hoáº·c SCHOOL vá»›i STUDENT

    @Column(name = "managed_by_id")
    private UUID managedById;
    // FK tá»›i users.id (parent) hoáº·c schools.id

    @Column(name = "consent_given_by")
    private UUID consentGivenBy;
    // user_id cá»§a Parent/School Admin Ä‘Ã£ táº¡o vÃ  chá»‹u trÃ¡ch nhiá»‡m phÃ¡p lÃ½

    @Column(name = "consent_given_at")
    private LocalDateTime consentGivenAt;

    // â”€â”€ Session & Tokens â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Column(name = "refresh_token", length = 512)
    private String refreshToken;

    @Column(name = "refresh_token_expiry")
    private LocalDateTime refreshTokenExpiry;

    @Column(name = "is_refresh_token_revoked", nullable = false)
    @Builder.Default
    private boolean isRefreshTokenRevoked = false;

    // â”€â”€ Relationships â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private com.pawspath.features.user.entity.UserProfile profile;

    // â”€â”€ Enums â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    public enum Role {
        STUDENT,
        PARENT,        // Phá»¥ huynh / Ã´ng bÃ  / ngÆ°á»i giÃ¡m há»™
        TEACHER,       // GiÃ¡o viÃªn thuá»™c trÆ°á»ng
        SCHOOL_ADMIN,  // Äáº¡i diá»‡n phÃ¡p lÃ½ cá»§a trÆ°á»ng
        ADMIN          // Quáº£n trá»‹ há»‡ thá»‘ng
    }

    // â”€â”€ UserDetails implementation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        // Spring Security dÃ¹ng field nÃ y lÃ m principal name
        // STUDENT Ä‘Äƒng nháº­p báº±ng username, cÃ¡c role khÃ¡c báº±ng email
        return username != null ? username : email;
    }

    @Override public boolean isAccountNonExpired()     { return true; }
    @Override public boolean isAccountNonLocked()      { return isActive; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled()               { return isActive; }
}


```


## "backend-service\src\main\java\com\pawspath\features\auth\mapper\AuthMapper.java"

```java

package com.pawspath.features.auth.mapper;

import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.user.entity.UserProfile;
import com.pawspath.features.user.repository.UserProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AuthMapper {

    private final UserProfileRepository userProfileRepository;

    public AuthResponse toAuthResponse(User user, String accessToken, String refreshToken) {
        String fullName = userProfileRepository.findById(user.getId())
                .map(UserProfile::getFullName)
                .orElse(null); // or user.getUsername() as fallback for students

        return new AuthResponse(
                accessToken,
                refreshToken,
                new AuthResponse.UserInfo(user.getId(), user.getEmail(), fullName, user.getRole().name())
        );
    }
}



```


## "backend-service\src\main\java\com\pawspath\features\auth\repository\UserRepository.java"

```java

package com.pawspath.features.auth.repository;

import com.pawspath.features.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByUsername(String username);

    /**
     * Dá»n dáº¹p cÃ¡c refresh token Ä‘Ã£ bá»‹ thu há»“i hoáº·c háº¿t háº¡n quÃ¡ lÃ¢u.
     * ÄÆ°á»£c gá»i bá»Ÿi TokenCleanupService theo lá»‹ch cron hÃ ng Ä‘Ãªm.
     *
     * @param cutoffDate token háº¿t háº¡n trÆ°á»›c má»‘c nÃ y sáº½ bá»‹ xÃ³a
     * @return sá»‘ báº£n ghi Ä‘Æ°á»£c cáº­p nháº­t
     */
    @Modifying
    @Query("""
            UPDATE User u
            SET u.refreshToken = null,
                u.refreshTokenExpiry = null,
                u.isRefreshTokenRevoked = false
            WHERE u.refreshToken IS NOT NULL
              AND (u.isRefreshTokenRevoked = true OR u.refreshTokenExpiry < :cutoffDate)
            """)
    int cleanupTokens(@Param("cutoffDate") LocalDateTime cutoffDate);
}


```


## "backend-service\src\main\java\com\pawspath\features\auth\service\AuthService.java"

```java

package com.pawspath.features.auth.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.common.security.JwtUtil;
import com.pawspath.features.auth.dto.AuthResponse;
import com.pawspath.features.auth.dto.LoginRequest;
import com.pawspath.features.auth.dto.RefreshTokenRequest;
import com.pawspath.features.auth.dto.RegisterRequest;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.mapper.AuthMapper;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.entity.UserProfile;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final AuthMapper authMapper;

    // â”€â”€ ÄÄƒng kÃ½ â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw AppException.conflict("Email Ä‘Ã£ Ä‘Æ°á»£c sá»­ dá»¥ng");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(User.Role.PARENT);

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setFullName(request.getFullName());
        profile.setRelationshipType(request.getRelationshipType());
        user.setProfile(profile);

        userRepository.save(user);

        log.info("ÄÄƒng kÃ½ thÃ nh cÃ´ng: {}", user.getEmail());
        return buildAuthResponse(user);
    }

    // â”€â”€ ÄÄƒng nháº­p â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getIdentifier();

        // AuthenticationManager tá»± nÃ©m BadCredentialsException náº¿u sai â€” GlobalExceptionHandler báº¯t tráº£ 401
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );

        User user = userRepository.findByEmail(identifier)
                .or(() -> userRepository.findByUsername(identifier))
                .orElseThrow(() -> AppException.notFound("NgÆ°á»i dÃ¹ng khÃ´ng tá»“n táº¡i"));

        log.info("ÄÄƒng nháº­p thÃ nh cÃ´ng: {}", user.getEmail() != null ? user.getEmail() : user.getUsername());
        return buildAuthResponse(user);
    }

    // â”€â”€ Refresh token â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();

        if (!jwtUtil.isValid(token)) {
            throw AppException.unauthorized("Refresh token khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ háº¿t háº¡n");
        }

        UUID userId;
        try {
            userId = UUID.fromString(jwtUtil.extractSubject(token));
        } catch (IllegalArgumentException e) {
            throw AppException.unauthorized("Token subject khÃ´ng há»£p lá»‡");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("NgÆ°á»i dÃ¹ng khÃ´ng tá»“n táº¡i"));

        if (user.getRefreshToken() == null || !user.getRefreshToken().equals(token)) {
            throw AppException.unauthorized("Refresh token khÃ´ng khá»›p");
        }
        if (user.isRefreshTokenRevoked()) {
            throw AppException.unauthorized("Refresh token Ä‘Ã£ bá»‹ thu há»“i");
        }
        if (user.getRefreshTokenExpiry() != null && user.getRefreshTokenExpiry().isBefore(LocalDateTime.now())) {
            throw AppException.unauthorized("Refresh token Ä‘Ã£ háº¿t háº¡n");
        }

        return buildAuthResponse(user);
    }

    // â”€â”€ ÄÄƒng xuáº¥t â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public void logout(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> AppException.notFound("NgÆ°á»i dÃ¹ng khÃ´ng tá»“n táº¡i"));
        user.setRefreshTokenRevoked(true);
        userRepository.save(user);
    }

    // â”€â”€ Helper (package-private) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    AuthResponse buildAuthResponse(User user) {
        Map<String, Object> claims = Map.of("role", user.getRole().name());
        String subject = user.getId().toString();

        String accessToken  = jwtUtil.generateAccessToken(subject, claims);
        String refreshToken = jwtUtil.generateRefreshToken(subject);

        user.setRefreshToken(refreshToken);
        user.setRefreshTokenExpiry(LocalDateTime.now().plusDays(7));
        user.setRefreshTokenRevoked(false);
        userRepository.save(user);

        return authMapper.toAuthResponse(user, accessToken, refreshToken);
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\auth\service\TokenCleanupService.java"

```java

package com.pawspath.features.auth.service;

import com.pawspath.features.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class TokenCleanupService {

    private static final Logger log = LoggerFactory.getLogger(TokenCleanupService.class);

    private final UserRepository userRepository;

    // Cháº¡y má»—i ngÃ y lÃºc 00:00 (ná»­a Ä‘Ãªm)
    @Scheduled(cron = "0 0 0 * * ?")
    @Transactional
    public void cleanupRevokedOrExpiredTokens() {
        log.info("Báº¯t Ä‘áº§u dá»n dáº¹p cÃ¡c Refresh Token háº¿t háº¡n hoáº·c Ä‘Ã£ bá»‹ thu há»“i...");

        // XÃ³a nhá»¯ng token Ä‘Ã£ háº¿t háº¡n hoáº·c bá»‹ thu há»“i quÃ¡ 30 ngÃ y trÆ°á»›c
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);

        int updatedCount = userRepository.cleanupTokens(cutoffDate);
        log.info("ÄÃ£ dá»n dáº¹p {} refresh token cÅ©.", updatedCount);
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\controller\EarthAdminController.java"

```java

package com.pawspath.features.earth.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/earth")
@Tag(name = "Earth Admin", description = "Quáº£n trá»‹ dá»¯ liá»‡u Báº£n Ä‘á»“")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class EarthAdminController {

    // TODO: Implement CRUD for LuClimates, LuMinerals, LuSpecies
    // TODO: Implement PUT endpoints for GeoClimates, GeoMinerals, GeoSpecies
    
    @Operation(summary = "Kiá»ƒm tra káº¿t ná»‘i Admin API")
    @GetMapping("/ping")
    public String ping() {
        return "Earth Admin API is ready for implementation.";
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\controller\EarthPublicController.java"

```java

package com.pawspath.features.earth.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.service.EarthGeoDataService;
import com.pawspath.features.earth.service.EarthGeographyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;
import java.util.UUID;
import com.pawspath.features.earth.dto.GeoTargetDto;

@RestController
@RequestMapping("/api/earth")
@Tag(name = "Earth Public", description = "Public APIs for Earth 3D Map")
@RequiredArgsConstructor
public class EarthPublicController {

    private final EarthGeographyService geographyService;
    private final EarthGeoDataService geoDataService;

    // â”€â”€ Navigation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "Láº¥y danh sÃ¡ch cÃ¡c chÃ¢u lá»¥c")
    @GetMapping("/continents")
    public ResponseEntity<ApiResponse<List<Continent>>> getContinents() {
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geographyService.getAllContinents()));
    }

    @Operation(summary = "Láº¥y danh sÃ¡ch quá»‘c gia trong má»™t chÃ¢u lá»¥c")
    @GetMapping("/continents/{slug}/countries")
    public ResponseEntity<ApiResponse<List<Country>>> getCountries(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geographyService.getCountriesByContinentSlug(slug)));
    }

    @Operation(summary = "Láº¥y danh sÃ¡ch tá»‰nh/bang trong má»™t quá»‘c gia")
    @GetMapping("/countries/{slug}/provinces")
    public ResponseEntity<ApiResponse<List<Province>>> getProvinces(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geographyService.getProvincesByCountrySlug(slug)));
    }

    @Operation(summary = "Láº¥y dá»¯ liá»‡u GeoJSON cá»§a cÃ¡c tá»‰nh/bang trong má»™t quá»‘c gia")
    @GetMapping(value = "/countries/{slug}/provinces.geojson", produces = "application/json")
    public ResponseEntity<String> getProvincesGeoJson(@PathVariable String slug) {
        return ResponseEntity.ok(geographyService.getProvincesGeoJsonByCountrySlug(slug));
    }

    // â”€â”€ Geo-Data Lazy Loading â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "TÃ¬m kiáº¿m vÃ¹ng Ä‘á»‹a lÃ½ theo khoÃ¡ng sáº£n vÃ  khÃ­ háº­u")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Set<GeoTargetDto>>> searchTargets(
            @RequestParam(required = false) List<String> minerals,
            @RequestParam(required = false) List<String> climates) {
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geoDataService.searchTargetsByNames(minerals, climates)));
    }

    @Operation(summary = "Láº¥y dá»¯ liá»‡u khÃ­ háº­u cá»§a má»™t vÃ¹ng")
    @GetMapping("/entities/{targetType}/{slug}/climates")
    public ResponseEntity<ApiResponse<List<GeoClimate>>> getClimates(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geoDataService.getClimates(targetType, targetId)));
    }

    @Operation(summary = "Láº¥y dá»¯ liá»‡u khoÃ¡ng sáº£n cá»§a má»™t vÃ¹ng")
    @GetMapping("/entities/{targetType}/{slug}/minerals")
    public ResponseEntity<ApiResponse<List<GeoMineral>>> getMinerals(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geoDataService.getMinerals(targetType, targetId)));
    }

    @Operation(summary = "Láº¥y dá»¯ liá»‡u Ä‘á»™ng/thá»±c váº­t cá»§a má»™t vÃ¹ng")
    @GetMapping("/entities/{targetType}/{slug}/species")
    public ResponseEntity<ApiResponse<List<GeoSpecies>>> getSpecies(
            @PathVariable TargetType targetType, @PathVariable String slug) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geoDataService.getSpecies(targetType, targetId)));
    }

    @Operation(summary = "Láº¥y dá»¯ liá»‡u thá»‘ng kÃª lá»‹ch sá»­ cá»§a má»™t vÃ¹ng")
    @GetMapping("/entities/{targetType}/{slug}/statistics")
    public ResponseEntity<ApiResponse<List<GeoStatistic>>> getStatistics(
            @PathVariable TargetType targetType, 
            @PathVariable String slug,
            @RequestParam(required = false) Integer startYear,
            @RequestParam(required = false) Integer endYear) {
        UUID targetId = geoDataService.resolveTargetId(targetType, slug);
        return ResponseEntity.ok(ApiResponse.ok("ThÃ nh cÃ´ng", geoDataService.getStatistics(targetType, targetId, startYear, endYear)));
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\dto\GeoTargetDto.java"

```java

package com.pawspath.features.earth.dto;

import com.pawspath.features.earth.entity.TargetType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GeoTargetDto {
    private TargetType targetType;
    private UUID targetId;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\Continent.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "continents")
@Getter
@Setter
public class Continent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\Country.java"

```java

package com.pawspath.features.earth.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "countries")
@Getter
@Setter
public class Country {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "continent_id", nullable = false)
    private Continent continent;

    @Column(nullable = false, unique = true, length = 2)
    private String iso2;

    @Column(nullable = false, unique = true, length = 3)
    private String iso3;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\GeoClimate.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_climates", indexes = {
    @Index(name = "idx_geo_climates_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoClimate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "climate_id", nullable = false)
    private LuClimate climate;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\GeoMineral.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_minerals", indexes = {
    @Index(name = "idx_geo_minerals_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoMineral {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "mineral_id", nullable = false)
    private LuMineral mineral;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\GeoSpecies.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_species", indexes = {
    @Index(name = "idx_geo_species_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoSpecies {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "species_id", nullable = false)
    private LuSpecies species;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\GeoStatistic.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "geo_statistics", indexes = {
    @Index(name = "idx_geo_statistics_target", columnList = "target_type, target_id")
})
@Getter
@Setter
public class GeoStatistic {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 50)
    private TargetType targetType;

    @Column(name = "target_id", nullable = false)
    private UUID targetId;

    @Column(name = "year", nullable = false)
    private Integer year;

    @Column(name = "population")
    private Long population;

    @Column(name = "gdp")
    private Double gdp;

    @Column(name = "forest_area")
    private Double forestArea;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\LuClimate.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_climates")
@Getter
@Setter
public class LuClimate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(name = "color_code", length = 20)
    private String colorCode;

    @Column(columnDefinition = "TEXT")
    private String description;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\LuMineral.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_minerals")
@Getter
@Setter
public class LuMineral {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(name = "icon_url", length = 500)
    private String iconUrl;

    @Column(columnDefinition = "TEXT")
    private String description;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\LuSpecies.java"

```java

package com.pawspath.features.earth.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "lu_species")
@Getter
@Setter
public class LuSpecies {

    public enum SpeciesType {
        FLORA, FAUNA
    }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private SpeciesType type;

    @Column(name = "icon_url", length = 500)
    private String iconUrl;

    @Column(columnDefinition = "TEXT")
    private String description;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\Province.java"

```java

package com.pawspath.features.earth.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "provinces")
@Getter
@Setter
public class Province {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = false)
    private Country country;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "center_lat")
    private Double centerLat;

    @Column(name = "center_lng")
    private Double centerLng;

    @Column(name = "bounding_box", columnDefinition = "TEXT")
    private String boundingBox;

    @Column(name = "map_layer_id")
    private String mapLayerId;
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\entity\TargetType.java"

```java

package com.pawspath.features.earth.entity;

public enum TargetType {
    CONTINENT,
    COUNTRY,
    PROVINCE
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\ContinentRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Continent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ContinentRepository extends JpaRepository<Continent, UUID> {
    Optional<Continent> findBySlug(String slug);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\CountryRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CountryRepository extends JpaRepository<Country, UUID> {
    Optional<Country> findBySlug(String slug);
    List<Country> findByContinentId(UUID continentId);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\GeoClimateRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoClimate;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoClimateRepository extends JpaRepository<GeoClimate, UUID> {
    List<GeoClimate> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoClimate g WHERE g.climate.id IN :climateIds")
    List<GeoTargetDto> findTargetsByClimateIds(@Param("climateIds") List<UUID> climateIds);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\GeoMineralRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.dto.GeoTargetDto;
import com.pawspath.features.earth.entity.GeoMineral;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoMineralRepository extends JpaRepository<GeoMineral, UUID> {
    List<GeoMineral> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);

    @Query("SELECT DISTINCT new com.pawspath.features.earth.dto.GeoTargetDto(g.targetType, g.targetId) FROM GeoMineral g WHERE g.mineral.id IN :mineralIds")
    List<GeoTargetDto> findTargetsByMineralIds(@Param("mineralIds") List<UUID> mineralIds);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\GeoSpeciesRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoSpecies;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoSpeciesRepository extends JpaRepository<GeoSpecies, UUID> {
    List<GeoSpecies> findByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
    void deleteByTargetTypeAndTargetId(TargetType targetType, UUID targetId);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\GeoStatisticRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.GeoStatistic;
import com.pawspath.features.earth.entity.TargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface GeoStatisticRepository extends JpaRepository<GeoStatistic, UUID> {
    List<GeoStatistic> findByTargetTypeAndTargetIdOrderByYearAsc(TargetType targetType, UUID targetId);
    List<GeoStatistic> findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(TargetType targetType, UUID targetId, int startYear, int endYear);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\LuClimateRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuClimate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuClimateRepository extends JpaRepository<LuClimate, UUID> {
    java.util.List<LuClimate> findByNameIn(java.util.List<String> names);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\LuMineralRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuMineral;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuMineralRepository extends JpaRepository<LuMineral, UUID> {
    java.util.List<LuMineral> findByNameIn(java.util.List<String> names);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\LuSpeciesRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.LuSpecies;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface LuSpeciesRepository extends JpaRepository<LuSpecies, UUID> {
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\repository\ProvinceRepository.java"

```java

package com.pawspath.features.earth.repository;

import com.pawspath.features.earth.entity.Province;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProvinceRepository extends JpaRepository<Province, UUID> {
    Optional<Province> findBySlug(String slug);
    List<Province> findByCountryId(UUID countryId);

    @Query(value = """
        SELECT jsonb_build_object(
            'type', 'FeatureCollection',
            'features', jsonb_agg(
                jsonb_build_object(
                    'type', 'Feature',
                    'id', p.slug,
                    'geometry', ST_AsGeoJSON(p.boundary)::jsonb,
                    'properties', jsonb_build_object(
                        'name', p.name,
                        'code', p.code
                    )
                )
            )
        )
        FROM provinces p
        JOIN countries c ON p.country_id = c.id
        WHERE c.slug = :countrySlug AND p.boundary IS NOT NULL
        """, nativeQuery = true)
    String getProvincesGeoJsonByCountrySlug(@Param("countrySlug") String countrySlug);
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\service\EarthGeoDataService.java"

```java

package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.*;
import com.pawspath.features.earth.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import com.pawspath.features.earth.dto.GeoTargetDto;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeoDataService {
    
    private final GeoClimateRepository geoClimateRepository;
    private final GeoMineralRepository geoMineralRepository;
    private final GeoSpeciesRepository geoSpeciesRepository;
    private final GeoStatisticRepository geoStatisticRepository;
    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuClimateRepository luClimateRepository;

    public UUID resolveTargetId(TargetType targetType, String slug) {
        if (targetType == TargetType.CONTINENT) {
            return continentRepository.findBySlug(slug)
                    .map(Continent::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("KhÃ´ng tÃ¬m tháº¥y chÃ¢u lá»¥c vá»›i slug: " + slug));
        } else if (targetType == TargetType.COUNTRY) {
            return countryRepository.findBySlug(slug)
                    .map(Country::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("KhÃ´ng tÃ¬m tháº¥y quá»‘c gia vá»›i slug: " + slug));
        } else if (targetType == TargetType.PROVINCE) {
            return provinceRepository.findBySlug(slug)
                    .map(Province::getId)
                    .orElseThrow(() -> com.pawspath.common.exception.AppException.notFound("KhÃ´ng tÃ¬m tháº¥y tá»‰nh/bang vá»›i slug: " + slug));
        }
        throw com.pawspath.common.exception.AppException.badRequest("Target type khÃ´ng há»£p lá»‡");
    }

    public Set<GeoTargetDto> searchTargetsByNames(List<String> mineralNames, List<String> climateNames) {
        List<UUID> mineralIds = null;
        if (mineralNames != null && !mineralNames.isEmpty()) {
            mineralIds = luMineralRepository.findByNameIn(mineralNames).stream()
                    .map(LuMineral::getId)
                    .toList();
        }
        List<UUID> climateIds = null;
        if (climateNames != null && !climateNames.isEmpty()) {
            climateIds = luClimateRepository.findByNameIn(climateNames).stream()
                    .map(LuClimate::getId)
                    .toList();
        }
        return searchTargets(mineralIds, climateIds);
    }

    public List<GeoClimate> getClimates(TargetType targetType, UUID targetId) {
        return geoClimateRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoMineral> getMinerals(TargetType targetType, UUID targetId) {
        return geoMineralRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoSpecies> getSpecies(TargetType targetType, UUID targetId) {
        return geoSpeciesRepository.findByTargetTypeAndTargetId(targetType, targetId);
    }

    public List<GeoStatistic> getStatistics(TargetType targetType, UUID targetId, Integer startYear, Integer endYear) {
        if (startYear != null && endYear != null) {
            return geoStatisticRepository.findByTargetTypeAndTargetIdAndYearBetweenOrderByYearAsc(targetType, targetId, startYear, endYear);
        }
        return geoStatisticRepository.findByTargetTypeAndTargetIdOrderByYearAsc(targetType, targetId);
    }

    public Set<GeoTargetDto> searchTargets(List<UUID> mineralIds, List<UUID> climateIds) {
        Set<GeoTargetDto> results = new HashSet<>();
        boolean hasMinerals = mineralIds != null && !mineralIds.isEmpty();
        boolean hasClimates = climateIds != null && !climateIds.isEmpty();

        if (!hasMinerals && !hasClimates) {
            return results;
        }

        Set<GeoTargetDto> mineralTargets = null;
        if (hasMinerals) {
            mineralTargets = new HashSet<>(geoMineralRepository.findTargetsByMineralIds(mineralIds));
        }

        Set<GeoTargetDto> climateTargets = null;
        if (hasClimates) {
            climateTargets = new HashSet<>(geoClimateRepository.findTargetsByClimateIds(climateIds));
        }

        if (hasMinerals && hasClimates) {
            mineralTargets.retainAll(climateTargets);
            return mineralTargets;
        } else if (hasMinerals) {
            return mineralTargets;
        } else {
            return climateTargets;
        }
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\service\EarthGeographyService.java"

```java

package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.Continent;
import com.pawspath.features.earth.entity.Country;
import com.pawspath.features.earth.entity.Province;
import com.pawspath.features.earth.repository.ContinentRepository;
import com.pawspath.features.earth.repository.CountryRepository;
import com.pawspath.features.earth.repository.ProvinceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthGeographyService {

    private final ContinentRepository continentRepository;
    private final CountryRepository countryRepository;
    private final ProvinceRepository provinceRepository;

    public List<Continent> getAllContinents() {
        return continentRepository.findAll();
    }

    public List<Country> getCountriesByContinentSlug(String continentSlug) {
        return continentRepository.findBySlug(continentSlug)
                .map(continent -> countryRepository.findByContinentId(continent.getId()))
                .orElse(List.of());
    }

    public List<Province> getProvincesByCountrySlug(String countrySlug) {
        return countryRepository.findBySlug(countrySlug)
                .map(country -> provinceRepository.findByCountryId(country.getId()))
                .orElse(List.of());
    }

    public String getProvincesGeoJsonByCountrySlug(String countrySlug) {
        return provinceRepository.getProvincesGeoJsonByCountrySlug(countrySlug);
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\earth\service\EarthMasterDataService.java"

```java

package com.pawspath.features.earth.service;

import com.pawspath.features.earth.entity.LuClimate;
import com.pawspath.features.earth.entity.LuMineral;
import com.pawspath.features.earth.entity.LuSpecies;
import com.pawspath.features.earth.repository.LuClimateRepository;
import com.pawspath.features.earth.repository.LuMineralRepository;
import com.pawspath.features.earth.repository.LuSpeciesRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EarthMasterDataService {
    
    private final LuClimateRepository luClimateRepository;
    private final LuMineralRepository luMineralRepository;
    private final LuSpeciesRepository luSpeciesRepository;

    public List<LuClimate> getAllClimates() {
        return luClimateRepository.findAll();
    }

    public List<LuMineral> getAllMinerals() {
        return luMineralRepository.findAll();
    }

    public List<LuSpecies> getAllSpecies() {
        return luSpeciesRepository.findAll();
    }
}


```


## "backend-service\src\main\java\com\pawspath\features\user\controller\UserController.java"

```java

package com.pawspath.features.user.controller;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User", description = "Quáº£n lÃ½ há»c sinh vÃ  liÃªn káº¿t phá»¥ huynh")
@SecurityRequirement(name = "bearerAuth")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    // â”€â”€ Student management â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * Parent tá»± táº¡o tÃ i khoáº£n cho con.
     * Link Parent-Student sáº½ lÃ  ACTIVE ngay sau khi táº¡o.
     * Giá»›i háº¡n tá»‘i Ä‘a 5 con má»—i Parent.
     */
    @Operation(summary = "Táº¡o tÃ i khoáº£n há»c sinh (Parent táº¡o cho con)")
    @PreAuthorize("hasRole('PARENT') or hasRole('SCHOOL_ADMIN')")
    @PostMapping("/students")
    public ResponseEntity<ApiResponse<StudentResponse>> createStudent(
            @Validated @RequestBody StudentCreateRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        StudentResponse r = userService.createStudent(req, principal.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Táº¡o tÃ i khoáº£n há»c sinh thÃ nh cÃ´ng", r));
    }

    // â”€â”€ Parent link flow â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * Parent link vá»›i con do TRÆ¯á»œNG táº¡o, báº±ng cÃ¡ch nháº­p verificationCode do TrÆ°á»ng cáº¥p.
     * Sau khi nháº­p Ä‘Ãºng mÃ£ â†’ link ACTIVE ngay.
     */
    @Operation(summary = "Parent liÃªn káº¿t vá»›i há»c sinh do TrÆ°á»ng táº¡o (nháº­p mÃ£ xÃ¡c nháº­n tá»« TrÆ°á»ng)")
    @PreAuthorize("hasRole('PARENT')")
    @PostMapping("/links")
    public ResponseEntity<ApiResponse<String>> linkParentToSchoolStudent(
            @Validated @RequestBody LinkParentRequest req,
            @AuthenticationPrincipal UserDetails principal) {

        UUID parentId = resolveUserId(principal);
        return ResponseEntity.ok(userService.linkParent(req, parentId));
    }

    // â”€â”€ Password reset â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Operation(summary = "Äáº·t láº¡i máº­t kháº©u há»c sinh (Parent hoáº·c School Admin thá»±c hiá»‡n)")
    @PreAuthorize("hasAnyRole('PARENT', 'SCHOOL_ADMIN', 'ADMIN')")
    @PostMapping("/students/{studentId}/reset-password")
    public ResponseEntity<ApiResponse<String>> resetStudentPassword(
            @PathVariable UUID studentId,
            @RequestBody String newPassword,
            @AuthenticationPrincipal UserDetails principal) {

        UUID operatorId = resolveUserId(principal);
        return ResponseEntity.ok(userService.resetStudentPassword(studentId, newPassword, operatorId));
    }

    // â”€â”€ Helper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * PhÃ¢n giáº£i UUID cá»§a ngÆ°á»i dÃ¹ng hiá»‡n táº¡i tá»« principal.
     * JWT subject luÃ´n lÃ  UUID (set trong AuthService.buildAuthResponse).
     * Fallback tra DB theo email/username náº¿u principal tráº£ vá» dáº¡ng khÃ¡c.
     */
    private UUID resolveUserId(UserDetails principal) {
        if (principal == null) return null;
        try {
            return UUID.fromString(principal.getUsername());
        } catch (IllegalArgumentException e) {
            String identifier = principal.getUsername();
            return userRepository.findByEmail(identifier)
                    .or(() -> userRepository.findByUsername(identifier))
                    .map(User::getId)
                    .orElse(null);
        }
    }
}

```


## "backend-service\src\main\java\com\pawspath\features\user\dto\LinkParentRequest.java"

```java

package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;

public class LinkParentRequest {
    @NotBlank
    private String username;
    @NotBlank
    private String verificationCode;

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
}



```


## "backend-service\src\main\java\com\pawspath\features\user\dto\ParentRegisterRequest.java"

```java

package com.pawspath.features.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ParentRegisterRequest {

    @NotBlank
    @Size(min = 2, max = 255)
    private String fullName;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 8)
    private String password;

    @NotBlank
    private String relationshipType;

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRelationshipType() { return relationshipType; }
    public void setRelationshipType(String relationshipType) { this.relationshipType = relationshipType; }
}



```


## "backend-service\src\main\java\com\pawspath\features\user\dto\StudentCreateRequest.java"

```java

package com.pawspath.features.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class StudentCreateRequest {

    @NotBlank
    private String fullName;

    @NotNull
    private Integer birthYear;

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
}



```


## "backend-service\src\main\java\com\pawspath\features\user\dto\StudentResponse.java"

```java

package com.pawspath.features.user.dto;

import java.util.UUID;

public class StudentResponse {
    private UUID id;
    private String username;
    private String fullName;
    private Integer birthYear;
    private String temporaryPassword;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
    public String getTemporaryPassword() { return temporaryPassword; }
    public void setTemporaryPassword(String temporaryPassword) { this.temporaryPassword = temporaryPassword; }
}



```


## "backend-service\src\main\java\com\pawspath\features\user\entity\ParentStudentLink.java"

```java

package com.pawspath.features.user.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "parent_student_links")
public class ParentStudentLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "parent_id", nullable = false)
    private UUID parentId;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "verification_code")
    private String verificationCode;

    @Column(name = "status")
    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // Entity identity should be based on the DB id only, not all fields.
    // This avoids the hashCode/equals instability @Data causes on JPA entities.
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ParentStudentLink that)) return false;
        return id != null && id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}

```


## "backend-service\src\main\java\com\pawspath\features\user\entity\StudentProfile.java"

```java

package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "student_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class StudentProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @jakarta.persistence.OneToOne
    @jakarta.persistence.MapsId
    @jakarta.persistence.JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "birth_year", nullable = false)
    private Integer birthYear;

    @Column(name = "age_bracket")
    private String ageBracket;

    @Column(name = "avatar_code")
    private String avatarCode;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public Integer getBirthYear() { return birthYear; }
    public void setBirthYear(Integer birthYear) { this.birthYear = birthYear; }
    public String getAgeBracket() { return ageBracket; }
    public void setAgeBracket(String ageBracket) { this.ageBracket = ageBracket; }
    public String getAvatarCode() { return avatarCode; }
    public void setAvatarCode(String avatarCode) { this.avatarCode = avatarCode; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public com.pawspath.features.auth.entity.User getUser() { return user; }
    public void setUser(com.pawspath.features.auth.entity.User user) { this.user = user; }
}



```


## "backend-service\src\main\java\com\pawspath\features\user\entity\UserProfile.java"

```java

package com.pawspath.features.user.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "user_profiles")
@jakarta.persistence.EntityListeners(org.springframework.data.jpa.domain.support.AuditingEntityListener.class)
public class UserProfile {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private com.pawspath.features.auth.entity.User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "relationship_type")
    private String relationshipType;

    @org.springframework.data.annotation.LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

}



```


## "backend-service\src\main\java\com\pawspath\features\user\repository\ParentStudentLinkRepository.java"

```java

package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.ParentStudentLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ParentStudentLinkRepository extends JpaRepository<ParentStudentLink, Long> {

    // DÃ¹ng trong linkParent() â€” check Student Ä‘Ã£ cÃ³ Parent ACTIVE chÆ°a
    boolean existsByStudentIdAndStatus(UUID studentId, String status);

    // DÃ¹ng trong linkParent() â€” check Parent Ä‘ang theo dÃµi máº¥y Student
    long countByParentIdAndStatus(UUID parentId, String status);

    // DÃ¹ng trong linkParent() â€” tÃ¬m link theo studentId + verificationCode
    Optional<ParentStudentLink> findByStudentIdAndVerificationCode(UUID studentId, String verificationCode);

    // DÃ¹ng trong resetStudentPassword() â€” check Parent cÃ³ quyá»n reset khÃ´ng
    boolean existsByParentIdAndStudentIdAndStatus(UUID parentId, UUID studentId, String status);

    // DÃ¹ng trong confirmLink() â€” check Student chÆ°a cÃ³ Parent ACTIVE
    // (Ä‘Ã£ cÃ³ báº±ng existsByStudentIdAndStatus)

    // Láº¥y danh sÃ¡ch Student mÃ  Parent Ä‘ang theo dÃµi
    java.util.List<ParentStudentLink> findByParentIdAndStatus(UUID parentId, String status);

    // Láº¥y link PENDING cá»§a Student (Ä‘á»ƒ hiá»ƒn thá»‹ notification)
    java.util.List<ParentStudentLink> findByStudentIdAndStatus(UUID studentId, String status);
}

```


## "backend-service\src\main\java\com\pawspath\features\user\repository\StudentProfileRepository.java"

```java

package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface StudentProfileRepository extends JpaRepository<StudentProfile, UUID> {
}



```


## "backend-service\src\main\java\com\pawspath\features\user\repository\UserProfileRepository.java"

```java

package com.pawspath.features.user.repository;

import com.pawspath.features.user.entity.UserProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {
}



```


## "backend-service\src\main\java\com\pawspath\features\user\service\UserService.java"

```java

package com.pawspath.features.user.service;

import com.pawspath.common.dto.ApiResponse;
import com.pawspath.common.exception.AppException;
import com.pawspath.features.auth.entity.User;
import com.pawspath.features.auth.repository.UserRepository;
import com.pawspath.features.user.dto.LinkParentRequest;
import com.pawspath.features.user.dto.StudentCreateRequest;
import com.pawspath.features.user.dto.StudentResponse;
import com.pawspath.features.user.entity.ParentStudentLink;
import com.pawspath.features.user.entity.StudentProfile;
import com.pawspath.features.user.repository.ParentStudentLinkRepository;
import com.pawspath.features.user.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ParentStudentLinkRepository parentStudentLinkRepository;
    private final PasswordEncoder passwordEncoder;

    /** Sá»‘ con tá»‘i Ä‘a má»™t Parent Ä‘Æ°á»£c quáº£n lÃ½. */
    private static final int MAX_CHILDREN_PER_PARENT = 5;

    // â”€â”€ Táº¡o há»c sinh â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * Táº¡o tÃ i khoáº£n Student.
     * - Náº¿u ngÆ°á»i táº¡o lÃ  PARENT: link ACTIVE ngay, khÃ´ng cáº§n mÃ£ xÃ¡c nháº­n.
     * - Náº¿u ngÆ°á»i táº¡o lÃ  SCHOOL: link sáº½ do Parent kÃ­ch hoáº¡t sau báº±ng verificationCode.
     * - Ãp dá»¥ng giá»›i háº¡n MAX_CHILDREN_PER_PARENT = 5 vá»›i Parent.
     */
    @Transactional
    public StudentResponse createStudent(StudentCreateRequest req, String createdByIdentifier) {
        // Generate username tá»« há» tÃªn (loáº¡i bá» dáº¥u tiáº¿ng Viá»‡t)
        String base = req.getFullName().toLowerCase()
                .replaceAll("[Ã Ã¡áº¡áº£Ã£Ã¢áº§áº¥áº­áº©áº«Äƒáº±áº¯áº·áº³áºµ]", "a")
                .replaceAll("[Ã¨Ã©áº¹áº»áº½Ãªá»áº¿á»‡á»ƒá»…]", "e")
                .replaceAll("[Ã¬Ã­á»‹á»‰Ä©]", "i")
                .replaceAll("[Ã²Ã³á»á»ÃµÃ´á»“á»‘á»™á»•á»—Æ¡á»á»›á»£á»Ÿá»¡]", "o")
                .replaceAll("[Ã¹Ãºá»¥á»§Å©Æ°á»«á»©á»±á»­á»¯]", "u")
                .replaceAll("[á»³Ã½á»µá»·á»¹]", "y")
                .replaceAll("[Ä‘]", "d")
                .replaceAll("\\s+", ".");
        String username    = base + "." + (int) (Math.random() * 9000 + 1000);
        String tempPassword = "Tmp@" + (int) (Math.random() * 90000 + 10000);

        User student = new User();
        student.setEmail(null);
        student.setUsername(username);
        student.setPassword(passwordEncoder.encode(tempPassword));
        student.setRole(User.Role.STUDENT);
        student.setMustChangePassword(true);
        student.setActive(true);

        // XÃ¡c Ä‘á»‹nh ngÆ°á»i táº¡o
        final UUID[] creatorId       = {null};
        final boolean[] isParent     = {false};

        if (createdByIdentifier != null && !createdByIdentifier.isBlank()) {
            userRepository.findByEmail(createdByIdentifier)
                    .or(() -> userRepository.findByUsername(createdByIdentifier))
                    .ifPresent(creator -> {
                        boolean parentCreating = creator.getRole() == User.Role.PARENT;
                        student.setManagedByType(parentCreating ? "PARENT" : "SCHOOL");
                        student.setManagedById(creator.getId());
                        student.setConsentGivenBy(creator.getId());
                        student.setConsentGivenAt(LocalDateTime.now());
                        creatorId[0]   = creator.getId();
                        isParent[0]    = parentCreating;
                    });
        }

        // Kiá»ƒm tra giá»›i háº¡n sá»‘ con (chá»‰ vá»›i Parent)
        if (isParent[0] && creatorId[0] != null) {
            long activeCount = parentStudentLinkRepository.countByParentIdAndStatus(creatorId[0], "ACTIVE");
            if (activeCount >= MAX_CHILDREN_PER_PARENT) {
                throw new AppException(
                        HttpStatus.BAD_REQUEST,
                        "MAX_CHILDREN_EXCEEDED",
                        "Báº¡n Ä‘Ã£ Ä‘áº¡t giá»›i háº¡n " + MAX_CHILDREN_PER_PARENT + " há»c sinh. KhÃ´ng thá»ƒ táº¡o thÃªm."
                );
            }
        }

        userRepository.save(student);

        // Táº¡o StudentProfile
        int age = Year.now().getValue() - req.getBirthYear();
        StudentProfile profile = new StudentProfile();
        profile.setUserId(student.getId());
        profile.setFullName(req.getFullName());
        profile.setBirthYear(req.getBirthYear());
        profile.setAgeBracket(age <= 12 ? "11-12" : "13-14");
        studentProfileRepository.save(profile);

        // Parent tá»± táº¡o â†’ link ACTIVE ngay (khÃ´ng cáº§n mÃ£ xÃ¡c nháº­n)
        if (isParent[0] && creatorId[0] != null) {
            ParentStudentLink link = new ParentStudentLink();
            link.setParentId(creatorId[0]);
            link.setStudentId(student.getId());
            link.setStatus("ACTIVE");
            link.setVerificationCode(null);
            link.setCreatedAt(LocalDateTime.now());
            parentStudentLinkRepository.save(link);
        }

        StudentResponse r = new StudentResponse();
        r.setId(student.getId());
        r.setUsername(username);
        r.setFullName(req.getFullName());
        r.setBirthYear(req.getBirthYear());
        r.setTemporaryPassword(tempPassword);
        return r;
    }

    // â”€â”€ Link Parent vá»›i con do TrÆ°á»ng táº¡o â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * Parent nháº­p verificationCode do TrÆ°á»ng cáº¥p Ä‘á»ƒ liÃªn káº¿t vá»›i há»c sinh.
     * Link sáº½ ACTIVE ngay â€” khÃ´ng cáº§n Student xÃ¡c nháº­n thÃªm.
     */
    @Transactional
    public ApiResponse<String> linkParent(LinkParentRequest req, UUID parentId) {
        if (parentId == null) {
            return ApiResponse.fail("KhÃ´ng xÃ¡c Ä‘á»‹nh Ä‘Æ°á»£c Parent");
        }

        User student = userRepository.findByUsername(req.getUsername()).orElse(null);
        if (student == null || student.getRole() != User.Role.STUDENT) {
            return ApiResponse.fail("KhÃ´ng tÃ¬m tháº¥y há»c sinh vá»›i username: " + req.getUsername());
        }

        if (parentStudentLinkRepository.existsByStudentIdAndStatus(student.getId(), "ACTIVE")) {
            return ApiResponse.fail("Há»c sinh nÃ y Ä‘Ã£ cÃ³ phá»¥ huynh Ä‘ang theo dÃµi");
        }

        long parentLinkCount = parentStudentLinkRepository.countByParentIdAndStatus(parentId, "ACTIVE");
        if (parentLinkCount >= MAX_CHILDREN_PER_PARENT) {
            return ApiResponse.fail("Báº¡n Ä‘Ã£ Ä‘áº¡t giá»›i háº¡n " + MAX_CHILDREN_PER_PARENT + " há»c sinh theo dÃµi");
        }

        if (req.getVerificationCode() == null || req.getVerificationCode().isBlank()) {
            return ApiResponse.fail("Cáº§n nháº­p mÃ£ xÃ¡c nháº­n do TrÆ°á»ng cáº¥p Ä‘á»ƒ liÃªn káº¿t vá»›i há»c sinh do TrÆ°á»ng táº¡o");
        }

        ParentStudentLink existing = parentStudentLinkRepository
                .findByStudentIdAndVerificationCode(student.getId(), req.getVerificationCode())
                .orElse(null);
        if (existing == null) {
            return ApiResponse.fail("MÃ£ xÃ¡c nháº­n khÃ´ng Ä‘Ãºng hoáº·c Ä‘Ã£ háº¿t háº¡n");
        }

        existing.setParentId(parentId);
        existing.setStatus("ACTIVE");
        parentStudentLinkRepository.save(existing);

        return ApiResponse.ok("LiÃªn káº¿t vá»›i há»c sinh thÃ nh cÃ´ng", "ACTIVE");
    }

    // â”€â”€ Äáº·t láº¡i máº­t kháº©u há»c sinh â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    @Transactional
    public ApiResponse<String> resetStudentPassword(UUID studentId, String newPassword, UUID operatorId) {
        if (operatorId == null) {
            return ApiResponse.fail("KhÃ´ng xÃ¡c Ä‘á»‹nh Ä‘Æ°á»£c ngÆ°á»i thá»±c hiá»‡n");
        }
        if (newPassword == null || newPassword.length() < 8) {
            return ApiResponse.fail("Máº­t kháº©u má»›i pháº£i Ã­t nháº¥t 8 kÃ½ tá»±");
        }

        User student = userRepository.findById(studentId).orElse(null);
        if (student == null || student.getRole() != User.Role.STUDENT) {
            return ApiResponse.fail("KhÃ´ng tÃ¬m tháº¥y há»c sinh");
        }

        User operator = userRepository.findById(operatorId).orElse(null);
        if (operator == null) {
            return ApiResponse.fail("KhÃ´ng xÃ¡c Ä‘á»‹nh Ä‘Æ°á»£c ngÆ°á»i thá»±c hiá»‡n");
        }

        boolean hasPermission = switch (operator.getRole()) {
            case ADMIN -> true;
            case PARENT -> parentStudentLinkRepository
                    .existsByParentIdAndStudentIdAndStatus(operatorId, studentId, "ACTIVE");
            case SCHOOL_ADMIN ->
                // TODO: kiá»ƒm tra há»c sinh thuá»™c trÆ°á»ng cá»§a School Admin khi cÃ³ module School
                    false;
            default -> false;
        };

        if (!hasPermission) {
            return ApiResponse.fail("Báº¡n khÃ´ng cÃ³ quyá»n Ä‘áº·t láº¡i máº­t kháº©u cho há»c sinh nÃ y");
        }

        student.setPassword(passwordEncoder.encode(newPassword));
        student.setMustChangePassword(false);
        userRepository.save(student);

        return ApiResponse.ok("Äáº·t láº¡i máº­t kháº©u thÃ nh cÃ´ng", "OK");
    }
}


```


## "backend-service\src\main\java\com\pawspath\BackendServiceApplication.java"

```java

package com.pawspath;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;


@SpringBootApplication
@EnableScheduling

public class BackendServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(BackendServiceApplication.class, args);
    }
}


```


## "backend-service\src\main\resources\db\migration\V1__init_schema.sql"

```sql

-- V1__init_schema.sql
-- Khá»Ÿi táº¡o extensions vÃ  báº£ng users

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

CREATE TABLE IF NOT EXISTS users (
                                     id                  UUID         NOT NULL DEFAULT uuid_generate_v4(),
    email               VARCHAR(255),                          -- NULL cho STUDENT
    username            VARCHAR(50)  UNIQUE,                   -- chá»‰ dÃ¹ng cho STUDENT
    password            VARCHAR(255) NOT NULL,
    role                VARCHAR(50)  NOT NULL DEFAULT 'STUDENT',
    -- STUDENT | PARENT | SCHOOL_ADMIN | TEACHER | ADMIN
    is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
    must_change_password BOOLEAN     NOT NULL DEFAULT FALSE,
    mfa_enabled         BOOLEAN      NOT NULL DEFAULT FALSE,
    managed_by_type     VARCHAR(10),                           -- PARENT | SCHOOL (chá»‰ STUDENT)
    managed_by_id       UUID,                                  -- FK tá»›i parent user.id hoáº·c school.id
    consent_given_by    UUID,                                  -- user_id cá»§a ngÆ°á»i táº¡o account Student
    consent_given_at    TIMESTAMP,
    refresh_token           VARCHAR(512),                      -- lÆ°u hashed refresh token hiá»‡n táº¡i
    refresh_token_expiry    TIMESTAMP,                         -- thá»i Ä‘iá»ƒm háº¿t háº¡n
    is_refresh_token_revoked BOOLEAN     NOT NULL DEFAULT FALSE, -- Ä‘Ã£ bá»‹ thu há»“i chÆ°a
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email     UNIQUE (email),
    CONSTRAINT uq_users_username  UNIQUE (username),

    -- email báº¯t buá»™c vá»›i PARENT/SCHOOL_ADMIN/TEACHER/ADMIN
    -- username báº¯t buá»™c vá»›i STUDENT
    -- enforce á»Ÿ application layer vÃ¬ SQL CHECK khÃ´ng Ä‘á»§ linh hoáº¡t vá»›i role-based logic
    CONSTRAINT chk_identity CHECK (
(email IS NOT NULL AND username IS NULL)    -- non-student
    OR
(username IS NOT NULL AND email IS NULL)    -- student
    )
    );

CREATE INDEX IF NOT EXISTS idx_users_email    ON users (email)    WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_username ON users (username) WHERE username IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_role     ON users (role);

        COMMENT ON TABLE  users                    IS 'Báº£ng ngÆ°á»i dÃ¹ng há»‡ thá»‘ng â€” táº¥t cáº£ roles';
        COMMENT ON COLUMN users.email              IS 'Báº¯t buá»™c vá»›i PARENT/SCHOOL_ADMIN/TEACHER/ADMIN. NULL vá»›i STUDENT';
        COMMENT ON COLUMN users.username           IS 'Báº¯t buá»™c vá»›i STUDENT (format: ten.ho.XXXX). NULL vá»›i non-student';
        COMMENT ON COLUMN users.managed_by_type    IS 'PARENT hoáº·c SCHOOL â€” chá»‰ Ã¡p dá»¥ng vá»›i STUDENT';
        COMMENT ON COLUMN users.managed_by_id      IS 'FK tá»›i users.id (parent) hoáº·c schools.id â€” chá»‰ Ã¡p dá»¥ng vá»›i STUDENT';
        COMMENT ON COLUMN users.consent_given_by   IS 'user_id cá»§a Guardian/School Admin Ä‘Ã£ táº¡o account nÃ y';

```


## "backend-service\src\main\resources\db\migration\V2__add_profile_and_link.sql"

```sql

-- V2__add_profiles_and_links.sql
-- student_profiles, user_profiles, parent_student_links

-- â”€â”€ student_profiles â€” chá»‰ cho STUDENT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS student_profiles (
                                                user_id     UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name   VARCHAR(100) NOT NULL,
    birth_year  INTEGER      NOT NULL,
    -- Chá»‰ lÆ°u nÄƒm sinh, khÃ´ng lÆ°u ngÃ y thÃ¡ng Ä‘áº§y Ä‘á»§ (data minimization)
    age_bracket VARCHAR(10),
    -- Computed/cached: '11-12' hoáº·c '13-14' â€” dÃ¹ng Ä‘á»ƒ filter ná»™i dung
    avatar_code VARCHAR(30),
    -- MÃ£ avatar preset â€” khÃ´ng cho upload áº£nh tháº­t
    updated_at  TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  student_profiles            IS 'Profile cá»§a STUDENT â€” khÃ´ng chá»©a email hay SÄT';
        COMMENT ON COLUMN student_profiles.birth_year IS 'Chá»‰ lÆ°u nÄƒm sinh, khÃ´ng lÆ°u ngÃ y thÃ¡ng Ä‘áº§y Ä‘á»§';
        COMMENT ON COLUMN student_profiles.age_bracket IS 'Cached: 11-12 hoáº·c 13-14, dÃ¹ng cho age-gated content';

-- â”€â”€ user_profiles â€” cho PARENT, SCHOOL_ADMIN, TEACHER, ADMIN â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS user_profiles (
                                             user_id           UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name         VARCHAR(100) NOT NULL,
    phone_number      VARCHAR(15),
    relationship_type VARCHAR(20),
    -- Chá»‰ Ã¡p dá»¥ng vá»›i PARENT: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER
    updated_at        TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  user_profiles                   IS 'Profile cá»§a PARENT/SCHOOL_ADMIN/TEACHER/ADMIN';
        COMMENT ON COLUMN user_profiles.relationship_type IS 'PARENT only: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER';

-- â”€â”€ parent_student_links â€” quan há»‡ Parent â†” Student â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- TÃªn báº£ng dÃ¹ng "parent" theo quy Æ°á»›c internal cá»§a dá»± Ã¡n
CREATE TABLE IF NOT EXISTS parent_student_links (
                                                    id                BIGSERIAL    PRIMARY KEY,
                                                    parent_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id        UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_code VARCHAR(32),
    -- Student chia sáº» code nÃ y cho Parent Ä‘á»ƒ link
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | REJECTED | INACTIVE
    created_at        TIMESTAMP    NOT NULL DEFAULT NOW(),

    -- 1 cáº·p parent-student chá»‰ cÃ³ 1 record
    CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id)
    );

-- 1 Student chá»‰ cÃ³ 1 Parent ACTIVE táº¡i 1 thá»i Ä‘iá»ƒm
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_one_parent
    ON parent_student_links (student_id)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_psl_parent_id  ON parent_student_links (parent_id);
CREATE INDEX IF NOT EXISTS idx_psl_student_id ON parent_student_links (student_id);

        COMMENT ON TABLE  parent_student_links                   IS 'Quan há»‡ Parent theo dÃµi Student â€” tá»‘i Ä‘a 2 Student má»—i Parent';
        COMMENT ON COLUMN parent_student_links.verification_code IS 'Student táº¡o code Ä‘á»ƒ chia sáº» cho Parent link vÃ o';
        COMMENT ON COLUMN parent_student_links.status            IS 'PENDING: chá» Student confirm | ACTIVE: Ä‘ang theo dÃµi | REJECTED/INACTIVE: khÃ´ng hoáº¡t Ä‘á»™ng';

```


## "backend-service\src\main\resources\db\migration\V3__add_schools_and_school_students.sql"

```sql

-- V3__add_schools_and_school_students.sql

-- â”€â”€ schools â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS schools (
                                       id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id      UUID         NOT NULL REFERENCES users(id),
    -- User cÃ³ role = SCHOOL_ADMIN sá»Ÿ há»¯u record nÃ y
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    -- Email domain cá»§a trÆ°á»ng (vd: truongx.edu.vn)
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address       TEXT,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_schools_owner ON schools (owner_id);

        COMMENT ON TABLE  schools        IS 'ThÃ´ng tin trÆ°á»ng há»c / trung tÃ¢m';
        COMMENT ON COLUMN schools.domain IS 'Email domain, dÃ¹ng Ä‘á»ƒ validate khi táº¡o account Student qua trÆ°á»ng';

-- â”€â”€ school_students â€” quan há»‡ School â†” Student â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS school_students (
                                               id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id             UUID        NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    student_id            UUID        NOT NULL REFERENCES users(id)   ON DELETE CASCADE,

    -- â”€â”€ ThÃ´ng tin lá»›p há»c â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    student_code          VARCHAR(50),
    -- MÃ£ há»c sinh do trÆ°á»ng tá»± Ä‘áº·t
    class_name            VARCHAR(100),
    grade                 VARCHAR(20),
    academic_year         VARCHAR(10) NOT NULL,
    -- "2025-2026" â€” báº¯t buá»™c, phÃ¢n tÃ¡ch lá»‹ch sá»­ theo nÄƒm há»c

    -- â”€â”€ Tráº¡ng thÃ¡i â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    status                VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | INACTIVE
    account_origin        VARCHAR(20) NOT NULL,
    -- SELF_REGISTERED: Student tá»± Ä‘Äƒng kÃ½ trÆ°á»›c, trÆ°á»ng invite vÃ o
    -- SCHOOL_CREATED : TrÆ°á»ng táº¡o account báº±ng email/SÄT há»c sinh/phá»¥ huynh

    -- â”€â”€ Workspace control â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    class_workspace_locked BOOLEAN    NOT NULL DEFAULT FALSE,
    -- TRUE khi school subscription EXPIRED â†’ chá»‰ khÃ³a Class Workspace
    -- KHÃ”NG áº£nh hÆ°á»Ÿng Ä‘áº¿n users.is_active hay Personal Workspace

    enrolled_at           TIMESTAMP,
    -- Thá»i Ä‘iá»ƒm chuyá»ƒn sang ACTIVE

    CONSTRAINT uq_school_student_year UNIQUE (school_id, student_id, academic_year)
    -- Cho phÃ©p cÃ¹ng student, cÃ¹ng trÆ°á»ng nhÆ°ng khÃ¡c nÄƒm há»c (lá»‹ch sá»­ chuyá»ƒn trÆ°á»ng)
    );

-- 1 Student chá»‰ ACTIVE á»Ÿ 1 trÆ°á»ng trong cÃ¹ng 1 nÄƒm há»c
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_active_school
    ON school_students (student_id, academic_year)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_ss_school_id   ON school_students (school_id);
CREATE INDEX IF NOT EXISTS idx_ss_student_id  ON school_students (student_id);
CREATE INDEX IF NOT EXISTS idx_ss_academic_yr ON school_students (academic_year);

        COMMENT ON TABLE  school_students                        IS 'Quan há»‡ School quáº£n lÃ½ Student theo lá»›p vÃ  nÄƒm há»c';
        COMMENT ON COLUMN school_students.account_origin         IS 'SELF_REGISTERED: invite flow | SCHOOL_CREATED: táº¡o má»›i báº±ng email/SÄT há»c sinh';
        COMMENT ON COLUMN school_students.class_workspace_locked IS 'TRUE khi school subscription háº¿t háº¡n â€” chá»‰ áº£nh hÆ°á»Ÿng Class Workspace, khÃ´ng khÃ³a login';

```


## "backend-service\src\main\resources\db\migration\V4__add_plan_and_subscriptions.sql"

```sql

-- V4__add_plans_and_subscriptions.sql

-- â”€â”€ plans â€” catalog gÃ³i cÆ°á»›c â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS plans (
                                     id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                VARCHAR(50)    NOT NULL,
    -- MÃ£ Ä‘á»‹nh danh: FREE | PREMIUM_MONTHLY | PREMIUM_YEARLY | SCHOOL
    target_audience     VARCHAR(10)    NOT NULL,
    -- PERSONAL | SCHOOL
    name                VARCHAR(100)   NOT NULL,
    description         TEXT,
    price               DECIMAL(12,2)  NOT NULL DEFAULT 0,
    currency            VARCHAR(5)     NOT NULL DEFAULT 'VND',
    billing_cycle       VARCHAR(10)    NOT NULL DEFAULT 'MONTHLY',
    -- MONTHLY | YEARLY | ONCE | FREE

    -- â”€â”€ Quotas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    max_students        INT            NOT NULL DEFAULT 1,
    -- -1 = khÃ´ng giá»›i háº¡n (gÃ³i SCHOOL)
    max_linked_students INT            NOT NULL DEFAULT 2,
    -- Sá»‘ Student tá»‘i Ä‘a 1 Parent Ä‘Æ°á»£c theo dÃµi
    storage_limit_mb    INT            NOT NULL DEFAULT 100,

    -- â”€â”€ Feature flags â€” schema cá»©ng â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    -- Keys báº¯t buá»™c: ai_report, export_excel, custom_branding,
    --                priority_support, api_access, class_workspace
    features            JSONB          NOT NULL DEFAULT '{}',

    is_active           BOOLEAN        NOT NULL DEFAULT TRUE,
    -- FALSE = ngá»«ng bÃ¡n má»›i, user cÅ© váº«n giá»¯ nguyÃªn (Grandfathering)
    created_at          TIMESTAMP      NOT NULL DEFAULT NOW()
    );

-- Seed data theo giÃ¡ thá»±c táº¿
INSERT INTO plans (code, target_audience, name, price, billing_cycle,
                   max_students, max_linked_students, storage_limit_mb, features)
VALUES
    ('FREE',            'PERSONAL', 'Miá»…n phÃ­',       0,          'FREE',
     1, 2, 100,
     '{"ai_report":false,"export_excel":false,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_MONTHLY', 'PERSONAL', 'Premium ThÃ¡ng',  149000,     'MONTHLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_YEARLY',  'PERSONAL', 'Premium NÄƒm',    1490000,    'YEARLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('SCHOOL',          'SCHOOL',   'School Pack',    50000000,   'YEARLY',
     -1, 0, 100000,
     '{"ai_report":true,"export_excel":true,"custom_branding":true,"priority_support":true,"api_access":true,"class_workspace":true}')
    ON CONFLICT DO NOTHING;

-- â”€â”€ subscriptions â€” gÃ³i Ä‘ang dÃ¹ng â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS subscriptions (
                                             id                UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id          UUID          NOT NULL,
    -- users.id (Student) hoáº·c schools.id (School)
    owner_type        VARCHAR(10)   NOT NULL,
    -- USER | SCHOOL
    plan_id           UUID          NOT NULL REFERENCES plans(id),
    price_at_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
    -- Snapshot giÃ¡ lÃºc mua â†’ Grandfathering

    status            VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE',
    -- ACTIVE | EXPIRED | CANCELLED

    auto_renew        BOOLEAN       NOT NULL DEFAULT TRUE,
    retry_count       INT           NOT NULL DEFAULT 0,
    -- Sá»‘ láº§n retry thanh toÃ¡n tháº¥t báº¡i (tá»‘i Ä‘a 3)
    last_retry_at     TIMESTAMP,

    cancelled_at      TIMESTAMP,
    -- NULL = chÆ°a há»§y. Khi há»§y: status váº«n ACTIVE Ä‘áº¿n expired_at (dÃ¹ng háº¿t ká»³)

    started_at        TIMESTAMP     NOT NULL DEFAULT NOW(),
    expired_at        TIMESTAMP,
    -- NULL = FREE plan khÃ´ng háº¿t háº¡n

    created_at        TIMESTAMP     NOT NULL DEFAULT NOW()
    );

-- Má»—i owner chá»‰ cÃ³ 1 subscription ACTIVE
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscription_active
    ON subscriptions (owner_id, owner_type)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_sub_owner    ON subscriptions (owner_id, owner_type);
CREATE INDEX IF NOT EXISTS idx_sub_plan     ON subscriptions (plan_id);
CREATE INDEX IF NOT EXISTS idx_sub_expires  ON subscriptions (expired_at) WHERE status = 'ACTIVE';

-- â”€â”€ subscription_history â€” audit trail â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS subscription_history (
                                                    id              BIGSERIAL    PRIMARY KEY,
                                                    subscription_id UUID         NOT NULL REFERENCES subscriptions(id),
    plan_id         UUID         NOT NULL REFERENCES plans(id),
    action          VARCHAR(20)  NOT NULL,
    -- CREATED | UPGRADED | DOWNGRADED | RENEWED | CANCELLED | EXPIRED
    price_paid      DECIMAL(12,2) NOT NULL DEFAULT 0,
    note            TEXT,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
    );

-- â”€â”€ payment_transactions â€” lá»‹ch sá»­ thanh toÃ¡n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS payment_transactions (
                                                    id                      UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id         UUID         NOT NULL REFERENCES subscriptions(id),
    owner_id                UUID         NOT NULL,
    -- Denormalize Ä‘á»ƒ query nhanh
    amount                  DECIMAL(12,2) NOT NULL,
    currency                VARCHAR(5)   NOT NULL DEFAULT 'VND',
    payment_method          VARCHAR(20),
    -- VNPAY | MOMO | STRIPE | BANK_TRANSFER | FREE
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | SUCCESS | FAILED | REFUNDED
    gateway_transaction_id  VARCHAR(255),
    -- MÃ£ giao dá»‹ch tá»« payment gateway Ä‘á»ƒ Ä‘á»‘i soÃ¡t
    gateway_response        JSONB,
    -- Raw response tá»« gateway (debug/audit)
    paid_at                 TIMESTAMP,
    created_at              TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_pt_subscription ON payment_transactions (subscription_id);
CREATE INDEX IF NOT EXISTS idx_pt_owner        ON payment_transactions (owner_id);
CREATE INDEX IF NOT EXISTS idx_pt_status       ON payment_transactions (status);

```


## "backend-service\src\main\resources\db\migration\V5__add_classroom_session.sql"

```sql

-- V4__add_plans_and_subscriptions.sql

-- â”€â”€ plans â€” catalog gÃ³i cÆ°á»›c â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS plans (
                                     id                  UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
    code                VARCHAR(50)    NOT NULL,
    -- MÃ£ Ä‘á»‹nh danh: FREE | PREMIUM_MONTHLY | PREMIUM_YEARLY | SCHOOL
    target_audience     VARCHAR(10)    NOT NULL,
    -- PERSONAL | SCHOOL
    name                VARCHAR(100)   NOT NULL,
    description         TEXT,
    price               DECIMAL(12,2)  NOT NULL DEFAULT 0,
    currency            VARCHAR(5)     NOT NULL DEFAULT 'VND',
    billing_cycle       VARCHAR(10)    NOT NULL DEFAULT 'MONTHLY',
    -- MONTHLY | YEARLY | ONCE | FREE

    -- â”€â”€ Quotas â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    max_students        INT            NOT NULL DEFAULT 1,
    -- -1 = khÃ´ng giá»›i háº¡n (gÃ³i SCHOOL)
    max_linked_students INT            NOT NULL DEFAULT 2,
    -- Sá»‘ Student tá»‘i Ä‘a 1 Parent Ä‘Æ°á»£c theo dÃµi
    storage_limit_mb    INT            NOT NULL DEFAULT 100,

    -- â”€â”€ Feature flags â€” schema cá»©ng â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    -- Keys báº¯t buá»™c: ai_report, export_excel, custom_branding,
    --                priority_support, api_access, class_workspace
    features            JSONB          NOT NULL DEFAULT '{}',

    is_active           BOOLEAN        NOT NULL DEFAULT TRUE,
    -- FALSE = ngá»«ng bÃ¡n má»›i, user cÅ© váº«n giá»¯ nguyÃªn (Grandfathering)
    created_at          TIMESTAMP      NOT NULL DEFAULT NOW()
    );

-- Seed data theo giÃ¡ thá»±c táº¿
INSERT INTO plans (code, target_audience, name, price, billing_cycle,
                   max_students, max_linked_students, storage_limit_mb, features)
VALUES
    ('FREE',            'PERSONAL', 'Miá»…n phÃ­',       0,          'FREE',
     1, 2, 100,
     '{"ai_report":false,"export_excel":false,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_MONTHLY', 'PERSONAL', 'Premium ThÃ¡ng',  149000,     'MONTHLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('PREMIUM_YEARLY',  'PERSONAL', 'Premium NÄƒm',    1490000,    'YEARLY',
     1, 2, 500,
     '{"ai_report":true,"export_excel":true,"custom_branding":false,"priority_support":false,"api_access":false,"class_workspace":false}'),

    ('SCHOOL',          'SCHOOL',   'School Pack',    50000000,   'YEARLY',
     -1, 0, 100000,
     '{"ai_report":true,"export_excel":true,"custom_branding":true,"priority_support":true,"api_access":true,"class_workspace":true}')
    ON CONFLICT DO NOTHING;

-- â”€â”€ subscriptions â€” gÃ³i Ä‘ang dÃ¹ng â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS subscriptions (
                                             id                UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id          UUID          NOT NULL,
    -- users.id (Student) hoáº·c schools.id (School)
    owner_type        VARCHAR(10)   NOT NULL,
    -- USER | SCHOOL
    plan_id           UUID          NOT NULL REFERENCES plans(id),
    price_at_purchase DECIMAL(12,2) NOT NULL DEFAULT 0,
    -- Snapshot giÃ¡ lÃºc mua â†’ Grandfathering

    status            VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE',
    -- ACTIVE | EXPIRED | CANCELLED

    auto_renew        BOOLEAN       NOT NULL DEFAULT TRUE,
    retry_count       INT           NOT NULL DEFAULT 0,
    -- Sá»‘ láº§n retry thanh toÃ¡n tháº¥t báº¡i (tá»‘i Ä‘a 3)
    last_retry_at     TIMESTAMP,

    cancelled_at      TIMESTAMP,
    -- NULL = chÆ°a há»§y. Khi há»§y: status váº«n ACTIVE Ä‘áº¿n expired_at (dÃ¹ng háº¿t ká»³)

    started_at        TIMESTAMP     NOT NULL DEFAULT NOW(),
    expired_at        TIMESTAMP,
    -- NULL = FREE plan khÃ´ng háº¿t háº¡n

    created_at        TIMESTAMP     NOT NULL DEFAULT NOW()
    );

-- Má»—i owner chá»‰ cÃ³ 1 subscription ACTIVE
CREATE UNIQUE INDEX IF NOT EXISTS uq_subscription_active
    ON subscriptions (owner_id, owner_type)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_sub_owner    ON subscriptions (owner_id, owner_type);
CREATE INDEX IF NOT EXISTS idx_sub_plan     ON subscriptions (plan_id);
CREATE INDEX IF NOT EXISTS idx_sub_expires  ON subscriptions (expired_at) WHERE status = 'ACTIVE';

-- â”€â”€ subscription_history â€” audit trail â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS subscription_history (
                                                    id              BIGSERIAL    PRIMARY KEY,
                                                    subscription_id UUID         NOT NULL REFERENCES subscriptions(id),
    plan_id         UUID         NOT NULL REFERENCES plans(id),
    action          VARCHAR(20)  NOT NULL,
    -- CREATED | UPGRADED | DOWNGRADED | RENEWED | CANCELLED | EXPIRED
    price_paid      DECIMAL(12,2) NOT NULL DEFAULT 0,
    note            TEXT,
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
    );

-- â”€â”€ payment_transactions â€” lá»‹ch sá»­ thanh toÃ¡n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE TABLE IF NOT EXISTS payment_transactions (
                                                    id                      UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id         UUID         NOT NULL REFERENCES subscriptions(id),
    owner_id                UUID         NOT NULL,
    -- Denormalize Ä‘á»ƒ query nhanh
    amount                  DECIMAL(12,2) NOT NULL,
    currency                VARCHAR(5)   NOT NULL DEFAULT 'VND',
    payment_method          VARCHAR(20),
    -- VNPAY | MOMO | STRIPE | BANK_TRANSFER | FREE
    status                  VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | SUCCESS | FAILED | REFUNDED
    gateway_transaction_id  VARCHAR(255),
    -- MÃ£ giao dá»‹ch tá»« payment gateway Ä‘á»ƒ Ä‘á»‘i soÃ¡t
    gateway_response        JSONB,
    -- Raw response tá»« gateway (debug/audit)
    paid_at                 TIMESTAMP,
    created_at              TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_pt_subscription ON payment_transactions (subscription_id);
CREATE INDEX IF NOT EXISTS idx_pt_owner        ON payment_transactions (owner_id);
CREATE INDEX IF NOT EXISTS idx_pt_status       ON payment_transactions (status);

```


## "backend-service\src\main\resources\db\migration\V6__add_earth_schema.sql"

```sql

-- =============================================================================
-- V6__add_earth_schema.sql â€” Khá»Ÿi táº¡o cáº¥u trÃºc báº£ng cho tÃ­nh nÄƒng Báº£n Ä‘á»“ (Earth CMS)
-- =============================================================================

-- â”€â”€ NhÃ¡nh 1: Core Geography (Äá»‹a lÃ½ cá»‘t lÃµi) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

CREATE TABLE continents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(10) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255)
);

CREATE TABLE countries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    continent_id UUID NOT NULL REFERENCES continents(id),
    iso2 VARCHAR(2) UNIQUE NOT NULL,
    iso3 VARCHAR(3) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255)
);

CREATE TABLE provinces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_id UUID NOT NULL REFERENCES countries(id),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    center_lat DOUBLE PRECISION,
    center_lng DOUBLE PRECISION,
    bounding_box TEXT,
    map_layer_id VARCHAR(255)
);

-- â”€â”€ NhÃ¡nh 2: Advanced Geo-Data DBML (Tá»« Ä‘iá»ƒn gá»‘c & Äa hÃ¬nh) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

-- 2.1 Báº£ng Master Data (Tá»« Ä‘iá»ƒn Lookup)
CREATE TABLE lu_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    color_code VARCHAR(20),
    description TEXT
);

CREATE TABLE lu_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    icon_url VARCHAR(500),
    description TEXT
);

CREATE TABLE lu_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'FLORA' hoáº·c 'FAUNA'
    icon_url VARCHAR(500),
    description TEXT
);

-- 2.2 Báº£ng Junction (LiÃªn káº¿t Ä‘a hÃ¬nh)
-- target_type sáº½ chá»©a 'CONTINENT', 'COUNTRY', hoáº·c 'PROVINCE'
CREATE TABLE geo_climates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    climate_id UUID NOT NULL REFERENCES lu_climates(id)
);
CREATE INDEX idx_geo_climates_target ON geo_climates(target_type, target_id);

CREATE TABLE geo_minerals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    mineral_id UUID NOT NULL REFERENCES lu_minerals(id)
);
CREATE INDEX idx_geo_minerals_target ON geo_minerals(target_type, target_id);

CREATE TABLE geo_species (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    species_id UUID NOT NULL REFERENCES lu_species(id)
);
CREATE INDEX idx_geo_species_target ON geo_species(target_type, target_id);

-- 2.3 Time-series Data (Lá»‹ch sá»­ thá»‘ng kÃª)
CREATE TABLE geo_statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL,
    target_id UUID NOT NULL,
    year INT NOT NULL,
    population BIGINT,
    gdp DOUBLE PRECISION,
    forest_area DOUBLE PRECISION
);
CREATE INDEX idx_geo_statistics_target ON geo_statistics(target_type, target_id);


```


## "backend-service\src\main\resources\db\migration\V7__seed_earth_data.sql"

```sql

-- =============================================================================
-- V7__seed_earth_data.sql â€” Náº¡p dá»¯ liá»‡u máº«u ban Ä‘áº§u cho Báº£n Ä‘á»“
-- =============================================================================

-- DÃ¹ng DO block Ä‘á»ƒ an toÃ n khi cháº¡y láº¡i
DO $$
BEGIN

    -- Chá»‰ seed data náº¿u báº£ng continents chÆ°a cÃ³ dá»¯ liá»‡u
    IF NOT EXISTS (SELECT 1 FROM continents LIMIT 1) THEN

        -- =========================================================================
        -- 1. Master Data (Tá»« Ä‘iá»ƒn)
        -- =========================================================================

        -- KhÃ­ háº­u (Climates)
        INSERT INTO lu_climates (id, name, color_code, description) VALUES
            ('c1111111-1111-1111-1111-111111111111', 'Nhiá»‡t Ä‘á»›i giÃ³ mÃ¹a', '#FF5733', 'KhÃ­ háº­u nhiá»‡t Ä‘á»›i vá»›i mÃ¹a mÆ°a vÃ  mÃ¹a khÃ´ rÃµ rá»‡t.'),
            ('c2222222-2222-2222-2222-222222222222', 'Ã”n Ä‘á»›i', '#33FF57', 'KhÃ­ háº­u Ã´n hÃ²a, phÃ¢n chia 4 mÃ¹a rÃµ rá»‡t.'),
            ('c3333333-3333-3333-3333-333333333333', 'Hoang máº¡c', '#FFD700', 'KhÃ­ háº­u khÃ´ háº¡n, lÆ°á»£ng mÆ°a cá»±c tháº¥p.');

        -- KhoÃ¡ng sáº£n / NÃ´ng sáº£n (Minerals)
        INSERT INTO lu_minerals (id, name, icon_url, description) VALUES
            ('b1111111-1111-1111-1111-111111111111', 'Bauxite', 'icons/bauxite.png', 'Quáº·ng nhÃ´m chÃ­nh.'),
            ('b2222222-2222-2222-2222-222222222222', 'CÃ  phÃª', 'icons/coffee.png', 'CÃ¢y cÃ´ng nghiá»‡p lÃ¢u nÄƒm, Ä‘áº·c sáº£n TÃ¢y NguyÃªn.'),
            ('b3333333-3333-3333-3333-333333333333', 'Dáº§u má»', 'icons/oil.png', 'VÃ ng Ä‘en, táº­p trung nhiá»u á»Ÿ thá»m lá»¥c Ä‘á»‹a.');

        -- Äá»™ng/Thá»±c váº­t (Species)
        INSERT INTO lu_species (id, name, type, icon_url, description) VALUES
            ('f1111111-1111-1111-1111-111111111111', 'Voi Báº£n ÄÃ´n', 'FAUNA', 'icons/elephant.png', 'Biá»ƒu tÆ°á»£ng cá»§a TÃ¢y NguyÃªn, Viá»‡t Nam.'),
            ('f2222222-2222-2222-2222-222222222222', 'Hoa Sen', 'FLORA', 'icons/lotus.png', 'Quá»‘c hoa cá»§a Viá»‡t Nam.');

        -- =========================================================================
        -- 2. Core Geography (Äá»‹a lÃ½ cá»‘t lÃµi)
        -- =========================================================================

        -- ChÃ¢u lá»¥c (Continents)
        INSERT INTO continents (id, code, name, slug, center_lat, center_lng, bounding_box) VALUES
            ('a1111111-1111-1111-1111-111111111111', 'AS', 'ChÃ¢u Ã', 'chau-a', 34.0479, 100.6197, '[26.0, 9.0, 169.0, 81.0]'),
            ('a2222222-2222-2222-2222-222222222222', 'EU', 'ChÃ¢u Ã‚u', 'chau-au', 54.5260, 15.2551, '[-31.0, 34.0, 69.0, 81.0]');

        -- Quá»‘c gia (Countries)
        INSERT INTO countries (id, continent_id, iso2, iso3, name, slug, center_lat, center_lng, bounding_box) VALUES
            ('d1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 'VN', 'VNM', 'Viá»‡t Nam', 'viet-nam', 14.0583, 108.2772, '[102.14, 8.56, 109.46, 23.39]'),
            ('d2222222-2222-2222-2222-222222222222', 'a1111111-1111-1111-1111-111111111111', 'JP', 'JPN', 'Nháº­t Báº£n', 'nhat-ban', 36.2048, 138.2529, '[122.93, 24.04, 153.98, 45.55]');

        -- Tá»‰nh/ThÃ nh phá»‘ (Provinces) - Máº«u 1 vÃ i tá»‰nh cá»§a VN
        INSERT INTO provinces (id, country_id, code, name, slug, center_lat, center_lng) VALUES
            ('e1111111-1111-1111-1111-111111111111', 'd1111111-1111-1111-1111-111111111111', 'VN-HN', 'HÃ  Ná»™i', 'ha-noi', 21.0285, 105.8542),
            ('e2222222-2222-2222-2222-222222222222', 'd1111111-1111-1111-1111-111111111111', 'VN-SG', 'Há»“ ChÃ­ Minh', 'ho-chi-minh', 10.8231, 106.6297),
            ('e3333333-3333-3333-3333-333333333333', 'd1111111-1111-1111-1111-111111111111', 'VN-66', 'Äáº¯k Láº¯k', 'dak-lak', 12.6667, 108.0333);

        -- =========================================================================
        -- 3. Junction Tables (Gáº¯n káº¿t dá»¯ liá»‡u)
        -- =========================================================================

        -- KhÃ­ háº­u cá»§a Viá»‡t Nam (Nhiá»‡t Ä‘á»›i giÃ³ mÃ¹a)
        INSERT INTO geo_climates (target_type, target_id, climate_id) VALUES
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111');

        -- KhoÃ¡ng sáº£n cá»§a Äáº¯k Láº¯k (Bauxite, CÃ  phÃª)
        INSERT INTO geo_minerals (target_type, target_id, mineral_id) VALUES
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'b1111111-1111-1111-1111-111111111111'),
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'b2222222-2222-2222-2222-222222222222');

        -- Sinh há»c cá»§a Äáº¯k Láº¯k (Voi Báº£n ÄÃ´n) vÃ  Viá»‡t Nam (Hoa Sen)
        INSERT INTO geo_species (target_type, target_id, species_id) VALUES
            ('PROVINCE', 'e3333333-3333-3333-3333-333333333333', 'f1111111-1111-1111-1111-111111111111'),
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 'f2222222-2222-2222-2222-222222222222');

        -- Dá»¯ liá»‡u thá»‘ng kÃª máº«u cá»§a Viá»‡t Nam nÄƒm 2023
        INSERT INTO geo_statistics (target_type, target_id, year, population, gdp, forest_area) VALUES
            ('COUNTRY', 'd1111111-1111-1111-1111-111111111111', 2023, 100300000, 430.0, 14.8);

    END IF;

END $$;


```


## "backend-service\src\main\resources\db\migration\V8__enable_postgis.sql"

```sql

-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;

-- Add a geometry column for the province boundaries (WGS84)
ALTER TABLE provinces ADD COLUMN boundary geometry(MultiPolygon, 4326);

-- Create a spatial index to make map queries lightning fast
CREATE INDEX idx_provinces_boundary ON provinces USING GIST (boundary);


```


## "backend-service\src\main\resources\application.yml"

```yml

# â”€â”€ Cáº¥u hÃ¬nh chung â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
spring:
  application:
    name: pawspath-backend

  datasource:
    url: jdbc:postgresql://${DB_HOST:postgres}:${DB_PORT:5432}/${POSTGRES_DB:pawspath_db}
    username: ${POSTGRES_USER:postgres}
    password: ${POSTGRES_PASSWORD:123}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 10
      minimum-idle: 2
      connection-timeout: 30000

  jpa:
    open-in-view: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQLDialect
        format_sql: true

  flyway:
    enabled: true
    locations: classpath:db/migration
    baseline-on-migrate: true

server:
  port: 8080

# â”€â”€ JWT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
jwt:
  secret: ${JWT_SECRET:pawspath-default-secret-key-must-change-in-production-256bits}
  expiration-ms: ${JWT_EXPIRATION_MS:86400000}       # 24 giá»
  refresh-expiration-ms: ${JWT_REFRESH_MS:604800000} # 7 ngÃ y

# â”€â”€ Actuator (healthcheck cho Docker) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
management:
  endpoints:
    web:
      exposure:
        include: health,info
  endpoint:
    health:
      show-details: when-authorized

# â”€â”€ AI Module URL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
ai:
  module:
    url: ${AI_MODULE_URL:}   # Äá»ƒ trá»‘ng = táº¯t tÃ­nh nÄƒng AI

# â”€â”€ Swagger â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
springdoc:
  api-docs:
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
    enabled: true
    tags-sorter: alpha
    operations-sorter: alpha
  packages-to-scan: com.pawspath.features
  paths-to-match: /api/**

---
# â”€â”€ Profile: dev â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
spring:
  config:
    activate:
      on-profile: dev
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: true

logging:
  level:
    com.pawspath: DEBUG
    org.hibernate.SQL: DEBUG

---
# â”€â”€ Profile: prod â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
spring:
  config:
    activate:
      on-profile: prod
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false

springdoc:
  swagger-ui:
    enabled: false   # Táº¯t Swagger á»Ÿ production
  api-docs:
    enabled: false

logging:
  level:
    com.pawspath: INFO


```


## "backend-service\src\test\java\com\pawspath\BackendServiceApplicationTests.java"

```java

package com.pawspath;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class BackendServiceApplicationTests {

	@Test
	void contextLoads() {
	}

}


```


## "backend-service\Dockerfile"

```dockerfile

# â”€â”€â”€ Stage 1: Build JAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
FROM maven:3.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

# Copy pom.xml vÃ  download dependencies trÆ°á»›c
# Táº­n dá»¥ng Docker layer cache â€” chá»‰ re-download khi pom.xml thay Ä‘á»•i
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code vÃ  build
COPY src ./src
RUN mvn package -DskipTests -B
# Output: /app/target/*.jar

# â”€â”€â”€ Stage 2: Runtime image nhá» gá»n â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
FROM eclipse-temurin:21-jre-alpine AS runner
WORKDIR /app

# Táº¡o user non-root Ä‘á»ƒ tÄƒng báº£o máº­t (khÃ´ng cháº¡y app báº±ng root)
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy JAR tá»« stage builder
COPY --from=builder /app/target/*.jar app.jar

# Äá»•i owner file sang appuser
RUN chown appuser:appgroup app.jar
USER appuser

EXPOSE 8080

# JVM options: tá»‘i Æ°u cho container
# -XX:+UseContainerSupport â€” tá»± nháº­n RAM limit tá»« Docker
# -XX:MaxRAMPercentage=75.0 â€” dÃ¹ng tá»‘i Ä‘a 75% RAM Ä‘Æ°á»£c cáº¥p
ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]

```


## "backend-service\pom.xml"

```xml

<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.0</version>
        <relativePath/>
    </parent>

    <groupId>com.pawspath</groupId>
    <artifactId>backend-service</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>backend-service</name>
    <description>Paws-Path Backend Service</description>

    <properties>
        <java.version>21</java.version>
        <jjwt.version>0.12.6</jjwt.version>
        <springdoc.version>2.5.0</springdoc.version>
        <mapstruct.version>1.5.5.Final</mapstruct.version>
        <lombok.version>1.18.32</lombok.version>
    </properties>

    <dependencies>
        <!-- â”€â”€ Web â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- â”€â”€ Security â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>

        <!-- â”€â”€ JWT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-api</artifactId>
            <version>${jjwt.version}</version>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-impl</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>io.jsonwebtoken</groupId>
            <artifactId>jjwt-jackson</artifactId>
            <version>${jjwt.version}</version>
            <scope>runtime</scope>
        </dependency>

        <!-- â”€â”€ Database â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>

        <!-- â”€â”€ Flyway â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-core</artifactId>
        </dependency>
        <dependency>
            <groupId>org.flywaydb</groupId>
            <artifactId>flyway-database-postgresql</artifactId>
        </dependency>

        <!-- â”€â”€ Validation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>

        <!-- â”€â”€ Swagger / OpenAPI â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
            <version>${springdoc.version}</version>
        </dependency>

        <!-- â”€â”€ Actuator (healthcheck cho Docker) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>

        <!-- â”€â”€ Lombok â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <version>${lombok.version}</version>
            <optional>true</optional>
        </dependency>

        <!-- â”€â”€ MapStruct (Entity â†” DTO) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.mapstruct</groupId>
            <artifactId>mapstruct</artifactId>
            <version>${mapstruct.version}</version>
        </dependency>

        <!-- â”€â”€ Test â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.security</groupId>
            <artifactId>spring-security-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
                <configuration>
                    <excludes>
                        <exclude>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                        </exclude>
                    </excludes>
                </configuration>
            </plugin>
            <!-- MapStruct + Lombok cáº§n cháº¡y Ä‘Ãºng thá»© tá»± -->
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <configuration>
                    <annotationProcessorPaths>
                        <path>
                            <groupId>org.projectlombok</groupId>
                            <artifactId>lombok</artifactId>
                            <version>${lombok.version}</version>
                        </path>
                        <path>
                            <groupId>org.mapstruct</groupId>
                            <artifactId>mapstruct-processor</artifactId>
                            <version>${mapstruct.version}</version>
                        </path>
                    </annotationProcessorPaths>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>


```


## "backend-service\PROJECT_DESCRIPTION.md"

```md

# Paws-Path Backend Service â€” Project Description

This document is the official, single-file description of the current state of the `backend-service` project located at the repository root. It summarizes architecture, key components, database schema, endpoints, security flow, configuration and run/build instructions based on the current source tree.

---

## 1. Project at-a-glance

- Name: backend-service
- Purpose: Authentication backend for the Paws-Path application (register, login, refresh tokens, user management foundations).
- Framework: Spring Boot 3.3.0 (parent)
- Java: 21
- Main packages: `com.pawspath.common` (shared config, security, DTOs, exceptions) and `com.pawspath.features.auth` (authentication feature).

Key dependencies (from `pom.xml`):
- spring-boot-starter-web
- spring-boot-starter-security
- spring-boot-starter-data-jpa
- io.jsonwebtoken (jjwt) 0.12.6 (jjwt-api, jjwt-impl, jjwt-jackson)
- postgresql (runtime)
- flyway-core, flyway-database-postgresql
- spring-boot-starter-validation
- springdoc-openapi-starter-webmvc-ui (OpenAPI / Swagger)
- lombok (optional)
- mapstruct (annotation processor declared)

---

## 2. Repository layout (important files)

- `src/main/java/com/pawspath/BackendServiceApplication.java` â€” Spring Boot entrypoint.
- `src/main/resources/application.yml` â€” application configuration (datasource, JPA, Flyway, JWT, springdoc, profiles).
- `src/main/resources/db/migration/V1__init_schema.sql` â€” Flyway migration that creates DB extensions and `users` table.
- `src/main/java/com/pawspath/common/config/` â€” `JpaConfig`, `SecurityConfig`, `OpenApiConfig`.
- `src/main/java/com/pawspath/common/security/` â€” `JwtUtil`, `JwtAuthFilter`, `UserDetailsServiceImpl`.
- `src/main/java/com/pawspath/common/dto/` â€” `ApiResponse`, `PageResponse`.
- `src/main/java/com/pawspath/common/exception/` â€” `AppException`, `GlobalExceptionHandler`.
- `src/main/java/com/pawspath/features/auth/` â€” `UserEntity`, `UserRepository`, `AuthController`, `AuthService`, DTOs (`RegisterRequest`, `LoginRequest`, `RefreshTokenRequest`, `AuthResponse`), `AuthMapper`.
- `pom.xml` â€” project descriptor and build config.
- `Dockerfile` â€” containerization (present in repo root).

---

## 3. Database schema (migration)

The Flyway migration `V1__init_schema.sql` performs the following high-level actions:

- Installs useful extensions:
  - `uuid-ossp` (UUID generation)
  - `pg_trgm` (trigram index support)

- Creates `users` table:

```sql
CREATE TABLE IF NOT EXISTS users (
  id UUID NOT NULL DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER',
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT pk_users PRIMARY KEY (id),
  CONSTRAINT uq_users_email UNIQUE (email)
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
```

Comments exist describing the table and `role` column (USER | ADMIN).

---

## 4. Domain model â€” Entities

1) `BaseEntity` (`com.pawspath.common.entity.BaseEntity`)
- Abstract mapped superclass used by entities.
- Fields:
  - `UUID id` (generated with `GenerationType.UUID`)
  - `LocalDateTime createdAt` â€” annotated `@CreatedDate`
  - `LocalDateTime updatedAt` â€” annotated `@LastModifiedDate`

2) `UserEntity` (`com.pawspath.features.auth.UserEntity`)
- Mapped to `users` table.
- Fields (high level):
  - `UUID id` (from BaseEntity)
  - `String email` (unique, not null)
  - `String fullName` (not null)
  - `String password` (not null, stored hashed)
  - `Role role` (ENUM: USER | ADMIN), stored as string
  - `boolean enabled` (default true)
  - auditing fields `createdAt`, `updatedAt`
- Implements `UserDetails` â€” `getUsername()` returns email; `getAuthorities()` returns `ROLE_<role>`.

---

## 5. Persistence â€” Repositories

- `UserRepository extends JpaRepository<UserEntity, UUID>`
  - `Optional<UserEntity> findByEmail(String email)`
  - `boolean existsByEmail(String email)`

These are Spring Data JPA interfaces; no custom implementation required.

---

## 6. DTOs and mappers

- `RegisterRequest` â€” `fullName`, `email`, `password` with validation annotations.
- `LoginRequest` â€” `email`, `password`.
- `RefreshTokenRequest` â€” `refreshToken`.
- `AuthResponse` â€” `accessToken`, `refreshToken`, nested `UserInfo` (id, email, fullName, role).
- `ApiResponse<T>` â€” wrapper for all API responses with `success`, `message`, `data`, `error`, `timestamp` and static helpers.
- `PageResponse<T>` â€” helper for paginated responses.
- `AuthMapper` â€” maps `UserEntity` + tokens to `AuthResponse` (implemented as a Spring component â€” manual mapping, not generated MapStruct code).

---

## 7. API â€” Controllers and endpoints

Primary surface: `AuthController` mapped under `/api/auth`.

Endpoints (high level):

- POST `/api/auth/register`
  - Request: `RegisterRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: validates input, ensures email is unique, hashes password, persists user and returns tokens.

- POST `/api/auth/login`
  - Request: `LoginRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: authenticates with `AuthenticationManager`, issues access + refresh tokens.

- POST `/api/auth/refresh`
  - Request: `RefreshTokenRequest`
  - Response: `ApiResponse<AuthResponse>`
  - Behavior: validates refresh token and issues new access (and possibly new refresh) tokens.

- POST `/api/auth/logout`
  - Request: Authorization header with Bearer token
  - Response: `ApiResponse<Void>`
  - Behavior: lightweight logout endpoint (typically client-side token removal; server logs or can be extended for revocation).

OpenAPI/Swagger is configured to expose and document these endpoints; the OpenAPI config adds a `bearerAuth` security scheme to Swagger UI.

---

## 8. Service layer

`AuthService` handles core auth logic. Main method signatures:

- `AuthResponse register(RegisterRequest request)` â€” transactional; checks existence, creates `UserEntity` (password encoded), persists and returns tokens mapped to `AuthResponse`.
- `AuthResponse login(LoginRequest request)` â€” uses `AuthenticationManager` to authenticate then builds token response.
- `AuthResponse refreshToken(RefreshTokenRequest request)` â€” validates refresh token using `JwtUtil` and returns a new `AuthResponse`.

Internals:
- Uses `PasswordEncoder` (BCrypt configured in `SecurityConfig`) to hash passwords.
- Uses `JwtUtil` to generate and validate JWT access and refresh tokens.
- Uses `AuthMapper` to build response DTOs.

---

## 9. Security

Important classes:

- `JwtUtil` â€” builds and validates JWTs using `io.jsonwebtoken` (jjwt 0.12.6).
  - Configured via `application.yml` properties: `jwt.secret`, `jwt.expiration-ms`, `jwt.refresh-expiration-ms`.
  - Notes: implementation builds a `SecretKey` using `Keys.hmacShaKeyFor(...)` and encodes/decodes the configured secret â€” ensure secret is long enough (recommend at least 256-bit key material).

- `JwtAuthFilter` â€” servlet filter that extracts `Authorization: Bearer <token>`, validates token, loads `UserDetails` and sets `SecurityContext`.

- `UserDetailsServiceImpl` â€” loads user by email via `UserRepository` for Spring Security.

- `SecurityConfig` â€” Spring Security configuration:
  - Disables CSRF, enables CORS configuration, sets session management to STATELESS.
  - Configures `DaoAuthenticationProvider` with `UserDetailsServiceImpl` and `BCryptPasswordEncoder`.
  - Registers `JwtAuthFilter` before `UsernamePasswordAuthenticationFilter`.
  - Public paths allowed: `/api/auth/**`, Swagger UI paths, `/v3/api-docs/**`, and actuator health/info.

Token lifetime defaults (from `application.yml`):
- access token: 24 hours (86400000 ms)
- refresh token: 7 days (604800000 ms)

Security flow:
1. Client registers or logs in â†’ server authenticates (or creates) user.
2. Server issues access token (shorter) and refresh token (longer).
3. Client sends `Authorization: Bearer <access-token>` for protected endpoints.
4. `JwtAuthFilter` validates token and populates `SecurityContext`.
5. When access token expires, client calls `/api/auth/refresh` with refresh token to obtain new access token.

---

## 10. Global error handling

- `GlobalExceptionHandler` centralizes error responses.
  - Handles `MethodArgumentNotValidException` (validation errors) and returns `ApiResponse.fail(...)` with field-specific messages.
  - Handles `AppException` (custom) and maps to provided HTTP status.
  - Handles `BadCredentialsException`, `AccessDeniedException`, and generic exceptions.

`AppException` provides static factory methods for common HTTP statuses: `notFound`, `badRequest`, `unauthorized`, `forbidden`, `conflict`.

---

## 11. Configuration details (application.yml highlights)

Key config areas present in `application.yml`:
- Datasource: `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`, `driver-class-name`.
- JPA: `spring.jpa.*` (open-in-view disabled), Hibernate DDL handling left to Flyway migration.
- Flyway: migrations located at `classpath:db/migration`, `baseline-on-migrate: true`.
- JWT: `jwt.secret`, `jwt.expiration-ms`, `jwt.refresh-expiration-ms` (environment variables supported).
- Springdoc: packages to scan and UI settings; Swagger UI enabled outside `prod` profile.
- Actuator: health endpoints exposed for Docker healthchecks.

Important environment variables commonly used to run the app (documented in `application.yml` using placeholders):
- `DB_HOST`, `DB_PORT`, `POSTGRES_DB`, `DB_USERNAME`, `DB_PASSWORD` â€” for Postgres connection
- `JWT_SECRET` â€” secret used for signing tokens (must be kept secure)
- `JWT_EXPIRATION_MS`, `JWT_REFRESH_MS` â€” override token lifetimes

---

## 12. Build, run and testing

Build using the included Maven wrapper:

For development (from project root):

```
./mvnw -DskipTests clean package
```

Run tests:

```
./mvnw test
```

Run locally (assuming env vars set for DB):

```
./mvnw spring-boot:run
```

There is a `Dockerfile` in the repository root â€” the service can be containerized; ensure the runtime Postgres DB and environment variables are provided to the container.

---

## 13. OpenAPI / Swagger

- `OpenApiConfig` registers a `bearerAuth` security scheme so the Swagger UI can accept a JWT token.
- Swagger is configured to scan `com.pawspath.features` and expose `/api/**` paths.

---

## 14. Notes, caveats and suggested improvements

- Jwt secret handling: `JwtUtil` builds a SecretKey by encoding and decoding the configured secret. Verify the final byte length; for HMAC SHA algorithms 256-bit minimum recommended. Consider using a strong, base64-encoded key in env var `JWT_SECRET` or use KeyStore/remote secret manager for production.
- MapStruct is declared in `pom.xml` but mapping in `AuthMapper` is manual. If MapStruct is intended, consider annotating and generating mappers for consistency.
- `lombok` is optional in `pom.xml` â€” ensure IDE has Lombok enabled or compile-time annotation processing is active.
- Token revocation: current logout endpoint is lightweight. Add token blacklist or store refresh tokens (with revocation capability) if you need server-side logout/revocation.
- Add integration tests for auth flow (register â†’ login â†’ access protected endpoint â†’ refresh) and tests for JwtAuthFilter behavior.

---

## 15. How to extend (quick guide)

1. Add a new feature package under `com.pawspath.features.<feature>`.
2. Create JPA entities extending `BaseEntity` and add migrations in `src/main/resources/db/migration`.
3. Add repository interfaces extending `JpaRepository`.
4. Add service classes for business logic and controllers under `/api` routes.
5. Secure endpoints by roles; use `@PreAuthorize` or method-level security (enable if needed).

---

If you need, I can also produce:
- a smaller README.md tuned for developers and operators,
- example `.env` file and Docker Compose to run Postgres + this service locally,
- integration test scaffolding for the auth flows.

---

## 16. User Management (merged design summary)

This project currently implements core authentication (register/login/refresh) under `/api/auth`.
The team has a comprehensive user-management design (consolidated as `user-management-official.md`) that should be applied to extend this service.
Below is a concise, actionable summary of the design and recommended changes to the codebase and DB to implement user-management features.

16.1 Core principles
- Students have minimal personal data: only `full_name` and `birth_year`. Students never have emails or phone numbers in the primary `users` table.
- Guardians, Teachers, School Admins and Admins have emails (unique) and must register with email + password.
- Guardians may create and manage up to 2 Students; each Student has a single managing party (`managed_by`).

16.2 Roles (values stored in `roles` or `users.role`)
- ADMIN â€” full system access (MFA required)
- SCHOOL_ADMIN â€” manages a school (MFA required)
- TEACHER â€” manages class workspace
- GUARDIAN â€” manages student(s) (MFA required)
- STUDENT â€” limited account, username-based login, no email

16.3 Identity & profile model (recommended DB tables)
- `users` (core identity)
  - id UUID PK, email (nullable for STUDENT), username (nullable for non-students), password_hash, role_id (FK to roles), is_active, must_change_password, mfa_enabled, managed_by_type, managed_by_id, consent_given_by, consent_given_at, created_at
- `student_profiles` (student-only profile)
  - user_id PK FKâ†’users(id), full_name, birth_year, age_bracket, avatar_code, updated_at
- `user_profiles` (parent/teacher/admin profiles)
  - user_id PK FKâ†’users(id), full_name, phone_number, relationship_type, updated_at
- `parent_student_links`
  - id, parent_id FKâ†’users(id), student_id FKâ†’users(id), verification_code, status, created_at

16.4 Recommended API endpoints (surface)
- Auth (existing):
  - POST `/api/auth/register` â€” register GUARDIAN / SCHOOL_ADMIN / TEACHER / ADMIN (email flow)
  - POST `/api/auth/login` â€” login with email/password (or username/password for STUDENT)
  - POST `/api/auth/refresh` â€” refresh tokens
  - POST `/api/auth/logout` â€” lightweight logout
- User management (new):
  - POST `/api/users/parents` â€” parent self-registration (email, password, full_name, relationship_type)
  - POST `/api/users/students` â€” create a student (GUARDIAN or SCHOOL_ADMIN) (full_name, birth_year, managed_by_type/id) â†’ returns generated username + temporary password
  - POST `/api/users/link-parent` â€” parent links to a school-created student using username + verification_code
  - GET `/api/users` â€” (ADMIN) list users (paged)
  - GET `/api/users/{id}` â€” get user by id (secured)
  - PUT `/api/users/{id}` â€” update profile (roles and authorization enforced)
  - POST `/api/users/{id}/reset-password` â€” ADMIN / Guardian / School Admin reset student password

16.5 Security & MFA rules
- MFA is mandatory for ADMIN, SCHOOL_ADMIN and GUARDIAN before activation (enforced in business logic). TEACHER recommended.
- Students do not use MFA; classroom PIN/QR flows are supported for shared devices.

16.6 Migrations
Add Flyway migrations under `src/main/resources/db/migration` to create `roles`, `student_profiles`, `user_profiles`, and `parent_student_links` tables following the data model described above. Keep `V1__init_schema.sql` and add `V2__add_profile_and_link.sql`.

16.7 Implementation notes & integration
- Reuse `PasswordEncoder`, `JwtUtil`, `JwtAuthFilter`, and `UserRepository` patterns found in `com.pawspath.features.auth` and `com.pawspath.common.security`.
- Add new services under `com.pawspath.features.user`:
  - `UserService` â€” business logic for user creation, student creation, parent linking, password resets.
  - `StudentProfileRepository`, `UserProfileRepository`, `GuardianStudentLinkRepository` â€” Spring Data JPA interfaces.
- Add controllers under `com.pawspath.features.user` and annotate with OpenAPI tags.
- Secure endpoints with role-based checks using `@PreAuthorize` and/or route rules in `SecurityConfig`.

16.8 Testability and QA
- Add integration tests for the full flows:
  - Guardian registration â†’ create Student â†’ Guardian resets Student password â†’ Student first login (must change password)
  - School bulk-create students â†’ Guardian linking via verification code
  - Classroom PIN/QR session creation and student login via PIN

---

End of file.



```


## "docs\Architecture.md"

```md

# Kiáº¿n trÃºc há»‡ thá»‘ng (System Architecture)

## Tá»•ng quan

Há»‡ thá»‘ng gá»“m 4 thÃ nh pháº§n chÃ­nh Ä‘Æ°á»£c container hÃ³a báº±ng Docker, giao tiáº¿p qua máº¡ng ná»™i bá»™ `app-network`.

```
Browser (Client)
     â”‚
     â”‚  HTTPS / HTTP
     â–¼
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  frontend-app   â”‚  React + TypeScript  (port 3000 â†’ nginx :80)
â””â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”˜
         â”‚  Axios / REST API
         â–¼
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚  backend-service    â”‚  Spring Boot (port 8080)
â”‚                     â”‚â”€â”€â”€â”€â”€â”€â”€â”€ JPA/JDBC â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¶ PostgreSQL (port 5432)
â”‚                     â”‚â”€â”€â”€â”€â”€â”€â”€â”€ HTTP REST â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â–¶ ai-module  (port 8000)
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
         â”‚                         â”‚
         â–¼                         â–¼
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”     â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚   PostgreSQL    â”‚     â”‚    ai-module      â”‚
â”‚   (port 5432)   â”‚     â”‚  FastAPI + Model  â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜     â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

## Vai trÃ² tá»«ng service

| Service | CÃ´ng nghá»‡ | Cá»•ng | Vai trÃ² |
|---|---|---|---|
| `frontend-app` | React + TypeScript + Nginx | 3000 | Giao diá»‡n ngÆ°á»i dÃ¹ng |
| `backend-service` | Spring Boot (Java 21) | 8080 | API trung tÃ¢m, business logic |
| `ai-module` | FastAPI (Python 3.11) | 8000 | Inference model AI |
| `postgres` | PostgreSQL 16 | 5432 | LÆ°u trá»¯ dá»¯ liá»‡u |

## NguyÃªn táº¯c thiáº¿t káº¿
- Thiáº¿t káº¿ theo kiáº¿n trÃºc Feature.
- **Frontend** chá»‰ giao tiáº¿p vá»›i **Backend** (khÃ´ng gá»i tháº³ng AI module hay DB).
- **Backend** lÃ  trung tÃ¢m xá»­ lÃ½ â€” nháº­n request, query DB, gá»i AI khi cáº§n, tráº£ káº¿t quáº£.
- **AI module** lÃ  service thuáº§n inference â€” nháº­n input, tráº£ prediction, khÃ´ng káº¿t ná»‘i DB.
- Má»—i service cÃ³ `Dockerfile` riÃªng, build multi-stage Ä‘á»ƒ tá»‘i Æ°u image size.
- **LÆ°u Ã½:** Setup chÆ°a cÃ³ db vÃ  backend nÃªn táº¡m thá»i cháº¡y local, chÆ°a thá»±c hiá»‡n cháº¡y docker.
## Cáº¥u trÃºc thÆ° má»¥c

```
my-project/
â”œâ”€â”€ .github/workflows/         # CI/CD pipelines
â”œâ”€â”€ frontend-app/              # React TypeScript
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ pages/
â”‚   â”‚   â”œâ”€â”€ services/          # Axios API calls
â”‚   â”‚   â”œâ”€â”€ hooks/
â”‚   â”‚   â”œâ”€â”€ types/
â”‚   â”‚   â””â”€â”€ utils/
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â”œâ”€â”€ nginx.conf
â”‚   â””â”€â”€ .env.example
â”œâ”€â”€ backend-service/           # Spring Boot
â”‚   â”œâ”€â”€ src/main/java/.../
â”‚   â”‚   â”œâ”€â”€ controller/
â”‚   â”‚   â”œâ”€â”€ service/
â”‚   â”‚   â”œâ”€â”€ repository/
â”‚   â”‚   â”œâ”€â”€ model/
â”‚   â”‚   â”œâ”€â”€ dto/
â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â””â”€â”€ exception/
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â””â”€â”€ .env.example
â”œâ”€â”€ ai-module/                 # FastAPI + AI Model
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ app.py
â”‚   â”‚   â”œâ”€â”€ train.py
â”‚   â”‚   â”œâ”€â”€ evaluate.py
â”‚   â”‚   â””â”€â”€ predict.py
â”‚   â”œâ”€â”€ models/                # .gitignore â€” dÃ¹ng Git LFS hoáº·c S3
â”‚   â”œâ”€â”€ Dockerfile
â”‚   â””â”€â”€ .env.example
â”œâ”€â”€ docker/
â”‚   â”œâ”€â”€ docker-compose.yml     # Dev stack
â”‚   â”œâ”€â”€ docker-compose.prod.yml
â”‚   â””â”€â”€ postgres/init.sql
â””â”€â”€ docs/
    â”œâ”€â”€ architecture.md        # File nÃ y
    â”œâ”€â”€ swagger.md             # HÆ°á»›ng dáº«n Swagger/OpenAPI
    â””â”€â”€ docker-guide.md        # HÆ°á»›ng dáº«n Docker & Ä‘á»“ng bá»™ dá»¯ liá»‡u
```

```


## "docs\business-design.md"

```md

# Paws-Path â€” Business Design Document
> PhiÃªn báº£n: 2.2 | Cáº­p nháº­t láº§n cuá»‘i: 2026

---

## 1. Tá»•ng quan sáº£n pháº©m

Paws-Path lÃ  ná»n táº£ng EdTech SaaS há»— trá»£ theo dÃµi tiáº¿n trÃ¬nh há»c táº­p cá»§a há»c sinh. Há»‡ thá»‘ng phá»¥c vá»¥ 3 nhÃ³m ngÆ°á»i dÃ¹ng chÃ­nh trong 2 mÃ´ hÃ¬nh sá»­ dá»¥ng khÃ¡c nhau.

### Hai mÃ´ hÃ¬nh sá»­ dá»¥ng

```
PERSONAL / FAMILY                    SCHOOL PACK
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€                    â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CÃ¡ nhÃ¢n, gia Ä‘Ã¬nh                    TrÆ°á»ng há»c, tá»• chá»©c

Student tá»± Ä‘Äƒng kÃ½                   TrÆ°á»ng táº¡o / má»i Student
Parent link vÃ o theo dÃµi             TrÆ°á»ng quáº£n lÃ½ theo lá»›p, nÄƒm há»c
Thanh toÃ¡n theo gia Ä‘Ã¬nh             Thanh toÃ¡n theo quy mÃ´ trÆ°á»ng
```

### NguyÃªn táº¯c cá»‘t lÃµi

- Má»™t Student cÃ³ thá»ƒ vá»«a thuá»™c School vá»«a cÃ³ Parent theo dÃµi â€” **2 quan há»‡ hoÃ n toÃ n Ä‘á»™c láº­p**
- **Parent lÃ  ngÆ°á»i tráº£ tiá»n cho Student** â€” khi Parent háº¿t háº¡n, Student máº¥t tÃ­nh nÄƒng nhÆ°ng khÃ´ng máº¥t tÃ i khoáº£n
- **School khÃ´ng Ä‘Æ°á»£c xÃ¢m pháº¡m tÃ i khoáº£n cÃ¡ nhÃ¢n** â€” chá»‰ cÃ³ quyá»n quáº£n lÃ½ trong pháº¡m vi trÆ°á»ng

---

## 2. Há»‡ thá»‘ng Role

### 4 Role trong há»‡ thá»‘ng

| Role | TÃªn gá»i | MÃ´ táº£ |
|---|---|---|
| `STUDENT` | Há»c sinh | NgÆ°á»i dÃ¹ng chÃ­nh â€” thá»±c hiá»‡n hoáº¡t Ä‘á»™ng há»c táº­p |
| `PARENT` | Phá»¥ huynh | Theo dÃµi tiáº¿n trÃ¬nh con, tráº£ phÃ­ cho con |
| `SCHOOL` | TÃ i khoáº£n trÆ°á»ng | Äáº¡i diá»‡n trÆ°á»ng, quáº£n lÃ½ há»c sinh vÃ  lá»›p há»c |
| `ADMIN` | Quáº£n trá»‹ viÃªn | Quáº£n lÃ½ toÃ n bá»™ há»‡ thá»‘ng |

### NguyÃªn táº¯c phÃ¢n quyá»n

```
STUDENT   â†’ chá»‰ tháº¥y vÃ  lÃ m viá»‡c vá»›i dá»¯ liá»‡u cá»§a mÃ¬nh
PARENT    â†’ chá»‰ tháº¥y dá»¯ liá»‡u cá»§a Student Ä‘Ã£ linked (vÃ  Ä‘Æ°á»£c confirm)
SCHOOL    â†’ chá»‰ tháº¥y Student thuá»™c trÆ°á»ng mÃ¬nh, trong giá»›i háº¡n plan
ADMIN     â†’ toÃ n quyá»n há»‡ thá»‘ng
```

---

## 3. Há»‡ thá»‘ng GÃ³i dá»‹ch vá»¥ (Plans)

### 3.1 Triáº¿t lÃ½ thiáº¿t káº¿

- **Quota vÃ  giÃ¡ tiá»n lÆ°u trong Database** â€” khÃ´ng hard-code trong code
- Admin cÃ³ thá»ƒ thay Ä‘á»•i giÃ¡, háº¡n má»©c mÃ  khÃ´ng cáº§n deploy láº¡i há»‡ thá»‘ng
- Khi Ä‘á»•i giÃ¡: táº¡o plan má»›i, áº©n plan cÅ© â€” ngÆ°á»i dÃ¹ng cÅ© váº«n giá»¯ giÃ¡ cÅ© (**Grandfathering**)

### 3.2 CÃ¡c gÃ³i hiá»‡n táº¡i

#### GÃ³i Personal (dÃ nh cho cÃ¡ nhÃ¢n / gia Ä‘Ã¬nh)

| GÃ³i | GiÃ¡ | Chu ká»³ | Student tá»‘i Ä‘a | Parent tá»‘i Ä‘a | TÃ­nh nÄƒng |
|---|---|---|---|---|---|
| **FREE** | 0Ä‘ | KhÃ´ng háº¿t háº¡n | 1 | 1 | CÆ¡ báº£n |
| **FAMILY** | 99.000Ä‘ | ThÃ¡ng | 5 | 2 | AI Report |

#### GÃ³i School (dÃ nh cho trÆ°á»ng há»c)

| GÃ³i | GiÃ¡ | Chu ká»³ | Student tá»‘i Ä‘a | TÃ­nh nÄƒng |
|---|---|---|---|---|
| **SCHOOL_BASIC** | 499.000Ä‘ | ThÃ¡ng | 100 | AI Report, Export Excel |
| **SCHOOL_PRO** | 999.000Ä‘ | ThÃ¡ng | 500 | Táº¥t cáº£ + Custom Branding, Priority Support, API Access |

### 3.3 Feature Flags

Má»—i plan cÃ³ cÃ¡c cá» tÃ­nh nÄƒng (báº­t/táº¯t):

| Feature | FREE | FAMILY | SCHOOL_BASIC | SCHOOL_PRO |
|---|---|---|---|---|
| AI Report | âŒ | âœ… | âœ… | âœ… |
| Export Excel | âŒ | âŒ | âœ… | âœ… |
| Custom Branding | âŒ | âŒ | âŒ | âœ… |
| Priority Support | âŒ | âŒ | âŒ | âœ… |
| API Access | âŒ | âŒ | âŒ | âœ… |

### 3.4 Grandfathering â€” Giá»¯ giÃ¡ cÅ© cho khÃ¡ch hÃ ng cÅ©

```
ThÃ¡ng 1: User A mua FAMILY giÃ¡ 99.000Ä‘
          â†’ LÆ°u price_at_purchase = 99.000Ä‘

ThÃ¡ng 6: CÃ´ng ty tÄƒng giÃ¡ FAMILY lÃªn 149.000Ä‘
          â†’ Plan cÅ©: áº©n Ä‘i (khÃ´ng cho mua má»›i)
          â†’ Plan má»›i: táº¡o vá»›i giÃ¡ 149.000Ä‘

ThÃ¡ng 7: User A gia háº¡n
          â†’ Váº«n dÃ¹ng plan cÅ© vá»›i giÃ¡ 99.000Ä‘ âœ…

          User B mua má»›i
          â†’ Pháº£i mua plan má»›i giÃ¡ 149.000Ä‘ âœ…
```

---

## 4. Luá»“ng Ä‘Äƒng kÃ½ tÃ i khoáº£n

### 4.1 Student / Parent tá»± Ä‘Äƒng kÃ½

```
1. Äiá»n thÃ´ng tin: email, máº­t kháº©u, há» tÃªn, role
2. Há»‡ thá»‘ng táº¡o tÃ i khoáº£n
3. Táº¡o thÃ´ng tin cÃ¡ nhÃ¢n (profile)
4. Táº¡o gÃ³i FREE máº·c Ä‘á»‹nh (khÃ´ng háº¿t háº¡n)
5. Náº¿u lÃ  STUDENT: táº¡o invite_code Ä‘á»ƒ Parent dÃ¹ng sau
6. ÄÄƒng nháº­p Ä‘Æ°á»£c ngay
```

### 4.2 School Ä‘Äƒng kÃ½

```
1. Äiá»n thÃ´ng tin: email, máº­t kháº©u, tÃªn trÆ°á»ng, liÃªn há»‡
2. Há»‡ thá»‘ng táº¡o tÃ i khoáº£n vá»›i role = SCHOOL
3. Táº¡o thÃ´ng tin trÆ°á»ng (tÃªn, Ä‘á»‹a chá»‰, domain email)
4. Táº¡o gÃ³i SCHOOL_BASIC máº·c Ä‘á»‹nh
5. TrÆ°á»ng báº¯t Ä‘áº§u thÃªm há»c sinh ngay
```

---

## 5. Quan há»‡ Parent â€” Student (Family Flow)

### 5.1 Quy táº¯c

- **1 Student chá»‰ cÃ³ Ä‘Ãºng 1 Parent ACTIVE táº¡i 1 thá»i Ä‘iá»ƒm**
- Muá»‘n Ä‘á»•i Parent: Student pháº£i reject/há»§y link cÅ© trÆ°á»›c
- Parent FREE: tá»‘i Ä‘a 1 con | Parent FAMILY: tá»‘i Ä‘a 5 con
- Link pháº£i Ä‘Æ°á»£c Student Ä‘á»“ng Ã½ â€” Parent khÃ´ng thá»ƒ tá»± Ã½ link

### 5.2 Luá»“ng link Parent â€” Student

```
BÆ°á»›c 1 â”€â”€ Parent khá»Ÿi táº¡o
  Parent nháº­p invite_code cá»§a Student (hoáº·c email Student)
  Há»‡ thá»‘ng kiá»ƒm tra:
    âœ“ Student tá»“n táº¡i khÃ´ng?
    âœ“ Student Ä‘Ã£ cÃ³ Parent ACTIVE chÆ°a?
    âœ“ Parent cÃ²n trong quota (max_linked_parents) khÃ´ng?
  â†’ Táº¡o yÃªu cáº§u link (tráº¡ng thÃ¡i: PENDING)

BÆ°á»›c 2 â”€â”€ Student xÃ¡c nháº­n
  Student nháº­n thÃ´ng bÃ¡o:
  "Phá»¥ huynh [tÃªn] muá»‘n theo dÃµi tiáº¿n trÃ¬nh cá»§a báº¡n"
  Student chá»n:
    âœ… Äá»“ng Ã½ â†’ link chuyá»ƒn ACTIVE â†’ Parent xem Ä‘Æ°á»£c ngay
    âŒ Tá»« chá»‘i â†’ link chuyá»ƒn REJECTED â†’ Parent khÃ´ng theo dÃµi Ä‘Æ°á»£c

BÆ°á»›c 3 â”€â”€ Sau khi ACTIVE
  Parent xem Ä‘Æ°á»£c toÃ n bá»™ tiáº¿n trÃ¬nh há»c táº­p cá»§a Student
  Student váº«n kiá»ƒm soÃ¡t hoÃ n toÃ n tÃ i khoáº£n cá»§a mÃ¬nh
```

### 5.3 Luá»“ng há»§y link

```
Parent há»§y:
  â†’ Link xÃ³a / INACTIVE
  â†’ Student khÃ´ng cÃ²n trong danh sÃ¡ch cá»§a Parent

Student há»§y:
  â†’ Link xÃ³a / INACTIVE
  â†’ Parent khÃ´ng cÃ²n xem Ä‘Æ°á»£c tiáº¿n trÃ¬nh
  â†’ Student cÃ³ thá»ƒ link vá»›i Parent khÃ¡c

Khi Parent háº¿t háº¡n gÃ³i:
  â†’ Link váº«n giá»¯ nguyÃªn (khÃ´ng xÃ³a lá»‹ch sá»­)
  â†’ Student vá» FREE (máº¥t tÃ­nh nÄƒng tráº£ phÃ­)
  â†’ Khi Parent gia háº¡n â†’ Student tá»± Ä‘á»™ng cÃ³ tÃ­nh nÄƒng trá»Ÿ láº¡i
```

---

## 6. Quan há»‡ School â€” Student (School Flow)

### 6.1 Quy táº¯c

- **1 Student chá»‰ ACTIVE á»Ÿ 1 trÆ°á»ng táº¡i 1 thá»i Ä‘iá»ƒm** (trong cÃ¹ng nÄƒm há»c)
- School chá»‰ quáº£n lÃ½ Student trong pháº¡m vi quota cá»§a gÃ³i
- Quyá»n cá»§a School phá»¥ thuá»™c vÃ o **nguá»“n gá»‘c tÃ i khoáº£n Student** (`account_origin`)

### 6.2 Hai loáº¡i Student trong trÆ°á»ng

| | SELF_REGISTERED | SCHOOL_CREATED |
|---|---|---|
| **NghÄ©a lÃ ** | Student tá»± Ä‘Äƒng kÃ½ trÆ°á»›c, trÆ°á»ng invite vÃ o | TrÆ°á»ng táº¡o há»™ tÃ i khoáº£n |
| **Email** | Email cÃ¡ nhÃ¢n | Email do trÆ°á»ng cáº¥p |
| **Quyá»n School** | Xem tiáº¿n trÃ¬nh, quáº£n lÃ½ lá»›p | ToÃ n quyá»n ká»ƒ cáº£ Ä‘á»•i máº­t kháº©u |
| **Khi School háº¿t háº¡n** | Chá»‰ INACTIVE trong trÆ°á»ng, account váº«n sá»‘ng | Bá»‹ khÃ³a login hoÃ n toÃ n |
| **TÃ i khoáº£n thuá»™c vá»** | CÃ¡ nhÃ¢n Student | NhÃ  trÆ°á»ng |

### 6.3 Luá»“ng thÃªm Student vÃ o trÆ°á»ng

```
TrÆ°á»ng nháº­p thÃ´ng tin Student (email, mÃ£ HS, lá»›p, khá»‘i, nÄƒm há»c)
                â”‚
                â–¼
      Email Ä‘Ã£ tá»“n táº¡i trong há»‡ thá»‘ng?
                â”‚
        â”Œâ”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”
       CÃ“              KHÃ”NG
        â”‚                â”‚
        â–¼                â–¼
  SELF_REGISTERED    SCHOOL_CREATED
  â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€    â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  Táº¡o yÃªu cáº§u       Táº¡o tÃ i khoáº£n
  PENDING            má»›i vá»›i email
        â”‚            trÆ°á»ng cáº¥p
        â–¼            â†’ ACTIVE ngay
  Student nháº­n
  thÃ´ng bÃ¡o:
  "TrÆ°á»ng [X] má»i
  báº¡n vÃ o lá»›p [Y]"
        â”‚
   â”Œâ”€â”€â”€â”€â”´â”€â”€â”€â”€â”
  Äá»’NG Ã  Tá»ª CHá»I
   â”‚           â”‚
   â–¼           â–¼
 ACTIVE    REJECTED
```

### 6.4 Luá»“ng chuyá»ƒn trÆ°á»ng

```
BÆ°á»›c 1: TrÆ°á»ng cÅ© set Student INACTIVE
  â†’ Lá»‹ch sá»­ há»c táº­p táº¡i trÆ°á»ng cÅ© váº«n Ä‘Æ°á»£c giá»¯ nguyÃªn
  â†’ Student váº«n login bÃ¬nh thÆ°á»ng (náº¿u SELF_REGISTERED)

BÆ°á»›c 2: TrÆ°á»ng má»›i thÃªm Student
  Náº¿u SELF_REGISTERED:
    â†’ TÃ¬m tháº¥y email â†’ Invite & Merge (flow bÃ¬nh thÆ°á»ng)
    â†’ Student confirm â†’ ACTIVE á»Ÿ trÆ°á»ng má»›i

  Náº¿u SCHOOL_CREATED:
    â†’ TÃ i khoáº£n cÅ© bá»‹ disabled (do trÆ°á»ng cÅ© háº¿t háº¡n hoáº·c xÃ³a)
    â†’ TrÆ°á»ng má»›i táº¡o tÃ i khoáº£n má»›i hoÃ n toÃ n
    â†’ Email trÆ°á»ng má»›i, máº­t kháº©u má»›i
    â†’ TÃ i khoáº£n trÆ°á»ng cÅ© váº«n giá»¯ nguyÃªn (disabled, INACTIVE)
      Ä‘á»ƒ báº£o toÃ n lá»‹ch sá»­
```

### 6.5 Khi School háº¿t háº¡n gÃ³i

```
Student SCHOOL_CREATED:
  â†’ Bá»‹ khÃ³a login (tÃ i khoáº£n do trÆ°á»ng sá»Ÿ há»¯u)
  â†’ Khi trÆ°á»ng gia háº¡n â†’ má»Ÿ khÃ³a tá»± Ä‘á»™ng

Student SELF_REGISTERED:
  â†’ INACTIVE trong trÆ°á»ng (khÃ´ng cÃ²n thuá»™c trÆ°á»ng)
  â†’ TÃ i khoáº£n cÃ¡ nhÃ¢n váº«n hoáº¡t Ä‘á»™ng bÃ¬nh thÆ°á»ng
  â†’ Khi trÆ°á»ng gia háº¡n â†’ ACTIVE trá»Ÿ láº¡i
  â†’ Lá»‹ch sá»­ há»c táº­p trong trÆ°á»ng váº«n cÃ²n nguyÃªn
```

---

## 7. Há»‡ thá»‘ng Subscription

### 7.1 VÃ²ng Ä‘á»i má»™t Subscription

```
ÄÄƒng kÃ½ má»›i
    â”‚
    â–¼
  ACTIVE â†â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ Gia háº¡n thÃ nh cÃ´ng
    â”‚                              â–²
    â”‚ Há»§y (cancelled_at ghi nháº­n) â”‚
    â”‚ â†’ váº«n ACTIVE Ä‘áº¿n háº¿t ká»³     â”‚
    â”‚                         Auto-renew
    â–¼                         (náº¿u báº­t)
  Äáº¿n expired_at
    â”‚
    â”œâ”€â”€ auto_renew = TRUE  â†’ Thá»­ charge tiá»n
    â”‚                         SUCCESS â†’ ACTIVE tiáº¿p
    â”‚                         FAILED  â†’ Retry 3 láº§n
    â”‚                                   â†’ EXPIRED
    â”‚
    â””â”€â”€ auto_renew = FALSE â†’ EXPIRED
              â”‚
              â–¼
          Downgrade vá» FREE
```

### 7.2 ChÃ­nh sÃ¡ch há»§y gÃ³i

```
NguyÃªn táº¯c: DÃ¹ng Ä‘áº¿n háº¿t ká»³, khÃ´ng hoÃ n tiá»n

User báº¥m "Há»§y gÃ³i":
  â†’ Ghi nháº­n thá»i Ä‘iá»ƒm há»§y
  â†’ Táº¯t auto-renew
  â†’ Váº«n dÃ¹ng Ä‘Æ°á»£c táº¥t cáº£ tÃ­nh nÄƒng Ä‘áº¿n háº¿t ká»³
  â†’ Háº¿t ká»³ â†’ tá»± Ä‘á»™ng vá» FREE
  â†’ KhÃ´ng hoÃ n láº¡i tiá»n nhá»¯ng ngÃ y cÃ²n láº¡i
```

### 7.3 Auto-renew

```
Máº·c Ä‘á»‹nh: Báº¬T khi mua gÃ³i
User cÃ³ thá»ƒ: Táº¯t báº¥t ká»³ lÃºc nÃ o

Khi auto-renew Báº¬T vÃ  sáº¯p háº¿t háº¡n:
  â†’ Há»‡ thá»‘ng tá»± charge tiá»n
  â†’ ThÃ nh cÃ´ng â†’ gia háº¡n thÃªm 1 ká»³
  â†’ Tháº¥t báº¡i â†’ retry (xem má»¥c 7.4)

Khi auto-renew Táº®T:
  â†’ Gá»­i cáº£nh bÃ¡o trÆ°á»›c 7 ngÃ y
  â†’ Háº¿t háº¡n â†’ vá» FREE
```

### 7.4 Retry khi thanh toÃ¡n tháº¥t báº¡i

```
Láº§n tháº¥t báº¡i 1:
  â†’ Gá»­i email: "Thanh toÃ¡n tháº¥t báº¡i, thá»­ láº¡i sau 24h"
  â†’ Chá» 24h â†’ retry

Láº§n tháº¥t báº¡i 2:
  â†’ Gá»­i email: "Thanh toÃ¡n tháº¥t báº¡i láº§n 2, cÃ²n 1 láº§n thá»­ cuá»‘i"
  â†’ Chá» 24h â†’ retry

Láº§n tháº¥t báº¡i 3:
  â†’ Gá»­i email: "Thanh toÃ¡n tháº¥t báº¡i, gÃ³i Ä‘Ã£ háº¿t háº¡n"
  â†’ Chuyá»ƒn EXPIRED
  â†’ Thá»±c hiá»‡n Downgrade Logic
  â†’ KhÃ´ng retry thÃªm
```

### 7.5 Cáº£nh bÃ¡o háº¿t háº¡n

```
Äiá»u kiá»‡n gá»­i cáº£nh bÃ¡o:
  â†’ CÃ²n 7 ngÃ y Ä‘áº¿n ngÃ y háº¿t háº¡n
  â†’ auto_renew = Táº®T (user báº­t auto-renew sáº½ tá»± gia háº¡n, khÃ´ng cáº§n cáº£nh bÃ¡o)

Ná»™i dung:
  â†’ Email + In-app notification
  â†’ "GÃ³i [tÃªn gÃ³i] cá»§a báº¡n sáº½ háº¿t háº¡n vÃ o [ngÃ y]"
  â†’ Link gia háº¡n
```

---

## 8. PhÃ¢n quyá»n chi tiáº¿t

### 8.1 Báº£ng phÃ¢n quyá»n tá»•ng há»£p

| HÃ nh Ä‘á»™ng | STUDENT | PARENT | SCHOOL | ADMIN |
|---|---|---|---|---|
| **TÃ i khoáº£n** | | | | |
| Xem profile báº£n thÃ¢n | âœ… | âœ… | âœ… | âœ… |
| Sá»­a profile báº£n thÃ¢n | âœ… | âœ… | âœ… | âœ… |
| Äá»•i máº­t kháº©u báº£n thÃ¢n | âœ… | âœ… | âœ… | âœ… |
| Äá»•i máº­t kháº©u Student SCHOOL_CREATED | âŒ | âŒ | âœ… | âœ… |
| Äá»•i máº­t kháº©u Student SELF_REGISTERED | âŒ | âŒ | âŒ | âœ… |
| KhÃ³a / Má»Ÿ khÃ³a tÃ i khoáº£n | âŒ | âŒ | âœ… (own school) | âœ… |
| **Tiáº¿n trÃ¬nh há»c táº­p** | | | | |
| Xem tiáº¿n trÃ¬nh báº£n thÃ¢n | âœ… | âŒ | âŒ | âœ… |
| Xem tiáº¿n trÃ¬nh con (linked) | âŒ | âœ… | âŒ | âœ… |
| Xem tiáº¿n trÃ¬nh Student cá»§a trÆ°á»ng | âŒ | âŒ | âœ… own only | âœ… |
| **Quan há»‡ Family** | | | | |
| Chia sáº» invite_code | âœ… | âŒ | âŒ | âŒ |
| Gá»­i yÃªu cáº§u link | âŒ | âœ… within quota | âŒ | âœ… |
| Confirm / Reject link Parent | âœ… | âŒ | âŒ | âœ… |
| Há»§y link | âœ… | âœ… | âŒ | âœ… |
| **Quan há»‡ School** | | | | |
| Invite / Táº¡o Student vÃ o trÆ°á»ng | âŒ | âŒ | âœ… within quota | âœ… |
| Confirm / Reject link School | âœ… | âŒ | âŒ | âœ… |
| Set Student INACTIVE (chuyá»ƒn trÆ°á»ng) | âŒ | âŒ | âœ… own school | âœ… |
| XÃ³a Student khá»i trÆ°á»ng (SCHOOL_CREATED) | âŒ | âŒ | âœ… | âœ… |
| **Subscription** | | | | |
| Xem gÃ³i hiá»‡n táº¡i | âœ… | âœ… | âœ… | âœ… |
| Mua / NÃ¢ng cáº¥p gÃ³i | âŒ | âœ… own | âœ… own | âœ… |
| Há»§y gÃ³i | âŒ | âœ… own | âœ… own | âœ… |
| Báº­t / Táº¯t auto-renew | âŒ | âœ… own | âœ… own | âœ… |
| Manual set gÃ³i (khÃ´ng qua thanh toÃ¡n) | âŒ | âŒ | âŒ | âœ… |
| **Admin** | | | | |
| Xem danh sÃ¡ch toÃ n bá»™ User | âŒ | âŒ | âŒ | âœ… |
| KhÃ³a / Má»Ÿ khÃ³a báº¥t ká»³ tÃ i khoáº£n | âŒ | âŒ | âŒ | âœ… |
| Xem danh sÃ¡ch toÃ n bá»™ trÆ°á»ng | âŒ | âŒ | âŒ | âœ… |
| Xem bÃ¡o cÃ¡o doanh thu | âŒ | âŒ | âŒ | âœ… |

---

## 9. Scheduler â€” CÃ¡c tÃ¡c vá»¥ tá»± Ä‘á»™ng

Há»‡ thá»‘ng cháº¡y 3 job tá»± Ä‘á»™ng hÃ ng Ä‘Ãªm lÃºc 00:00:

### Job 1 â€” Xá»­ lÃ½ Subscription háº¿t háº¡n

```
QuÃ©t toÃ n bá»™ subscription Ä‘Ã£ Ä‘áº¿n ngÃ y háº¿t háº¡n

Náº¿u auto_renew = Báº¬T vÃ  chÆ°a há»§y:
  â†’ Thá»­ charge tiá»n
  â†’ ThÃ nh cÃ´ng: gia háº¡n thÃªm 1 ká»³, ghi lá»‹ch sá»­ RENEWED
  â†’ Tháº¥t báº¡i: xem retry logic (má»¥c 7.4)

Náº¿u auto_renew = Táº®T hoáº·c Ä‘Ã£ há»§y:
  â†’ Chuyá»ƒn tráº¡ng thÃ¡i EXPIRED
  â†’ Ghi lá»‹ch sá»­ EXPIRED
  â†’ Thá»±c hiá»‡n Job 2
```

### Job 2 â€” Downgrade sau khi háº¿t háº¡n

```
Vá»›i Subscription cá»§a USER (Parent):
  â†’ TÃ¬m táº¥t cáº£ Student Ä‘ang linked ACTIVE vá»›i Parent nÃ y
  â†’ Gá»­i thÃ´ng bÃ¡o cho Student: "GÃ³i cá»§a phá»¥ huynh Ä‘Ã£ háº¿t háº¡n"
  â†’ Student vá» FREE (giá»¯ link, máº¥t tÃ­nh nÄƒng tráº£ phÃ­)

Vá»›i Subscription cá»§a SCHOOL:
  â†’ TÃ¬m táº¥t cáº£ Student ACTIVE cá»§a trÆ°á»ng

  Student SCHOOL_CREATED:
    â†’ KhÃ³a login (enabled = false)
    â†’ Gá»­i email thÃ´ng bÃ¡o Ä‘áº¿n School

  Student SELF_REGISTERED:
    â†’ Set INACTIVE trong trÆ°á»ng
    â†’ Gá»­i thÃ´ng bÃ¡o cho Student
    â†’ Account cÃ¡ nhÃ¢n khÃ´ng bá»‹ áº£nh hÆ°á»Ÿng
```

### Job 3 â€” Cáº£nh bÃ¡o sáº¯p háº¿t háº¡n

```
Äiá»u kiá»‡n: cÃ²n Ä‘Ãºng 7 ngÃ y Ä‘áº¿n ngÃ y háº¿t háº¡n
            VÃ€ auto_renew = Táº®T

HÃ nh Ä‘á»™ng:
  â†’ Gá»­i email nháº¯c gia háº¡n
  â†’ Gá»­i in-app notification
  â†’ Ná»™i dung: ngÃ y háº¿t háº¡n, link gia háº¡n, tÃ­nh nÄƒng sáº½ máº¥t
```

---

## 10. Nhá»¯ng thá»© chÆ°a lÃ m â€” Roadmap

### Giai Ä‘oáº¡n MVP (hiá»‡n táº¡i)

```
âœ… Auth: ÄÄƒng kÃ½, Ä‘Äƒng nháº­p, JWT, logout
â¬œ User Profile
â¬œ Family: Link Parent-Student
â¬œ School: Quáº£n lÃ½ Student, chuyá»ƒn trÆ°á»ng
â¬œ Plans & Subscription: Xem gÃ³i, nÃ¢ng cáº¥p, há»§y
â¬œ Scheduler: Auto-renew, Downgrade, Cáº£nh bÃ¡o
â¬œ Admin: Quáº£n lÃ½ User, School, manual set gÃ³i
```

### Sau MVP (cÃ³ doanh thu)

```
â¬œ TÃ­ch há»£p thanh toÃ¡n (VNPay / Momo)
â¬œ Invoice / HÃ³a Ä‘Æ¡n VAT cho trÆ°á»ng (B2B)
â¬œ Coupon / MÃ£ giáº£m giÃ¡
â¬œ Google / Apple OAuth2 Login
â¬œ ThÃ´ng bÃ¡o Email (Retry, háº¿t háº¡n, chÃ o má»«ng)
```

### TÆ°Æ¡ng lai xa

```
â¬œ Multi-currency (má»Ÿ rá»™ng quá»‘c táº¿)
â¬œ API Access cho School PRO
â¬œ Custom Branding cho trÆ°á»ng
â¬œ Usage-based billing
â¬œ BÃ¡o cÃ¡o nÃ¢ng cao cho Admin
```

---

## 11. CÃ¡c quyáº¿t Ä‘á»‹nh kiáº¿n trÃºc quan trá»ng

| Quyáº¿t Ä‘á»‹nh | LÃ½ do |
|---|---|
| TÃ¡ch `users` vÃ  `user_profiles` | Auth layer gá»n, báº£o máº­t tá»‘t, profile má»Ÿ rá»™ng thoáº£i mÃ¡i |
| KhÃ´ng lÆ°u `school_id` trong `users` | 1 Student cÃ³ thá»ƒ thuá»™c nhiá»u trÆ°á»ng (chuyá»ƒn trÆ°á»ng, lá»‹ch sá»­) |
| `account_origin` trong `school_students` | PhÃ¢n biá»‡t quyá»n School vá»›i 2 loáº¡i tÃ i khoáº£n Student |
| Plans lÆ°u trong DB, khÃ´ng hard-code | Äá»•i giÃ¡/quota khÃ´ng cáº§n deploy, Grandfathering tá»± nhiÃªn |
| `price_at_purchase` trong subscriptions | Báº£o vá»‡ khÃ¡ch hÃ ng cÅ© khi giÃ¡ thay Ä‘á»•i |
| `subscription_history` audit trail | Customer support, bÃ¡o cÃ¡o doanh thu, debug |
| `payment_transactions` tÃ¡ch riÃªng | Äá»‘i soÃ¡t ngÃ¢n hÃ ng, track tá»«ng giao dá»‹ch Ä‘á»™c láº­p |
| Retry 3 láº§n cÃ¡ch 24h | CÃ¢n báº±ng giá»¯a UX (khÃ´ng ngáº¯t Ä‘á»™t ngá»™t) vÃ  doanh thu |
| Há»§y gÃ³i: dÃ¹ng Ä‘áº¿n háº¿t ká»³ | ÄÆ¡n giáº£n, minh báº¡ch, khÃ´ng cáº§n xá»­ lÃ½ hoÃ n tiá»n phá»©c táº¡p |
| Cáº£nh bÃ¡o 7 ngÃ y chá»‰ khi táº¯t auto-renew | KhÃ´ng spam user Ä‘ang báº­t auto-renew |


```


## "docs\database-design.md"

```md

# Paws-Path â€” Thiáº¿t káº¿ Database, Luá»“ng & Nghiá»‡p vá»¥

## 1. Tá»•ng quan há»‡ thá»‘ng

Paws-Path há»— trá»£ 2 gÃ³i sáº£n pháº©m:

| GÃ³i | Äá»‘i tÆ°á»£ng | MÃ´ táº£ |
|---|---|---|
| **Personal / Family** | CÃ¡ nhÃ¢n, gia Ä‘Ã¬nh | Student tá»± Ä‘Äƒng kÃ½, Parent link vÃ o theo dÃµi |
| **School Pack** | TrÆ°á»ng há»c | TrÆ°á»ng táº¡o/má»i Student, quáº£n lÃ½ theo lá»›p |

Má»™t Student cÃ³ thá»ƒ vá»«a thuá»™c School vá»«a cÃ³ Parent theo dÃµi â€” 2 quan há»‡ Ä‘á»™c láº­p, khÃ´ng xung Ä‘á»™t.

---

## 2. Thiáº¿t káº¿ Database

### 2.1 SÆ¡ Ä‘á»“ quan há»‡

```
USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ USER_PROFILES        (1-1)
USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ PARENT_STUDENT       (1-N, vai trÃ² parent)
USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ PARENT_STUDENT       (1-N, vai trÃ² student)
USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SCHOOL_STUDENTS      (1-N, vai trÃ² student)
USERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SUBSCRIPTIONS        (1-1, personal plan)
SCHOOLS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SCHOOL_STUDENTS     (1-N)
SCHOOLS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ SUBSCRIPTIONS       (1-1, school plan)
```

---

### 2.2 Báº£ng `users` â€” Auth & Identity

```sql
CREATE TABLE users (
    id         UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    email      VARCHAR(255) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20)  NOT NULL DEFAULT 'STUDENT',
    -- STUDENT | PARENT | SCHOOL | ADMIN
    enabled    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

**LÆ°u Ã½ thiáº¿t káº¿:**
- `users` chá»‰ chá»©a thÃ´ng tin auth â€” khÃ´ng chá»©a thÃ´ng tin cÃ¡ nhÃ¢n, khÃ´ng chá»©a `school_id`
- Má»™t Student cÃ³ thá»ƒ thuá»™c nhiá»u trÆ°á»ng (chuyá»ƒn trÆ°á»ng, há»c thÃªm) â†’ khÃ´ng gáº¯n `school_id` cá»©ng vÃ o `users`
- Role `SCHOOL` lÃ  tÃ i khoáº£n Ä‘áº¡i diá»‡n cá»§a trÆ°á»ng (ngÆ°á»i quáº£n lÃ½), khÃ´ng pháº£i há»c sinh

**Enum Role:**

| Role | MÃ´ táº£ |
|---|---|
| `STUDENT` | Há»c sinh â€” ngÆ°á»i dÃ¹ng chÃ­nh cá»§a ná»™i dung |
| `PARENT` | Phá»¥ huynh â€” theo dÃµi tiáº¿n trÃ¬nh con |
| `SCHOOL` | TÃ i khoáº£n trÆ°á»ng â€” quáº£n lÃ½ há»c sinh, lá»›p |
| `ADMIN` | Quáº£n trá»‹ há»‡ thá»‘ng toÃ n bá»™ |

---

### 2.3 Báº£ng `user_profiles` â€” ThÃ´ng tin cÃ¡ nhÃ¢n

```sql
CREATE TABLE user_profiles (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id       UUID         NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name     VARCHAR(255) NOT NULL,
    avatar_url    VARCHAR(500),
    phone         VARCHAR(20),
    date_of_birth DATE,
    address       TEXT,
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

**LÃ½ do tÃ¡ch khá»i `users`:**
- Báº£ng `users` lÃ  security layer â€” cÃ ng gá»n cÃ ng tá»‘t, truy váº¥n auth nhanh hÆ¡n
- Profile cÃ³ thá»ƒ má»Ÿ rá»™ng thÃªm nhiá»u trÆ°á»ng mÃ  khÃ´ng áº£nh hÆ°á»Ÿng Ä‘áº¿n auth
- Sau nÃ y thÃªm Student profile riÃªng (grade, school year...) thÃ¬ extend tá»« Ä‘Ã¢y

---

### 2.4 Báº£ng `schools` â€” ThÃ´ng tin trÆ°á»ng

```sql
CREATE TABLE schools (
    id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id      UUID         NOT NULL REFERENCES users(id),
    -- User cÃ³ role=SCHOOL sá»Ÿ há»¯u báº£n ghi nÃ y
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    -- Email domain cá»§a trÆ°á»ng (vd: truongx.edu.vn)
    -- DÃ¹ng Ä‘á»ƒ validate school_email khi táº¡o Student
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address       TEXT,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);
```

---

### 2.5 Báº£ng `subscriptions` â€” GÃ³i dá»‹ch vá»¥

```sql
CREATE TABLE subscriptions (
    id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id     UUID        NOT NULL,
    -- Trá» Ä‘áº¿n users.id (Personal) hoáº·c schools.id (School)
    owner_type   VARCHAR(10) NOT NULL,
    -- USER | SCHOOL
    plan         VARCHAR(20) NOT NULL DEFAULT 'FREE',
    -- FREE | FAMILY | SCHOOL_BASIC | SCHOOL_PRO
    max_students INT         NOT NULL DEFAULT 1,
    -- Sá»‘ lÆ°á»£ng Student Ä‘Æ°á»£c quáº£n lÃ½
    started_at   TIMESTAMP   NOT NULL DEFAULT NOW(),
    expired_at   TIMESTAMP,
    -- NULL = khÃ´ng háº¿t háº¡n (FREE plan)
    active       BOOLEAN     NOT NULL DEFAULT TRUE
);
```

**PhÃ¢n gÃ³i:**

| Plan | owner_type | max_students | MÃ´ táº£ |
|---|---|---|---|
| `FREE` | USER | 1 | Máº·c Ä‘á»‹nh khi Ä‘Äƒng kÃ½ |
| `FAMILY` | USER | 5 | Parent theo dÃµi nhiá»u con |
| `SCHOOL_BASIC` | SCHOOL | 100 | TrÆ°á»ng nhá» |
| `SCHOOL_PRO` | SCHOOL | 1000 | TrÆ°á»ng lá»›n, nhiá»u tÃ­nh nÄƒng |

---

### 2.6 Báº£ng `parent_student` â€” Quan há»‡ Family

```sql
CREATE TABLE parent_student (
    id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id   UUID        NOT NULL REFERENCES users(id),
    student_id  UUID        NOT NULL REFERENCES users(id),
    status      VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | REJECTED
    invite_code VARCHAR(20) UNIQUE,
    -- Code Student chia sáº» cho Parent Ä‘á»ƒ link
    linked_at   TIMESTAMP,
    -- Thá»i Ä‘iá»ƒm Student confirm â†’ ACTIVE
    CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id)
);
```

---

### 2.7 Báº£ng `school_students` â€” Quan há»‡ School

```sql
CREATE TABLE school_students (
    id             UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id      UUID        NOT NULL REFERENCES schools(id),
    student_id     UUID        NOT NULL REFERENCES users(id),
    student_code   VARCHAR(50),
    -- MÃ£ há»c sinh do trÆ°á»ng tá»± Ä‘áº·t
    class_name     VARCHAR(100),
    status         VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | INACTIVE
    account_origin VARCHAR(20) NOT NULL,
    -- SELF_REGISTERED | SCHOOL_CREATED
    school_email   VARCHAR(255),
    -- Chá»‰ cÃ³ khi account_origin = SCHOOL_CREATED
    -- (email do trÆ°á»ng cáº¥p, vd: hs001@truongx.edu.vn)
    enrolled_at    TIMESTAMP,
    -- Thá»i Ä‘iá»ƒm ACTIVE
    CONSTRAINT uq_school_student UNIQUE (school_id, student_id)
);
```

**TrÆ°á»ng quan trá»ng nháº¥t â€” `account_origin`:**

| GiÃ¡ trá»‹ | Ã nghÄ©a | TrÆ°á»ng cÃ³ quyá»n |
|---|---|---|
| `SELF_REGISTERED` | Student tá»± Ä‘Äƒng kÃ½ trÆ°á»›c | Xem tiáº¿n trÃ¬nh, quáº£n lÃ½ lá»›p â€” KHÃ”NG Ä‘á»•i pass |
| `SCHOOL_CREATED` | TrÆ°á»ng táº¡o há»™ | ToÃ n quyá»n ká»ƒ cáº£ Ä‘á»•i pass, reset account |

---

## 3. Migration Plan (Flyway)

```
V1__init_schema.sql              âœ… ÄÃ£ cÃ³ â€” táº¡o báº£ng users cÆ¡ báº£n
V2__alter_users_add_role.sql     â† Äá»•i enum Role: thÃªm SCHOOL
V3__add_user_profiles.sql        â† Táº¡o báº£ng user_profiles
V4__add_schools.sql              â† Táº¡o báº£ng schools
V5__add_subscriptions.sql        â† Táº¡o báº£ng subscriptions
V6__add_parent_student.sql       â† Táº¡o báº£ng parent_student
V7__add_school_students.sql      â† Táº¡o báº£ng school_students
```

---

## 4. Luá»“ng nghiá»‡p vá»¥

### 4.1 ÄÄƒng kÃ½ tÃ i khoáº£n

```
â”€â”€ Personal Student â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
Student Ä‘iá»n form â†’ POST /api/auth/register (role=STUDENT)
â†’ Táº¡o users record
â†’ Táº¡o user_profiles record
â†’ Táº¡o subscriptions (plan=FREE, max_students=1)
â†’ Táº¡o invite_code ngáº«u nhiÃªn (Parent dÃ¹ng Ä‘á»ƒ link sau)

â”€â”€ Parent â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
TÆ°Æ¡ng tá»± Student, role=PARENT
â†’ Táº¡o subscriptions (plan=FREE, max_students=1)

â”€â”€ School â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
POST /api/auth/register (role=SCHOOL)
â†’ Táº¡o users record
â†’ Táº¡o schools record (owner_id = user.id)
â†’ Táº¡o subscriptions (owner_type=SCHOOL, plan=SCHOOL_BASIC)
```

---

### 4.2 Parent link Student (Family flow)

```
BÆ°á»›c 1: Student chia sáº» invite_code cho Parent
        (hoáº·c Parent nháº­p email Student)

BÆ°á»›c 2: Parent gá»i POST /api/family/link
        Body: { inviteCode: "ABC123" } hoáº·c { studentEmail: "..." }

BÆ°á»›c 3: Há»‡ thá»‘ng check
        â”œâ”€ Parent cÃ³ trong subscription limit chÆ°a? (max_students)
        â”œâ”€ Student tá»“n táº¡i khÃ´ng?
        â””â”€ ÄÃ£ link chÆ°a? (check UNIQUE constraint)

BÆ°á»›c 4: Táº¡o parent_student (status=PENDING)

BÆ°á»›c 5: Student nháº­n notification
        "Phá»¥ huynh [tÃªn] muá»‘n theo dÃµi tiáº¿n trÃ¬nh cá»§a báº¡n"

BÆ°á»›c 6: Student confirm â†’ PUT /api/family/link/{id}/confirm
        â†’ status = ACTIVE
        â†’ Parent báº¯t Ä‘áº§u xem Ä‘Æ°á»£c tiáº¿n trÃ¬nh

BÆ°á»›c 7 (optional): Student reject â†’ status = REJECTED
```

---

### 4.3 School thÃªm Student â€” Xá»­ lÃ½ xung Ä‘á»™t tÃ i khoáº£n

```
POST /api/school/students
Body: { email: "...", studentCode: "...", className: "..." }

                    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                    â”‚  Email tá»“n táº¡i       â”‚
                    â”‚  trong há»‡ thá»‘ng?     â”‚
                    â””â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                           â”‚
              â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
             YES                        NO
              â”‚                         â”‚
              â–¼                         â–¼
   â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”      â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
   â”‚ Flow Invite &    â”‚      â”‚ Táº¡o user má»›i         â”‚
   â”‚ Merge            â”‚      â”‚ email = school_email  â”‚
   â”‚                  â”‚      â”‚ (vd:hs@truong.edu.vn) â”‚
   â”‚ Táº¡o              â”‚      â”‚                       â”‚
   â”‚ school_students  â”‚      â”‚ Táº¡o school_students   â”‚
   â”‚ status=PENDING   â”‚      â”‚ status=ACTIVE         â”‚
   â”‚ origin=          â”‚      â”‚ origin=               â”‚
   â”‚ SELF_REGISTERED  â”‚      â”‚ SCHOOL_CREATED        â”‚
   â””â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜      â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
            â”‚
            â–¼
   Student nháº­n notification:
   "TrÆ°á»ng [X] má»i báº¡n vÃ o lá»›p [Y]
    MÃ£ há»c sinh: [student_code]"
            â”‚
      â”Œâ”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”
    Äá»’NG Ã      Tá»ª CHá»I
      â”‚              â”‚
      â–¼              â–¼
   ACTIVE        REJECTED
```

**Quyá»n cá»§a School theo `account_origin`:**

| HÃ nh Ä‘á»™ng | SELF_REGISTERED | SCHOOL_CREATED |
|---|---|---|
| Xem tiáº¿n trÃ¬nh | âœ… | âœ… |
| GÃ¡n lá»›p, mÃ£ HS | âœ… | âœ… |
| Äá»•i máº­t kháº©u | âŒ | âœ… |
| XÃ³a tÃ i khoáº£n | âŒ | âœ… |
| Reset account | âŒ | âœ… |

---

### 4.4 Logout

```
POST /api/auth/logout (cáº§n JWT)
â†’ Server ghi nháº­n (stateless â€” client tá»± xÃ³a token)
â†’ TÆ°Æ¡ng lai: thÃªm Redis blacklist náº¿u cáº§n force logout
```

---

## 5. PhÃ¢n quyá»n tá»•ng há»£p

| HÃ nh Ä‘á»™ng | STUDENT | PARENT | SCHOOL | ADMIN |
|---|---|---|---|---|
| Xem/sá»­a profile báº£n thÃ¢n | âœ… | âœ… | âœ… | âœ… |
| Xem tiáº¿n trÃ¬nh báº£n thÃ¢n | âœ… | âŒ | âŒ | âœ… |
| Xem tiáº¿n trÃ¬nh con (linked) | âŒ | âœ… | âŒ | âœ… |
| Xem tiáº¿n trÃ¬nh Student cá»§a trÆ°á»ng | âŒ | âŒ | âœ… own | âœ… |
| Chia sáº» invite_code | âœ… | âŒ | âŒ | âŒ |
| Link Student (Family) | âŒ | âœ… | âŒ | âœ… |
| Confirm/Reject link Family | âœ… | âŒ | âŒ | âœ… |
| Invite/Táº¡o Student (School) | âŒ | âŒ | âœ… within quota | âœ… |
| Confirm/Reject link School | âœ… | âŒ | âŒ | âœ… |
| Äá»•i pass Student SCHOOL_CREATED | âŒ | âŒ | âœ… | âœ… |
| Äá»•i pass Student SELF_REGISTERED | âŒ | âŒ | âŒ | âœ… |
| Quáº£n lÃ½ Subscription | âŒ | âœ… own | âœ… own | âœ… |
| Quáº£n lÃ½ toÃ n bá»™ há»‡ thá»‘ng | âŒ | âŒ | âŒ | âœ… |

---

## 6. API Endpoints dá»± kiáº¿n

### Auth
| Method | Endpoint | MÃ´ táº£ | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | ÄÄƒng kÃ½ (má»i role) | KhÃ´ng |
| POST | `/api/auth/login` | ÄÄƒng nháº­p | KhÃ´ng |
| POST | `/api/auth/refresh` | LÃ m má»›i token | KhÃ´ng |
| POST | `/api/auth/logout` | ÄÄƒng xuáº¥t | JWT |

### User Profile
| Method | Endpoint | MÃ´ táº£ | Auth |
|---|---|---|---|
| GET | `/api/users/me` | Xem profile báº£n thÃ¢n | JWT |
| PUT | `/api/users/me` | Cáº­p nháº­t profile | JWT |
| PUT | `/api/users/me/password` | Äá»•i máº­t kháº©u | JWT |

### Family
| Method | Endpoint | MÃ´ táº£ | Auth |
|---|---|---|---|
| POST | `/api/family/link` | Parent gá»­i yÃªu cáº§u link | PARENT |
| PUT | `/api/family/link/{id}/confirm` | Student xÃ¡c nháº­n | STUDENT |
| PUT | `/api/family/link/{id}/reject` | Student tá»« chá»‘i | STUDENT |
| GET | `/api/family/students` | Parent xem danh sÃ¡ch con | PARENT |
| DELETE | `/api/family/link/{id}` | Há»§y liÃªn káº¿t | PARENT/STUDENT |

### School
| Method | Endpoint | MÃ´ táº£ | Auth |
|---|---|---|---|
| POST | `/api/school/register` | ÄÄƒng kÃ½ trÆ°á»ng | KhÃ´ng |
| GET | `/api/school/me` | Xem thÃ´ng tin trÆ°á»ng | SCHOOL |
| POST | `/api/school/students` | ThÃªm/Invite Student | SCHOOL |
| PUT | `/api/school/students/{id}/confirm` | Student confirm | STUDENT |
| GET | `/api/school/students` | Danh sÃ¡ch HS cá»§a trÆ°á»ng | SCHOOL |
| PUT | `/api/school/students/{id}` | Cáº­p nháº­t lá»›p, mÃ£ HS | SCHOOL |
| DELETE | `/api/school/students/{id}` | XÃ³a HS khá»i trÆ°á»ng | SCHOOL |

### Admin
| Method | Endpoint | MÃ´ táº£ | Auth |
|---|---|---|---|
| GET | `/api/admin/users` | Danh sÃ¡ch toÃ n bá»™ user | ADMIN |
| PUT | `/api/admin/users/{id}/enable` | KÃ­ch hoáº¡t/khÃ³a user | ADMIN |
| GET | `/api/admin/schools` | Danh sÃ¡ch trÆ°á»ng | ADMIN |
| GET | `/api/admin/subscriptions` | Quáº£n lÃ½ gÃ³i dá»‹ch vá»¥ | ADMIN |

---

## 7. TÃ³m táº¯t nhá»¯ng thay Ä‘á»•i so vá»›i thiáº¿t káº¿ ban Ä‘áº§u

| Háº¡ng má»¥c | Thiáº¿t káº¿ cÅ© | Thiáº¿t káº¿ má»›i | LÃ½ do |
|---|---|---|---|
| `users.account_type` | CÃ³ (PERSONAL/SCHOOL) | Bá» | DÃ¹ng `account_origin` trong `school_students` thay tháº¿, linh hoáº¡t hÆ¡n |
| `users.school_id` | CÃ³ | Bá» | 1 Student cÃ³ thá»ƒ thuá»™c nhiá»u trÆ°á»ng |
| Xá»­ lÃ½ xung Ä‘á»™t email | ChÆ°a cÃ³ | Flow Invite & Merge | TrÃ¡nh Unique Constraint Violation |
| Quyá»n School theo loáº¡i tÃ i khoáº£n | ChÆ°a cÃ³ | PhÃ¢n theo `account_origin` | Báº£o vá»‡ tÃ i khoáº£n Student tá»± Ä‘Äƒng kÃ½ |
| GÃ³i dá»‹ch vá»¥ | ChÆ°a cÃ³ | Báº£ng `subscriptions` | Chuáº©n bá»‹ cho thÆ°Æ¡ng máº¡i hÃ³a |
| Giá»›i háº¡n sá»‘ Student | ChÆ°a cÃ³ | `max_students` trong subscriptions | Kiá»ƒm soÃ¡t quota theo gÃ³i |


```


## "docs\dev-guide.md"

```md

# HÆ°á»›ng dáº«n cháº¡y Paws-Path báº±ng Docker (Dev)

Má»¥c tiÃªu cá»§a guide nÃ y lÃ  cháº¡y **backend + database** báº±ng **má»™t lá»‡nh Docker Compose**:

```bash
docker compose up -d
```

> Máº·c Ä‘á»‹nh, lá»‡nh nÃ y chá»‰ cháº¡y `postgres` vÃ  `backend`.
> `frontend` vÃ  `ai-module` lÃ  service tÃ¹y chá»n theo profile.

---

## 1. YÃªu cáº§u cÃ i Ä‘áº·t

- Docker Desktop 24.x+ Ä‘ang cháº¡y
- Git 2.x+
- Java JDK 21 (chá»‰ cáº§n náº¿u báº¡n muá»‘n cháº¡y/Ä‘á»c source backend local)
- Terminal: PowerShell, Git Bash, hoáº·c WSL

---

## 2. Clone source code

```bash
git clone https://github.com/your-org/Paws-Path.git
cd Paws-Path
```

---

## 3. Táº¡o file `.env` cho Docker Compose

Copy file máº«u:

```bash
cp Paws-Path-Docker/.env.example Paws-Path-Docker/.env
```

Má»Ÿ `Paws-Path-Docker/.env` vÃ  kiá»ƒm tra/cáº­p nháº­t cÃ¡c giÃ¡ trá»‹ chÃ­nh:

```env
POSTGRES_DB=pawspath_db
POSTGRES_USER=pawspath_user
POSTGRES_PASSWORD=pawspath
JWT_SECRET=your-very-long-random-secret-key-at-least-256-bits
JWT_EXPIRATION_MS=86400000
JWT_REFRESH_MS=604800000
SPRING_PROFILES_ACTIVE=dev
AI_MODULE_URL=
VITE_API_BASE_URL=http://localhost:8080/api
LOG_LEVEL=info
```

### Ã nghÄ©a nhanh
- `POSTGRES_*`: thÃ´ng tin DB cá»§a container `postgres`
- `JWT_*`: cáº¥u hÃ¬nh token cho backend
- `AI_MODULE_URL`: Ä‘á»ƒ trá»‘ng náº¿u chÆ°a cháº¡y AI module
- `VITE_API_BASE_URL`: dÃ¹ng khi build frontend

> LÆ°u Ã½: backend trong Docker sáº½ káº¿t ná»‘i DB qua service name `postgres`, khÃ´ng dÃ¹ng `localhost`.

---

## 4. Cháº¡y Docker Desktop

Äáº£m báº£o Docker Desktop Ä‘ang má»Ÿ vÃ  status lÃ  running.

---

## 5. Cháº¡y backend + database báº±ng má»™t lá»‡nh

Tá»« thÆ° má»¥c `Paws-Path-Docker`:

```bash
cd Paws-Path-Docker
docker compose up -d
```

Lá»‡nh nÃ y sáº½:
- táº¡o/khá»Ÿi Ä‘á»™ng container `postgres`
- táº¡o/khá»Ÿi Ä‘á»™ng container `backend`
- bá» qua `frontend` vÃ  `ai-module` náº¿u khÃ´ng báº­t profile

---

## 6. Kiá»ƒm tra tráº¡ng thÃ¡i

Xem service nÃ o Ä‘ang cháº¡y:

```bash
docker compose ps
```

Xem log backend náº¿u cáº§n debug:

```bash
docker compose logs -f backend
```

Xem log Postgres:

```bash
docker compose logs -f postgres
```

---

## 7. Má»Ÿ á»©ng dá»¥ng

Khi backend Ä‘Ã£ sáºµn sÃ ng, má»Ÿ Swagger:

```text
http://localhost:8080/swagger-ui.html
```

---

## 8. Dá»«ng toÃ n bá»™ stack

```bash
docker compose down
```

Náº¿u muá»‘n xÃ³a luÃ´n dá»¯ liá»‡u DB Ä‘á»ƒ táº¡o láº¡i tá»« Ä‘áº§u:

```bash
docker compose down -v
```

---

## 9. Khi nÃ o cáº§n cháº¡y thÃªm service khÃ¡c

### Cháº¡y frontend

Frontend khÃ´ng náº±m trong luá»“ng máº·c Ä‘á»‹nh. Chá»‰ báº­t khi báº¡n tháº­t sá»± cáº§n:

```bash
docker compose --profile frontend up -d
```

### Cháº¡y AI module

```bash
docker compose --profile ai up -d
```

> Compose file hiá»‡n táº¡i Ä‘ang Ä‘á»ƒ `ai-module` theo profile, nÃªn báº¡n pháº£i báº­t profile thÃ¬ service nÃ y má»›i build/run.

---

## 10. Backup vÃ  restore database

> NÃªn cháº¡y cÃ¡c lá»‡nh nÃ y trong **Git Bash** hoáº·c **WSL** Ä‘á»ƒ dÃ¹ng redirect `>` vÃ  `<` thuáº­n tiá»‡n hÆ¡n.

### Backup

```bash
docker compose exec -T postgres pg_dump -U pawspath_user -d pawspath_db --format=custom > backup/backup.dump
```

### Restore

```bash
docker compose exec -T postgres pg_restore -U pawspath_user -d pawspath_db --clean --if-exists < backup/backup.dump
```

---

## 11. Default account cho dev

| Email | Password | Role |
|---|---|---|
| `admin@pawspath.com` | `Admin@123` | ADMIN |

TÃ i khoáº£n nÃ y Ä‘Æ°á»£c táº¡o tá»« `Paws-Path-Docker/postgres/init.sql` khi database khá»Ÿi táº¡o láº§n Ä‘áº§u.

---

## 12. Xá»­ lÃ½ sá»± cá»‘ thÆ°á»ng gáº·p

### Lá»—i `password authentication failed`

NguyÃªn nhÃ¢n thÆ°á»ng lÃ  máº­t kháº©u trong `.env` khÃ´ng khá»›p vá»›i volume Postgres cÅ©.

```bash
docker compose down -v
docker compose up -d
```

### Lá»—i `Port 5432 already in use`

CÃ³ thá»ƒ Postgres local Ä‘ang cháº¡y song song vá»›i Docker.

- Táº¯t Postgres local
- Hoáº·c Ä‘á»•i port local trÆ°á»›c khi cháº¡y compose

### Lá»—i `Port 8080 already in use`

Backend local hoáº·c á»©ng dá»¥ng khÃ¡c Ä‘ang chiáº¿m port 8080.

- Dá»«ng process Ä‘Ã³
- Hoáº·c Ä‘á»•i port host trong compose náº¿u cáº§n

### Backend khÃ´ng lÃªn

Kiá»ƒm tra log:

```bash
docker compose logs -f backend
```

---

## 13. TÃ³m táº¯t nhanh

Chá»‰ cáº§n nhá»› 3 bÆ°á»›c:

1. Táº¡o `Paws-Path-Docker/.env`
2. VÃ o thÆ° má»¥c `Paws-Path-Docker`
3. Cháº¡y:

```bash
docker compose up -d
```


```


## "docs\Swagger.md"

```md


```


## "Paws-Path-Docker\postgres\init.sql"

```sql

-- =============================================================================
-- init.sql â€” Cháº¡y tá»± Ä‘á»™ng khi volume Postgres trá»‘ng (láº§n Ä‘áº§u tiÃªn)
-- Vá»‹ trÃ­: docker/postgres/init.sql
-- =============================================================================

-- â”€â”€ Extensions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";   -- Há»— trá»£ uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- Há»— trá»£ full-text search

-- â”€â”€ Báº£ng users â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- LÆ°u Ã½: Flyway sáº½ táº¡o báº£ng nÃ y khi Spring Boot khá»Ÿi Ä‘á»™ng
-- File nÃ y chá»‰ táº¡o extensions vÃ  dá»¯ liá»‡u seed ban Ä‘áº§u

-- â”€â”€ Seed data (tÃ¹y chá»n â€” dá»¯ liá»‡u máº«u cho dev) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
-- Cháº¡y sau khi Flyway Ä‘Ã£ táº¡o báº£ng xong
-- DÃ¹ng DO block Ä‘á»ƒ trÃ¡nh lá»—i náº¿u cháº¡y láº¡i
        DO $$
BEGIN
    -- Chá»‰ insert náº¿u báº£ng users Ä‘Ã£ tá»“n táº¡i vÃ  chÆ°a cÃ³ data
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'users'
    ) THEN
        INSERT INTO users (id, email, full_name, password, role, enabled, created_at, updated_at)
        VALUES (
                   uuid_generate_v4(),
                   'admin@pawspath.com',
                   'Admin Paws-Path',
                   -- BCrypt cá»§a 'Admin@123' (strength 10)
                   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
                   'ADMIN',
                   true,
                   NOW(),
                   NOW()
               )
            ON CONFLICT (email) DO NOTHING;
END IF;
END $$;

```


## "Paws-Path-Docker\docker-compose.prod.yml"

```yml

# DÃ¹ng káº¿t há»£p vá»›i file dev:
# docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

version: '3.9'

services:

  postgres:
    restart: always
    ports: []            # KhÃ´ng expose port DB ra ngoÃ i internet

  ai-module:
    restart: always
    environment:
      LOG_LEVEL: warning
    volumes:
      - model_weights:/app/models    # Chá»‰ giá»¯ volume model, bá» hot-reload code
    ports: []            # Backend gá»i ná»™i bá»™ qua app-network, khÃ´ng cáº§n expose

  backend:
    restart: always
    environment:
      SPRING_PROFILES_ACTIVE: prod
    ports: []            # Äáº·t sau reverse proxy (Nginx/Traefik), khÃ´ng expose trá»±c tiáº¿p

  frontend:
    restart: always
    ports:
      - "80:80"
      - "443:443"

```


## "Paws-Path-Docker\docker-compose.yml"

```yml


networks:
  app-network:
    driver: bridge     # Táº¥t cáº£ service trong cÃ¹ng máº¡ng, gá»i nhau báº±ng tÃªn service

volumes:
  postgres_data:       # Persist DB data qua cÃ¡c láº§n restart
  model_weights:       # Persist model files (.pth, .onnx) qua cÃ¡c láº§n restart

services:

  # â”€â”€ PostgreSQL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  postgres:
    image: postgis/postgis:16-3.4-alpine
    container_name: pawspath-db
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./postgres/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    ports:
      - "5432:5432"    # Expose Ä‘á»ƒ dÃ¹ng tool nhÆ° DBeaver, TablePlus trong dev
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s

# â”€â”€ AI Module (FastAPI) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  ai-module:
    profiles: ["ai", "full"]          # â† ÄÃºng vá»‹ trÃ­: ngang cáº¥p vá»›i build, khÃ´ng náº±m trong build
    build:
      context: ../ai-module
      dockerfile: Dockerfile
    container_name: pawspath-ai
    restart: unless-stopped
    environment:
      MODEL_DIR: /app/models
      LOG_LEVEL: ${LOG_LEVEL:-info}
    volumes:
      - model_weights:/app/models
      - ../ai-module/core:/app/core
      - ../ai-module/features:/app/features
    ports:
      - "8000:8000"
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 20s

  # â”€â”€ Backend (Spring Boot) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  backend:
    build:
      context: ../backend-service
      dockerfile: Dockerfile
    container_name: pawspath-backend
    restart: unless-stopped
    environment:
      SPRING_PROFILES_ACTIVE: ${SPRING_PROFILES_ACTIVE:-dev}
      DB_HOST: postgres
      DB_PORT: 5432
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      AI_MODULE_URL: http://ai-module:8000   # Gá»i báº±ng tÃªn service, khÃ´ng pháº£i localhost
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRATION_MS: ${JWT_EXPIRATION_MS:-86400000}
    ports:
      - "8080:8080"
    networks:
      - app-network
    depends_on:
      postgres:
        condition: service_healthy     # Chá»‰ start khi Postgres sáºµn sÃ ng
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:8080/actuator/health"]
      interval: 15s
      timeout: 10s
      retries: 5
      start_period: 40s    # Spring Boot cáº§n thá»i gian khá»Ÿi Ä‘á»™ng

  # â”€â”€ Frontend (React + Nginx) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  frontend:
    build:
      context: ../frontend-app
      dockerfile: Dockerfile
      args:
        VITE_API_BASE_URL: ${VITE_API_BASE_URL:-http://localhost:8080/api}
    container_name: pawspath-frontend
    restart: unless-stopped
    ports:
      - "3000:80"
    networks:
      - app-network
    depends_on:
      backend:
        condition: service_healthy

```


## "Paws-Path-Docker\DOCKER_RUN_GUIDE.md"

```md

# Paws-Path Docker Run Guide

This guide covers the **one-command** way to run the two main containers in `Paws-Path-Docker`:

- `postgres` database container
- `backend` Spring Boot container

## Prerequisites

- Docker Desktop installed and running
- Docker Compose available
- The `Paws-Path-Docker/.env` file configured with your Postgres values

## Start backend + db with one command

From the `Paws-Path-Docker` directory, run:

```bash
docker compose up -d
```

That single command starts both containers:

- `postgres` â€” PostgreSQL database
- `backend` â€” backend service connected to the `postgres` container

## Check status

```bash
docker compose ps
```

You should see both services running.

## View logs

```bash
docker compose logs -f backend
```

```bash
docker compose logs -f postgres
```

## Stop everything

```bash
docker compose down
```

## Notes

- Run the command inside `Paws-Path-Docker` so Docker Compose can find `docker-compose.yml` and `.env`.
- The backend connects to PostgreSQL through the Docker network using the `postgres` service name.
- Keep the Postgres values in `.env` aligned with the compose file.

## Quick checklist

- [ ] `Paws-Path-Docker/.env` exists
- [ ] Docker Desktop is running
- [ ] Run `docker compose up -d`
- [ ] Confirm `backend` and `postgres` are up with `docker compose ps`



```


## "import_geojson.bat"

```bat

#!/bin/bash

# Database connection details
DB_NAME="pawspath_db"
DB_USER="postgres"
DB_PASS="123"
DB_HOST="localhost"
DB_PORT="5432"

# File paths
GEOJSON_FILE="frontend-app/public/data/ne_10m_admin_1_states_provinces.json"

export PGPASSWORD=$DB_PASS

echo "Importing GeoJSON into temp_provinces..."
ogr2ogr -f "PostgreSQL" PG:"host=$DB_HOST port=$DB_PORT dbname=$DB_NAME user=$DB_USER password=$DB_PASS" \
  "$GEOJSON_FILE" \
  -nln temp_provinces \
  -overwrite \
  -lco GEOMETRY_NAME=wkb_geometry

echo "Updating provinces table with geometry data..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  UPDATE provinces p
  SET boundary = ST_Multi(ST_SetSRID(t.wkb_geometry, 4326)::geometry)
  FROM temp_provinces t
  WHERE p.name = t.name OR p.code = t.iso_3166_2;
"

echo "Dropping temp_provinces table..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  DROP TABLE IF EXISTS temp_provinces;
"

echo "Done!"


```

