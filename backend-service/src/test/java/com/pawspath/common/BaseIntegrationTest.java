package com.pawspath.common;

import io.restassured.RestAssured;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import org.testcontainers.containers.GenericContainer;
import org.testcontainers.images.builder.ImageFromDockerfile;
import java.nio.file.Paths;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
public abstract class BaseIntegrationTest {

    protected static final String TEST_VNPAY_TMN_CODE = "TESTTMN1";
    protected static final String TEST_VNPAY_HASH_SECRET = "TESTSECRETKEY0123456789ABCDEFGHIJ";

    @LocalServerPort
    protected Integer port;

    // Use GenericContainer to allow dynamic Dockerfile building and mounting GeoJSON
    static GenericContainer<?> postgres = new GenericContainer<>(
            new ImageFromDockerfile()
                    .withDockerfile(Paths.get("../Paws-Path-Docker/postgres/Dockerfile"))
    ).withExposedPorts(5432)
     .withEnv("POSTGRES_DB", "pawspath-test-db")
     .withEnv("POSTGRES_USER", "postgres")
     .withEnv("POSTGRES_PASSWORD", "123")
     .withFileSystemBind("../Paws-Path-Docker/postgres", "/docker-entrypoint-initdb.d");

    static {
        postgres.start();
    }

    @DynamicPropertySource
    static void configureProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> 
                String.format("jdbc:postgresql://%s:%d/pawspath-test-db", postgres.getHost(), postgres.getMappedPort(5432))
        );
        registry.add("spring.datasource.username", () -> "postgres");
        registry.add("spring.datasource.password", () -> "123");
        registry.add("jwt.secret", () -> "integration-test-secret-key-at-least-32-bytes-long");
        // Fake VNPay merchant: tests sign callbacks with this secret (no call to VNPay is made)
        registry.add("vnpay.tmn-code", () -> TEST_VNPAY_TMN_CODE);
        registry.add("vnpay.hash-secret", () -> TEST_VNPAY_HASH_SECRET);
    }

    @BeforeEach
    void setUp() {
        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;
    }
}
