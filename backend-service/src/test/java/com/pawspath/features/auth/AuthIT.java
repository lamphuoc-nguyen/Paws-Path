package com.pawspath.features.auth;

import com.pawspath.common.BaseIntegrationTest;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class AuthIT extends BaseIntegrationTest {

        @Test
        void shouldRegisterParentSuccessfully() {
                String requestBody = """
                                {
                                    "fullName": "Test Parent",
                                    "email": "testparent@pawspath.com",
                                    "password": "Password123",
                                    "role": "PARENT",
                                    "relationshipType": "PARENT"
                                }
                                """;

                given()
                                .contentType(ContentType.JSON)
                                .body(requestBody)
                                .when()
                                .post("/api/auth/register")
                                .then()
                                .statusCode(200)
                                .body("success", equalTo(true))
                                .body("data.user.email", equalTo("testparent@pawspath.com"))
                                .body("data.user.role", equalTo("PARENT"))
                                .body("data.accessToken", notNullValue());
        }

        @Test
        void shouldFailWhenParentOmitsRelationshipType() {
                String requestBody = """
                                {
                                    "fullName": "Test Parent 2",
                                    "email": "testparent2@pawspath.com",
                                    "password": "Password123",
                                    "role": "PARENT"
                                }
                                """;

                given()
                                .contentType(ContentType.JSON)
                                .body(requestBody)
                                .when()
                                .post("/api/auth/register")
                                .then()
                                .statusCode(400)
                                .body("error", equalTo("BAD_REQUEST"))
                                .body("message", containsString("Loại quan hệ không được để trống"));
        }

        @Test
        void shouldRegisterTeacherSuccessfully() {
                String requestBody = """
                                {
                                    "fullName": "Test Teacher",
                                    "email": "testteacher@pawspath.com",
                                    "password": "Password123",
                                    "role": "TEACHER"
                                }
                                """;

                given()
                                .contentType(ContentType.JSON)
                                .body(requestBody)
                                .when()
                                .post("/api/auth/register")
                                .then()
                                .statusCode(200)
                                .body("success", equalTo(true))
                                .body("data.user.role", equalTo("TEACHER"));
        }

        @Test
        void shouldLoginSuccessfully() {
                // First register
                String registerBody = """
                                {
                                    "fullName": "Login Test User",
                                    "email": "logintest@pawspath.com",
                                    "password": "Password123",
                                    "role": "PARENT",
                                    "relationshipType": "PARENT"
                                }
                                """;

                given()
                                .contentType(ContentType.JSON)
                                .body(registerBody)
                                .post("/api/auth/register")
                                .then()
                                .statusCode(200);

                // Then login
                String loginBody = """
                                {
                                    "username": "logintest@pawspath.com",
                                    "password": "Password123"
                                }
                                """;

                given()
                                .contentType(ContentType.JSON)
                                .body(loginBody)
                                .when()
                                .post("/api/auth/login")
                                .then()
                                .statusCode(200)
                                .body("success", equalTo(true))
                                .body("data.accessToken", notNullValue());
        }

        @Test
        void refreshTokenCannotBeUsedAsBearerToken() {
                String refreshToken = registerParent("refreshbearer@pawspath.com")
                                .path("data.refreshToken");

                given()
                                .header("Authorization", "Bearer " + refreshToken)
                                .when()
                                .get("/api/users/me")
                                .then()
                                .statusCode(anyOf(equalTo(401), equalTo(403)));
        }

        @Test
        void accessTokenCannotBeUsedToRefresh() {
                String accessToken = registerParent("accessrefresh@pawspath.com")
                                .path("data.accessToken");

                given()
                                .contentType(ContentType.JSON)
                                .body(java.util.Map.of("refreshToken", accessToken))
                                .when()
                                .post("/api/auth/refresh")
                                .then()
                                .statusCode(401);
        }

        private io.restassured.response.ExtractableResponse<io.restassured.response.Response> registerParent(String email) {
                String body = """
                                {
                                    "fullName": "Token Test Parent",
                                    "email": "%s",
                                    "password": "Password123",
                                    "role": "PARENT",
                                    "relationshipType": "PARENT"
                                }
                                """.formatted(email);

                return given()
                                .contentType(ContentType.JSON)
                                .body(body)
                                .post("/api/auth/register")
                                .then()
                                .extract();
        }
}
