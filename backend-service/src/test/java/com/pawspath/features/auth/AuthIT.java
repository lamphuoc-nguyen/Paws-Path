package com.pawspath.features.auth;

import com.pawspath.common.BaseIntegrationTest;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.MatcherAssert.assertThat;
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
                                .statusCode(201)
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
                                .body("success", equalTo(false))
                                .body("error", containsString("Loại quan hệ không được để trống"));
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
                                .statusCode(201)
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
                                .statusCode(201);

                // Then login
                String loginBody = """
                                {
                                    "identifier": "logintest@pawspath.com",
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
                                .cookie("pp_refresh");

                given()
                                .header("Authorization", "Bearer " + refreshToken)
                                .when()
                                .get("/api/users/me")
                                .then()
                                .statusCode(401);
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

        @Test
        void refreshTokenIsAnHttpOnlyCookie_notInTheBody() {
                io.restassured.response.ExtractableResponse<io.restassured.response.Response> register =
                                registerParent("cookieonly@pawspath.com");

                assertThat(register.path("data.refreshToken"), nullValue());
                String setCookie = register.header("Set-Cookie");
                assertThat(setCookie, allOf(
                                startsWith("pp_refresh="),
                                containsString("HttpOnly"),
                                containsString("Secure"),
                                containsString("SameSite=Strict"),
                                containsString("Path=/api/auth")));

                // The cookie alone refreshes, and rotates the token
                String refreshToken = register.cookie("pp_refresh");
                given()
                                .cookie("pp_refresh", refreshToken)
                                .when()
                                .post("/api/auth/refresh")
                                .then()
                                .statusCode(200)
                                .body("data.accessToken", notNullValue())
                                .body("data.refreshToken", nullValue())
                                .cookie("pp_refresh", not(equalTo(refreshToken)));
        }

        @Test
        void legacyBodyRefreshToken_stillAccepted_forOneRelease() {
                String refreshToken = registerParent("legacybody@pawspath.com").cookie("pp_refresh");

                given()
                                .contentType(ContentType.JSON)
                                .body(java.util.Map.of("refreshToken", refreshToken))
                                .when()
                                .post("/api/auth/refresh")
                                .then()
                                .statusCode(200)
                                .cookie("pp_refresh", notNullValue());
        }

        @Test
        void logoutWithExpiredAccessToken_revokesThroughTheCookie() {
                String refreshToken = registerParent("cookielogout@pawspath.com").cookie("pp_refresh");

                // No Authorization header: only the refresh cookie identifies the session
                given().cookie("pp_refresh", refreshToken)
                                .when().post("/api/auth/logout")
                                .then().statusCode(200);
                given().cookie("pp_refresh", refreshToken)
                                .when().post("/api/auth/refresh")
                                .then().statusCode(401);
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
