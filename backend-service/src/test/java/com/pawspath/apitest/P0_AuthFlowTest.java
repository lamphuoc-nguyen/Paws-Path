package com.pawspath.apitest;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P0_AuthFlowTest extends BaseApiTest {

    @Test
    void testParentRegistrationSuccess() {
        given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Nguyen Van Parent Test",
                        "email", "parent_test@pawspath.com",
                        "password", "Password123",
                        "role", "PARENT",
                        "relationshipType", "PARENT"
                ))
        .when()
                .post("/api/auth/register")
        .then()
                .statusCode(201)
                .body("success", equalTo(true))
                .body("data.user.email", equalTo("parent_test@pawspath.com"))
                .body("data.user.role", equalTo("PARENT"));
    }

    @Test
    void testParentRegistrationFail_WithoutRelationshipType() {
        given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Nguyen Van Parent Test Fail",
                        "email", "parent_test_fail@pawspath.com",
                        "password", "Password123",
                        "role", "PARENT"
                ))
        .when()
                .post("/api/auth/register")
        .then()
                .statusCode(400)
                .body("success", equalTo(false))
                .body("error", containsString("Loại quan hệ không được để trống"));
    }

    @Test
    void testTeacherRegistrationSuccess() {
        given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Teacher Test",
                        "email", "teacher_test@pawspath.com",
                        "password", "Password123",
                        "role", "TEACHER"
                ))
        .when()
                .post("/api/auth/register")
        .then()
                .statusCode(201)
                .body("success", equalTo(true))
                .body("data.user.role", equalTo("TEACHER"));
    }

    @Test
    void testLoginSuccess() {
        given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "identifier", "parent_shared@pawspath.com",
                        "password", "Password123"
                ))
        .when()
                .post("/api/auth/login")
        .then()
                .statusCode(200)
                .body("success", equalTo(true))
                .body("data.accessToken", notNullValue());
    }
}
