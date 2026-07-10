package com.pawspath;

import com.pawspath.common.BaseIntegrationTest;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Full Spring context smoke test — requires a live PostgreSQL + Flyway connection.
 *
 * Run separately with a real DB:
 *   $env:DB_HOST="127.0.0.1"; $env:POSTGRES_USER="..."; $env:POSTGRES_PASSWORD="..."
 *   .\mvnw.cmd test -Dtest=BackendServiceApplicationTests
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class BackendServiceApplicationTests extends BaseIntegrationTest {

    @Test
    void contextLoads() {
        // Testcontainers will automatically provide DB connection
    }
}
